<?php

namespace Tests\Support;

use App\Models\Categoria;
use App\Models\Cliente;
use App\Models\Producto;

/**
 * Crea datos mínimos para las pruebas. Se usan sobre una base SQLite en memoria,
 * por lo que nunca tocan la base real zentra_home.
 */
trait CreaDatosDePrueba
{
    protected function crearCliente(string $documento = '90000001'): Cliente
    {
        return Cliente::create([
            'nombres'   => 'Cliente',
            'apellidos' => 'Prueba',
            'correo'    => "cliente{$documento}@example.com",
            'documento' => $documento,
            'rol'       => 'cliente',
            'password'  => 'ClaveDePrueba123',
        ]);
    }

    protected function crearProducto(float $precio = 100, int $stock = 5, ?float $oferta = null, string $sku = 'PRUEBA-001', bool $activo = true, string $categoria = 'Cocina', ?string $nombre = null, string $marca = 'Marca de prueba'): Producto
    {
        $categoriaModelo = Categoria::firstOrCreate(['nombre' => $categoria]);

        return Producto::create([
            'id_categoria'   => $categoriaModelo->id_categoria,
            'codigo_sku'     => $sku,
            'nombre'         => $nombre ?? "Producto {$sku}",
            'marca'          => $marca,
            'precio_regular' => $precio,
            'precio_oferta'  => $oferta,
            'stock'          => $stock,
            'activo'         => $activo,
        ]);
    }
}
