<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Support\CreaDatosDePrueba;
use Tests\TestCase;

/**
 * UT01 (filtrado por categoría) y UT02 (búsqueda) sobre GET /api/productos.
 */
class CatalogoApiTest extends TestCase
{
    use RefreshDatabase, CreaDatosDePrueba;

    private function preparar(): void
    {
        $this->crearProducto(sku: 'LAV-1', categoria: 'Lavado', nombre: 'Lavadora Bespoke', marca: 'Samsung');
        $this->crearProducto(sku: 'COC-1', categoria: 'Cocina', nombre: 'Cocina Eléctrica', marca: 'RAF');
        $this->crearProducto(sku: 'COC-2', categoria: 'Cocina', nombre: 'Microondas 32 L', marca: 'Daewoo');
        $this->crearProducto(sku: 'OCU-1', categoria: 'Cocina', nombre: 'Producto oculto', marca: 'RAF', activo: false);
    }

    public function test_ut01_filtrar_por_categoria_muestra_solo_sus_productos(): void
    {
        $this->preparar();

        $respuesta = $this->getJson('/api/productos?categoria=Cocina')->assertStatus(200);

        $this->assertCount(2, $respuesta->json());
        $this->assertSame(['Cocina'], array_values(array_unique(array_column($respuesta->json(), 'categoria'))));
    }

    public function test_ut01_sin_filtro_devuelve_todos_los_productos_activos(): void
    {
        $this->preparar();

        $this->assertCount(3, $this->getJson('/api/productos')->json());
    }

    public function test_ut02_busca_por_nombre_o_marca_existente(): void
    {
        $this->preparar();

        $porNombre = $this->getJson('/api/productos?search=Microondas')->json();
        $porMarca  = $this->getJson('/api/productos?search=Samsung')->json();

        $this->assertCount(1, $porNombre);
        $this->assertSame('COC-2', $porNombre[0]['codigo_sku']);
        $this->assertCount(1, $porMarca);
        $this->assertSame('LAV-1', $porMarca[0]['codigo_sku']);
    }

    public function test_ut02_busqueda_inexistente_devuelve_lista_vacia(): void
    {
        $this->preparar();

        $this->getJson('/api/productos?search=zzzz')->assertStatus(200)->assertExactJson([]);
    }

    public function test_ut02_la_busqueda_no_muestra_productos_desactivados(): void
    {
        $this->preparar();

        $this->getJson('/api/productos?search=oculto')->assertExactJson([]);
    }
}
