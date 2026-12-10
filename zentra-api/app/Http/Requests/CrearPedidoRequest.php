<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Reglas de validación de POST /api/pedidos.
 */
class CrearPedidoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // el acceso lo controla el middleware auth:sanctum
    }

    public function rules(): array
    {
        return [
            'tipo_entrega'          => 'required|in:retiro,despacho',
            'direccion'             => 'required_if:tipo_entrega,despacho|nullable|string|max:255',
            'telefono_contacto'     => 'nullable|string|max:20',
            'metodo_pago'           => 'required|in:tarjeta,yape_plin,mercado_pago',
            'correo_boleta'         => 'required|email|max:150',
            'detalle'               => 'required|array|min:1',
            'detalle.*.id_producto' => 'required|integer|exists:productos,id_producto',
            'detalle.*.cantidad'    => 'required|integer|min:1',
        ];
    }
}
