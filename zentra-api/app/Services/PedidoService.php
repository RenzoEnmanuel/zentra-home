<?php

namespace App\Services;

use App\Contracts\GeneradorCodigoPedido;
use App\Models\Pedido;
use App\Models\Producto;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Capa de lógica de negocio de los pedidos (responsabilidad única):
 * valida disponibilidad, calcula importes, descuenta stock y guarda el pedido
 * dentro de una sola transacción.
 */
class PedidoService
{
    public const COSTO_DESPACHO = 10;

    public function __construct(private GeneradorCodigoPedido $generadorCodigo)
    {
    }

    public function costoEnvio(string $tipoEntrega): float
    {
        return $tipoEntrega === 'despacho' ? self::COSTO_DESPACHO : 0;
    }

    /**
     * Genera un código de rastreo que todavía no exista en la base.
     */
    public function generarCodigoUnico(): string
    {
        do {
            $codigo = $this->generadorCodigo->generar();
        } while (Pedido::where('codigo_rastreo', $codigo)->exists());

        return $codigo;
    }

    /**
     * Registra un pedido. Si cualquier producto falla, la transacción se revierte
     * y el stock queda como estaba.
     *
     * @param array $datos datos ya validados (tipo_entrega, metodo_pago, detalle, ...)
     */
    public function crear(int $idCliente, array $datos): Pedido
    {
        $pedido = DB::transaction(function () use ($idCliente, $datos) {
            $lineas = [];
            $subtotalPedido = 0;

            foreach ($datos['detalle'] as $item) {
                $producto = Producto::lockForUpdate()->find($item['id_producto']);

                if (!$producto->activo) {
                    throw ValidationException::withMessages([
                        'detalle' => ["El producto {$producto->nombre} no está disponible."],
                    ]);
                }
                if ($producto->stock < $item['cantidad']) {
                    throw ValidationException::withMessages([
                        'detalle' => ["Stock insuficiente para {$producto->nombre}. Disponible: {$producto->stock}."],
                    ]);
                }

                $precio = $producto->precio_oferta ?? $producto->precio_regular;
                $subtotal = $precio * $item['cantidad'];
                $subtotalPedido += $subtotal;

                $producto->decrement('stock', $item['cantidad']);

                $lineas[] = [
                    'id_producto'     => $producto->id_producto,
                    'cantidad'        => $item['cantidad'],
                    'precio_unitario' => $precio,
                    'subtotal'        => $subtotal,
                ];
            }

            $costoEnvio = $this->costoEnvio($datos['tipo_entrega']);

            $pedido = Pedido::create([
                'id_cliente'        => $idCliente,
                'codigo_rastreo'    => $this->generarCodigoUnico(),
                'estado'            => 'Registrado',
                'tipo_entrega'      => $datos['tipo_entrega'],
                'direccion'         => $datos['direccion'] ?? null,
                'telefono_contacto' => $datos['telefono_contacto'] ?? null,
                'metodo_pago'       => $datos['metodo_pago'],
                'correo_boleta'     => $datos['correo_boleta'],
                'costo_envio'       => $costoEnvio,
                'monto_total'       => $subtotalPedido + $costoEnvio,
            ]);

            foreach ($lineas as $linea) {
                $pedido->detalles()->create($linea);
            }

            return $pedido;
        });

        return Pedido::with('detalles.producto')->find($pedido->id_pedido);
    }
}
