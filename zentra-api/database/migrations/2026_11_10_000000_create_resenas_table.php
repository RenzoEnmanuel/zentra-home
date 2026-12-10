<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('resenas', function (Blueprint $table) {
            $table->increments('id_resena');
            $table->unsignedInteger('id_cliente');
            $table->unsignedInteger('id_producto');
            $table->unsignedInteger('id_pedido');
            $table->unsignedTinyInteger('calificacion');
            $table->text('comentario')->nullable();
            $table->boolean('visible')->default(true);
            $table->timestamp('fecha_registro')->useCurrent();

            $table->foreign('id_cliente')->references('id_cliente')->on('clientes');
            $table->foreign('id_producto')->references('id_producto')->on('productos');
            $table->foreign('id_pedido')->references('id_pedido')->on('pedidos');

            // Un cliente solo puede opinar una vez sobre cada producto
            $table->unique(['id_cliente', 'id_producto']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('resenas');
    }
};