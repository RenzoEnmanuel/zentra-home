<?php

namespace Tests\Unit;

use App\Services\GeneradorCodigoRastreo;
use PHPUnit\Framework\TestCase;

/**
 * Prueba unitaria pura: no usa base de datos ni el framework.
 */
class GeneradorCodigoRastreoTest extends TestCase
{
    public function test_ut05_el_codigo_tiene_el_formato_esperado(): void
    {
        $codigo = (new GeneradorCodigoRastreo())->generar();

        $this->assertMatchesRegularExpression('/^ZH-' . date('Y') . '-[A-HJ-NP-Z2-9]{6}$/', $codigo);
    }

    public function test_ut05_los_codigos_no_son_consecutivos(): void
    {
        $generador = new GeneradorCodigoRastreo();
        $codigos = [];
        for ($i = 0; $i < 200; $i++) {
            $codigos[] = $generador->generar();
        }

        $this->assertCount(200, array_unique($codigos));
    }
}
