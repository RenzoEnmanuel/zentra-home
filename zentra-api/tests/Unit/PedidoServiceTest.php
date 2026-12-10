<?php

namespace Tests\Unit;

use App\Contracts\GeneradorCodigoPedido;
use App\Models\Pedido;
use App\Services\PedidoService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Mockery;
use Tests\Support\CreaDatosDePrueba;
use Tests\TestCase;

/**
 * Pruebas unitarias de la capa de negocio (PedidoService).
 * El generador de códigos se reemplaza por un mock, y la base es SQLite en memoria.
 */
class PedidoServiceTest extends TestCase
{
    use RefreshDatabase, CreaDatosDePrueba;

    private function servicioConCodigos(string ...$codigos): PedidoService
    {
        $generador = Mockery::mock(GeneradorCodigoPedido::class);
        $generador->shouldReceive('generar')->andReturnValues($codigos);

        return new PedidoService($generador);
    }

    private function datos(array $detalle, string $tipo = 'despacho'): array
    {
        return [
            'tipo_entrega'  => $tipo,
            'direccion'     => 'Calle de Prueba 123',
            'metodo_pago'   => 'tarjeta',
            'correo_boleta' => 'boleta@example.com',
            'detalle'       => $detalle,
        ];
    }

    // UT04: cálculo de compra con los precios guardados en la base
    public function test_ut04_calcula_el_total_con_precio_de_oferta_y_envio(): void
    {
        $cliente = $this->crearCliente();
        $a = $this->crearProducto(precio: 100, stock: 10, oferta: 80, sku: 'A-1');
        $b = $this->crearProducto(precio: 50, stock: 10, sku: 'B-1');

        $pedido = $this->servicioConCodigos('ZH-2026-AAAAAA')->crear($cliente->id_cliente, $this->datos([
            ['id_producto' => $a->id_producto, 'cantidad' => 2],
            ['id_producto' => $b->id_producto, 'cantidad' => 1],
        ]));

        // 2 x 80 (oferta) + 1 x 50 = 210, más 10 de despacho
        $this->assertEquals(220, $pedido->monto_total);
        $this->assertEquals(10, $pedido->costo_envio);
        $this->assertCount(2, $pedido->detalles);
        $this->assertEquals(160, $pedido->detalles[0]->subtotal);
    }

    public function test_ut04_retiro_en_tienda_no_cobra_envio(): void
    {
        $servicio = $this->servicioConCodigos('ZH-2026-AAAAAA');

        $this->assertSame(0.0, (float) $servicio->costoEnvio('retiro'));
        $this->assertSame(10.0, (float) $servicio->costoEnvio('despacho'));
    }

    // UT05: código de rastreo único
    public function test_ut05_si_el_codigo_ya_existe_genera_otro(): void
    {
        $cliente = $this->crearCliente();
        $producto = $this->crearProducto(stock: 10);
        $servicio = $this->servicioConCodigos('ZH-2026-REPETI', 'ZH-2026-REPETI', 'ZH-2026-NUEVO2');
        $datos = $this->datos([['id_producto' => $producto->id_producto, 'cantidad' => 1]]);

        $primero = $servicio->crear($cliente->id_cliente, $datos);
        $segundo = $servicio->crear($cliente->id_cliente, $datos);

        $this->assertSame('ZH-2026-REPETI', $primero->codigo_rastreo);
        $this->assertSame('ZH-2026-NUEVO2', $segundo->codigo_rastreo);
        $this->assertSame(2, Pedido::distinct('codigo_rastreo')->count('codigo_rastreo'));
    }

    // UT07: stock descontado dentro de una transacción
    public function test_ut07_descuenta_el_stock_al_comprar(): void
    {
        $cliente = $this->crearCliente();
        $producto = $this->crearProducto(stock: 5);

        $this->servicioConCodigos('ZH-2026-AAAAAA')->crear($cliente->id_cliente, $this->datos([
            ['id_producto' => $producto->id_producto, 'cantidad' => 2],
        ]));

        $this->assertSame(3, $producto->fresh()->stock);
    }

    public function test_ut07_si_una_linea_falla_se_revierte_todo_el_pedido(): void
    {
        $cliente = $this->crearCliente();
        $alcanza = $this->crearProducto(stock: 5, sku: 'OK-1');
        $noAlcanza = $this->crearProducto(stock: 1, sku: 'POCO-1');

        try {
            $this->servicioConCodigos('ZH-2026-AAAAAA')->crear($cliente->id_cliente, $this->datos([
                ['id_producto' => $alcanza->id_producto, 'cantidad' => 2],
                ['id_producto' => $noAlcanza->id_producto, 'cantidad' => 3],
            ]));
            $this->fail('Debió lanzar ValidationException por stock insuficiente');
        } catch (ValidationException $e) {
            $this->assertStringContainsString('Stock insuficiente', $e->errors()['detalle'][0]);
        }

        // La primera línea ya había descontado stock; la transacción debe devolverlo
        $this->assertSame(5, $alcanza->fresh()->stock);
        $this->assertSame(1, $noAlcanza->fresh()->stock);
        $this->assertSame(0, Pedido::count());
    }

    public function test_ut07_no_permite_comprar_un_producto_inactivo(): void
    {
        $cliente = $this->crearCliente();
        $inactivo = $this->crearProducto(stock: 5, activo: false);

        $this->expectException(ValidationException::class);

        $this->servicioConCodigos('ZH-2026-AAAAAA')->crear($cliente->id_cliente, $this->datos([
            ['id_producto' => $inactivo->id_producto, 'cantidad' => 1],
        ]));
    }
}
