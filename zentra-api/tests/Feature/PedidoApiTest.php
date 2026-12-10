<?php

namespace Tests\Feature;

use App\Models\Pedido;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\Support\CreaDatosDePrueba;
use Tests\TestCase;

/**
 * Pruebas de integración: petición HTTP -> Controller -> Service -> base de datos.
 */
class PedidoApiTest extends TestCase
{
    use RefreshDatabase, CreaDatosDePrueba;

    private function datosPedido(int $idProducto, int $cantidad = 1, string $tipo = 'despacho'): array
    {
        return [
            'tipo_entrega'      => $tipo,
            'direccion'         => $tipo === 'despacho' ? 'Calle de Prueba 123, Lima' : null,
            'telefono_contacto' => '999999999',
            'metodo_pago'       => 'mercado_pago',
            'correo_boleta'     => 'boleta@example.com',
            'detalle'           => [['id_producto' => $idProducto, 'cantidad' => $cantidad]],
        ];
    }

    public function test_cliente_autenticado_registra_pedido_con_total_y_descuento_de_stock(): void
    {
        $cliente  = $this->crearCliente();
        $producto = $this->crearProducto(precio: 100, stock: 5);
        Sanctum::actingAs($cliente);

        $respuesta = $this->postJson('/api/pedidos', $this->datosPedido($producto->id_producto));

        $respuesta->assertStatus(201)
            ->assertJsonPath('estado', 'Registrado')
            ->assertJsonPath('monto_total', 110)
            ->assertJsonPath('costo_envio', 10)
            ->assertJsonPath('detalle.0.cantidad', 1);

        $this->assertMatchesRegularExpression('/^ZH-\d{4}-[A-Z0-9]{6}$/', $respuesta->json('codigo_rastreo'));
        $this->assertSame(4, $producto->fresh()->stock);
        $this->assertSame($cliente->id_cliente, Pedido::first()->id_cliente);
    }

    public function test_sin_token_la_api_responde_401(): void
    {
        $producto = $this->crearProducto();

        $this->postJson('/api/pedidos', $this->datosPedido($producto->id_producto))
            ->assertStatus(401);
    }

    public function test_stock_insuficiente_responde_422_y_no_cambia_el_stock(): void
    {
        $producto = $this->crearProducto(stock: 2);
        Sanctum::actingAs($this->crearCliente());

        $this->postJson('/api/pedidos', $this->datosPedido($producto->id_producto, cantidad: 3))
            ->assertStatus(422);

        $this->assertSame(2, $producto->fresh()->stock);
        $this->assertSame(0, Pedido::count());
    }

    public function test_datos_invalidos_responden_422(): void
    {
        Sanctum::actingAs($this->crearCliente());

        $this->postJson('/api/pedidos', ['tipo_entrega' => 'despacho'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['metodo_pago', 'correo_boleta', 'detalle']);
    }

    public function test_rastreo_publico_no_muestra_direccion_ni_correo(): void
    {
        $producto = $this->crearProducto();
        Sanctum::actingAs($this->crearCliente());
        $codigo = $this->postJson('/api/pedidos', $this->datosPedido($producto->id_producto))->json('codigo_rastreo');

        $this->getJson("/api/pedidos/{$codigo}")
            ->assertStatus(200)
            ->assertJsonPath('estado', 'Registrado')
            ->assertJsonMissingPath('direccion')
            ->assertJsonMissingPath('correo_boleta');
    }
}
