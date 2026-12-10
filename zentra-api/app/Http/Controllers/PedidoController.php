<?php

namespace App\Http\Controllers;

use App\Http\Requests\CrearPedidoRequest;
use App\Models\Pedido;
use App\Services\PedidoService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;

/**
 * Capa de presentación: recibe la petición, delega en el servicio y arma la respuesta JSON.
 */
class PedidoController extends Controller
{
    public function __construct(private PedidoService $pedidos)
    {
    }

    // POST /api/pedidos   (requiere el token del cliente)
    public function store(CrearPedidoRequest $request): JsonResponse
    {
        $pedido = $this->pedidos->crear($request->user()->id_cliente, $request->validated());

        return response()->json($this->formatear($pedido), 201, [], JSON_UNESCAPED_UNICODE);
    }

    private function formatear(Pedido $pedido): array
    {
        return [
            'codigo_rastreo' => $pedido->codigo_rastreo,
            'estado'         => $pedido->estado,
            'fecha_registro' => Carbon::parse($pedido->fecha_registro)->toIso8601String(),
            'monto_total'    => (float) $pedido->monto_total,
            'costo_envio'    => (float) $pedido->costo_envio,
            'tipo_entrega'   => $pedido->tipo_entrega,
            'direccion'      => $pedido->direccion,
            'metodo_pago'    => $pedido->metodo_pago,
            'correo_boleta'  => $pedido->correo_boleta,
            'detalle'        => $pedido->detalles->map(fn ($d) => [
                'id_producto'     => $d->id_producto,
                'nombre'          => $d->producto->nombre,
                'cantidad'        => $d->cantidad,
                'precio_unitario' => (float) $d->precio_unitario,
                'subtotal'        => (float) $d->subtotal,
            ])->values(),
        ];
    }
}
