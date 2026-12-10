<?php

namespace App\Contracts;

/**
 * Abstracción para generar códigos de rastreo (principio D de SOLID).
 * PedidoService depende de esta interfaz, no de una implementación concreta,
 * por eso en las pruebas se puede reemplazar por un mock.
 */
interface GeneradorCodigoPedido
{
    public function generar(): string;
}
