<?php

namespace Tests\Feature;

use App\Models\Cliente;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Support\CreaDatosDePrueba;
use Tests\TestCase;

/**
 * UT06: autenticación con Sanctum (tokens), roles, expiración y límite de intentos.
 */
class AutenticacionTest extends TestCase
{
    use RefreshDatabase, CreaDatosDePrueba;

    public function test_ut06_credenciales_validas_devuelven_token_y_rol(): void
    {
        $cliente = $this->crearCliente('90000001');

        $this->postJson('/api/login', ['usuario' => $cliente->correo, 'password' => 'ClaveDePrueba123'])
            ->assertStatus(200)
            ->assertJsonPath('user.rol', 'cliente')
            ->assertJsonStructure(['token'])
            ->assertJsonMissingPath('user.password');
    }

    public function test_ut06_tambien_se_puede_entrar_con_el_documento(): void
    {
        $this->crearCliente('90000001');

        $this->postJson('/api/login', ['usuario' => '90000001', 'password' => 'ClaveDePrueba123'])
            ->assertStatus(200);
    }

    public function test_ut06_credenciales_invalidas_responden_401(): void
    {
        $cliente = $this->crearCliente();

        $this->postJson('/api/login', ['usuario' => $cliente->correo, 'password' => 'incorrecta'])
            ->assertStatus(401);
        $this->postJson('/api/login', ['usuario' => 'noexiste@example.com', 'password' => 'ClaveDePrueba123'])
            ->assertStatus(401);
    }

    public function test_ut06_la_contrasena_se_guarda_con_hash_y_no_en_texto_plano(): void
    {
        $cliente = $this->crearCliente();

        $guardada = Cliente::find($cliente->id_cliente)->getAttributes()['password'];

        $this->assertNotSame('ClaveDePrueba123', $guardada);
        $this->assertStringStartsWith('$2y$', $guardada); // bcrypt, incluye sal
    }

    public function test_ut06_el_rol_controla_el_acceso_al_panel_de_administrador(): void
    {
        $cliente = $this->crearCliente();
        $token = $this->postJson('/api/login', ['usuario' => $cliente->correo, 'password' => 'ClaveDePrueba123'])->json('token');

        $this->getJson('/api/admin/resumen')->assertStatus(401);
        $this->getJson('/api/admin/resumen', ['Authorization' => "Bearer {$token}"])->assertStatus(403);

        $admin = Cliente::create([
            'nombres' => 'Admin', 'apellidos' => 'Prueba', 'correo' => 'admin@example.com',
            'documento' => 'ADMIN0001', 'rol' => 'admin', 'password' => 'ClaveDePrueba123',
        ]);
        $tokenAdmin = $admin->createToken('prueba')->plainTextToken;
        $this->app['auth']->forgetGuards(); // olvida al cliente anterior: cada petición real llega con su propio token

        $this->getJson('/api/admin/resumen', ['Authorization' => "Bearer {$tokenAdmin}"])->assertStatus(200);
    }

    public function test_ut06_el_token_vence_despues_del_tiempo_configurado(): void
    {
        $cliente = $this->crearCliente();
        $token = $cliente->createToken('prueba')->plainTextToken;

        $this->getJson('/api/user', ['Authorization' => "Bearer {$token}"])->assertStatus(200);

        $this->travel(config('sanctum.expiration') + 1)->minutes();
        $this->app['auth']->forgetGuards();

        $this->getJson('/api/user', ['Authorization' => "Bearer {$token}"])->assertStatus(401);
    }

    public function test_ut06_el_login_bloquea_despues_de_5_intentos_por_minuto(): void
    {
        $cliente = $this->crearCliente();

        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/login', ['usuario' => $cliente->correo, 'password' => 'mala'])->assertStatus(401);
        }

        $this->postJson('/api/login', ['usuario' => $cliente->correo, 'password' => 'mala'])->assertStatus(429);
    }

    // Fallo D-01: abrir una ruta protegida desde el navegador, sin sesión y sin pedir JSON,
    // respondía 500 ("Route [login] not defined"). Debe responder 401.
    public function test_ut06_ruta_protegida_sin_sesion_y_sin_pedir_json_responde_401_y_no_500(): void
    {
        $this->get('/api/admin/resumen')->assertStatus(401);
    }
}
