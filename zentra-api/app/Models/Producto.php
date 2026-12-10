<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Producto extends Model
{
    protected $table = 'productos';
    protected $primaryKey = 'id_producto';
    public $timestamps = false;

    protected $fillable = [
        'id_categoria',
        'codigo_sku',
        'nombre',
        'marca',
        'descripcion',
        'precio_regular',
        'precio_oferta',
        'stock',
        'imagen_url',
        'imagenes',
        'caracteristicas',
        'activo',
    ];

    protected $casts = [
        'precio_regular'  => 'float',
        'precio_oferta'   => 'float',
        'activo'          => 'boolean',
        'imagenes'        => 'array',
        'caracteristicas' => 'array',
    ];

    public function categoria(): BelongsTo
    {
        return $this->belongsTo(Categoria::class, 'id_categoria', 'id_categoria');
    }
    
    public function resenas(): HasMany
    {
        return $this->hasMany(Resena::class, 'id_producto', 'id_producto');
    }    

    // Solo las reseñas que no fueron ocultadas por el admin
    public function resenasVisibles(): HasMany
    {
        return $this->hasMany(Resena::class, 'id_producto', 'id_producto')
                    ->where('visible', true);
    }    
}