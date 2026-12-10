<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Support\CreaDatosDePrueba;
use Tests\TestCase;

/**
 * UT03: validación del registro de clientes (el servidor bloquea datos incorrectos).
 */
class RegistroTest extends TestCase
{
    use RefreshDatabase, CreaDatosDePrueba;

    private function datosValidos(array $cambios = []): array
    {
        return array_merge([
            'nombres'   => 'Cliente',
            'apellidos' => 'Prueba',
            'correo'    => 'nuevo@example.com',
            'documento' => '12345678',
            'password'  => 'Prueba2026',
        ], $cambios);
    }

    public function test_ut03_registro_valido_crea_la_cuenta_y_devuelve_token(): void
    {
        $this->postJson('/api/register', $this->datosValidos())
            ->assertStatus(201)
            ->assertJsonStructure(['user' => ['id_cliente', 'correo'], 'token'])
            ->assertJsonMissingPath('user.password');

        $this->assertDatabaseHas('clientes', ['correo' => 'nuevo@example.com']);
    }

    public function test_ut03_campos_obligatorios_vacios_responden_422(): void
    {
        $this->postJson('/api/register', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['correo', 'nombres', 'apellidos', 'documento', 'password']);
    }

    public function test_ut03_formatos_invalidos_responden_422(): void
    {
        $this->postJson('/api/register', $this->datosValidos([
            'correo' => 'sin-arroba', 'documento' => '123', 'password' => 'corta',
        ]))->assertStatus(422)->assertJsonValidationErrors(['correo', 'documento', 'password']);
    }

    public function test_ut03_la_contrasena_debe_combinar_letras_y_numeros(): void
    {
        $this->postJson('/api/register', $this->datosValidos(['password' => 'sololetrasaqui']))
            ->assertStatus(422)->assertJsonValidationErrors(['password']);
    }

    public function test_ut03_correo_y_documento_repetidos_responden_422(): void
    {
        $this->crearCliente('12345678');

        $this->postJson('/api/register', $this->datosValidos(['correo' => 'cliente12345678@example.com']))
            ->assertStatus(422)->assertJsonValidationErrors(['correo', 'documento']);
    }
}
