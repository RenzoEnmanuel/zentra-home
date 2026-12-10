<?php

namespace App\Services;

use App\Contracts\GeneradorCodigoPedido;

/**
 * Genera códigos no consecutivos con el formato ZH-AAAA-XXXXXX.
 * El alfabeto omite letras y números que se confunden (0/O, 1/I).
 */
class GeneradorCodigoRastreo implements GeneradorCodigoPedido
{
    private const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

    public function generar(): string
    {
        $sufijo = '';
        for ($i = 0; $i < 6; $i++) {
            $sufijo .= self::ALFABETO[random_int(0, strlen(self::ALFABETO) - 1)];
        }

        return 'ZH-' . date('Y') . '-' . $sufijo;
    }
}
