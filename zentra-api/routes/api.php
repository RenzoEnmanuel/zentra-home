<?php

use App\Http\Controllers\PedidoController;
use App\Models\Categoria;
use App\Models\Cliente;
use App\Models\Pedido;
use App\Models\Producto;
use App\Models\Resena;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/ping', function () {
    return response()->json(['mensaje' => 'API de ZENTRA HOME funcionando']);
});

/* ---------------------------------------------------------------
 |  CATÁLOGO
 * ------------------------------------------------------------- */

// Las imágenes que sube el admin se guardan en public/productos-subidos y en la base queda
// solo la ruta relativa. Aquí se convierte en URL completa para que el front la pueda mostrar.
// Las imágenes del catálogo original ("/productos/xxx.jpg") viven en el front y no se tocan.
$urlImagen = fn (?string $ruta) => $ruta && str_starts_with($ruta, 'productos-subidos/')
    ? url($ruta)
    : $ruta;

// Formato de un producto para el JSON (mismos nombres que usa el front-end)
$formatear = fn (Producto $p) => [
    'id_producto'     => $p->id_producto,
    'codigo_sku'      => $p->codigo_sku,
    'nombre'          => $p->nombre,
    'marca'           => $p->marca,
    'categoria'       => $p->categoria->nombre,
    'descripcion'     => $p->descripcion,
    'precio_regular'  => $p->precio_regular,
    'precio_oferta'   => $p->precio_oferta ?? $p->precio_regular,
    'stock'           => $p->stock,
    'imagen_url'      => $urlImagen($p->imagen_url),
    'imagenes'        => array_map($urlImagen, $p->imagenes ?: ($p->imagen_url ? [$p->imagen_url] : [])),
    'caracteristicas' => $p->caracteristicas ?? [],
    'calificacion_promedio' => round((float) ($p->calificacion_promedio ?? 0), 1),
    'total_resenas'         => (int) ($p->total_resenas ?? 0),
];

// GET /api/categorias
Route::get('/categorias', function () {
    $categorias = Categoria::where('activo', true)
        ->orderBy('id_categoria')
        ->get(['id_categoria', 'nombre']);

    return response()->json($categorias, 200, [], JSON_UNESCAPED_UNICODE);
});

// GET /api/estadisticas   (público)
// Cifras de la barra de la página de inicio. Son solo totales: no incluye datos de ningún cliente.
Route::get('/estadisticas', function () {
    $entregados = Pedido::where('estado', 'Entregado');

    return response()->json([
        'hogares_equipados'  => (clone $entregados)->distinct()->count('id_cliente'),
        'pedidos_entregados' => (clone $entregados)->count(),
        'satisfaccion'       => round((float) Resena::where('visible', true)->avg('calificacion'), 1),
        'total_resenas'      => Resena::where('visible', true)->count(),
    ], 200, [], JSON_UNESCAPED_UNICODE);
});

// GET /api/productos  (opcional: ?categoria=Lavado  y  ?search=samsung)
Route::get('/productos', function (Request $request) use ($formatear) {
    $consulta = Producto::with('categoria')
        ->withAvg('resenasVisibles as calificacion_promedio', 'calificacion')
        ->withCount('resenasVisibles as total_resenas')
        ->where('activo', true);

    if ($request->filled('categoria')) {
        $consulta->whereHas('categoria', fn ($q) => $q->where('nombre', $request->query('categoria')));
    }

    if ($request->filled('search')) {
        $texto = $request->query('search');
        $consulta->where(fn ($q) => $q->where('nombre', 'like', "%{$texto}%")
                                      ->orWhere('marca', 'like', "%{$texto}%"));
    }

    $productos = $consulta->orderBy('id_producto')->get()->map($formatear);

    return response()->json($productos, 200, [], JSON_UNESCAPED_UNICODE);
});

// GET /api/productos/{id}
Route::get('/productos/{id}', function ($id) use ($formatear) {
    $producto = Producto::with('categoria')
        ->withAvg('resenasVisibles as calificacion_promedio', 'calificacion')
        ->withCount('resenasVisibles as total_resenas')
        ->where('activo', true)
        ->find($id);

    if (! $producto) {
        return response()->json(['mensaje' => 'Producto no encontrado'], 404, [], JSON_UNESCAPED_UNICODE);
    }

    return response()->json($formatear($producto), 200, [], JSON_UNESCAPED_UNICODE);
});

/* ---------------------------------------------------------------
 |  CLIENTES: registro, inicio y cierre de sesión (Sanctum)
 * ------------------------------------------------------------- */

// Datos del cliente que se envían al front (nunca la contraseña)
$formatearCliente = fn (Cliente $c) => [
    'id_cliente' => $c->id_cliente,
    'nombres'    => $c->nombres,
    'apellidos'  => $c->apellidos,
    'correo'     => $c->correo,
    'documento'  => $c->documento,
    'rol'        => $c->rol ?? 'cliente',
];

// POST /api/register
Route::post('/register', function (Request $request) use ($formatearCliente) {
    // Normaliza antes de validar: correo en minúsculas y documento en mayúsculas
    $request->merge([
        'correo'    => strtolower(trim((string) $request->input('correo'))),
        'documento' => strtoupper(trim((string) $request->input('documento'))),
    ]);

    $datos = $request->validate([
        'correo'    => ['required', 'email', 'max:150', 'unique:clientes,correo'],
        'nombres'   => ['required', 'string', 'min:2', 'max:100'],
        'apellidos' => ['required', 'string', 'min:2', 'max:100'],
        'documento' => ['required', 'regex:/^(\d{8}|[A-Za-z0-9]{9,12})$/', 'unique:clientes,documento'],
        'password'  => ['required', 'string', 'min:8', 'regex:/[A-Za-z]/', 'regex:/\d/'],
    ], [
        'correo.unique'    => 'Este correo ya está registrado.',
        'documento.unique' => 'Este documento ya está registrado.',
        'documento.regex'  => 'Ingresa un DNI (8 dígitos) o un CE (9 a 12 caracteres).',
        'password.min'     => 'Usa al menos 8 caracteres.',
        'password.regex'   => 'Combina letras y números.',
    ]);

    $cliente = Cliente::create($datos); // la contraseña se cifra sola (cast "hashed")

    return response()->json([
        'user'  => $formatearCliente($cliente),
        'token' => $cliente->createToken('zentra-home')->plainTextToken,
    ], 201, [], JSON_UNESCAPED_UNICODE);
});

// POST /api/login   ("usuario" puede ser el correo o el documento)
// Las contraseñas se guardan con hash bcrypt (con sal); nunca se devuelven ni se guardan en texto plano.
Route::post('/login', function (Request $request) use ($formatearCliente) {
    $request->validate([
        'usuario'  => ['required', 'string'],
        'password' => ['required', 'string'],
    ]);

    $buscado = trim($request->input('usuario'));
    $cliente = Cliente::where('correo', strtolower($buscado))
        ->orWhere('documento', strtoupper($buscado))
        ->first();

    if (! $cliente || ! Hash::check($request->input('password'), $cliente->password)) {
        return response()->json(['message' => 'Usuario o contraseña incorrectos.'], 401, [], JSON_UNESCAPED_UNICODE);
    }

    return response()->json([
        'user'  => $formatearCliente($cliente),
        'token' => $cliente->createToken('zentra-home')->plainTextToken,
    ], 200, [], JSON_UNESCAPED_UNICODE);
})->middleware('throttle:5,1'); // máximo 5 intentos por minuto desde la misma conexión (frena adivinar contraseñas)

// POST /api/logout   (requiere el token en el encabezado Authorization)
Route::post('/logout', function (Request $request) {
    $request->user()->currentAccessToken()->delete();

    return response()->json(['mensaje' => 'Sesión cerrada'], 200, [], JSON_UNESCAPED_UNICODE);
})->middleware('auth:sanctum');


// ------------------------------------------------------------
// PEDIDOS
// ------------------------------------------------------------
// Versión PÚBLICA del pedido, para el rastreo por código. Solo lleva lo necesario para ver el
// estado: NO incluye dirección, correo, teléfono ni método de pago, porque esta ruta se consulta
// sin iniciar sesión y cualquiera que conozca (o adivine) un código puede verla.
$formatearPedidoPublico = fn ($pedido) => [
    'codigo_rastreo' => $pedido->codigo_rastreo,
    'estado'         => $pedido->estado,
    'fecha_registro' => \Carbon\Carbon::parse($pedido->fecha_registro)->toIso8601String(),
    'tipo_entrega'   => $pedido->tipo_entrega,
    'monto_total'    => (float) $pedido->monto_total,
    'detalle'        => $pedido->detalles->map(fn ($d) => [
        'id_producto' => $d->id_producto,
        'nombre'      => $d->producto->nombre,
        'cantidad'    => $d->cantidad,
        'subtotal'    => (float) $d->subtotal,
    ])->values(),
];

// POST /api/pedidos   (requiere el token del cliente)
// La lógica está en PedidoController (presentación) y PedidoService (negocio).
Route::post('/pedidos', [PedidoController::class, 'store'])->middleware('auth:sanctum');

// GET /api/pedidos/{codigo}   (rastreo por código, público)
// throttle:20,1 = máximo 20 consultas por minuto desde la misma conexión, para que nadie
// pueda probar códigos uno tras otro
Route::get('/pedidos/{codigo}', function ($codigo) use ($formatearPedidoPublico) {
    $pedido = \App\Models\Pedido::with('detalles.producto')
        ->where('codigo_rastreo', strtoupper(trim($codigo)))
        ->first();

    if (!$pedido) {
        return response()->json(['message' => 'Pedido no encontrado.'], 404, [], JSON_UNESCAPED_UNICODE);
    }

    return response()->json($formatearPedidoPublico($pedido), 200, [], JSON_UNESCAPED_UNICODE);
})->middleware('throttle:20,1');

// ------------------------------------------------------------
// RESEÑAS
// ------------------------------------------------------------

// Formato de una reseña para el JSON. Por privacidad solo se muestra el primer nombre
// y la inicial del apellido ("María P."). Todas son "verificadas" porque el back-end
// solo deja opinar a quien recibió el producto.
$formatearResena = fn (Resena $r) => [
    'id_resena'    => $r->id_resena,
    'id_producto'  => $r->id_producto,
    'autor'        => trim(Str::before($r->cliente->nombres, ' ') . ' '
                      . mb_strtoupper(mb_substr($r->cliente->apellidos, 0, 1)) . '.'),
    'calificacion' => $r->calificacion,
    'comentario'   => $r->comentario,
    'fecha'        => Carbon::parse($r->fecha_registro)->toIso8601String(),
    'verificada'   => true,
];

// GET /api/productos/{id}/resenas   (público: lo ve cualquier visitante)
Route::get('/productos/{id}/resenas', function ($id) use ($formatearResena) {
    $producto = Producto::where('activo', true)->find($id);

    if (! $producto) {
        return response()->json(['message' => 'Producto no encontrado.'], 404, [], JSON_UNESCAPED_UNICODE);
    }

    $resenas = Resena::with('cliente')
        ->where('id_producto', $id)
        ->where('visible', true)
        ->orderByDesc('id_resena')
        ->get();

    return response()->json([
        'promedio' => round((float) $resenas->avg('calificacion'), 1),
        'total'    => $resenas->count(),
        'resenas'  => $resenas->map($formatearResena)->values(),
    ], 200, [], JSON_UNESCAPED_UNICODE);
});

// GET /api/resenas/pendientes   (requiere token)
// Productos de pedidos ENTREGADOS que el cliente todavía no calificó.
// Opcional: ?pedido=ZH-2026-0004 para ver solo los de ese pedido (botón del rastreo).
Route::get('/resenas/pendientes', function (Request $request) use ($urlImagen) {
    $cliente = $request->user();
    $yaOpinados = $cliente->resenas()->pluck('id_producto');

    $pedidos = Pedido::with('detalles.producto')
        ->where('id_cliente', $cliente->id_cliente)
        ->where('estado', 'Entregado')
        ->when($request->filled('pedido'), fn ($q) => $q->where(
            'codigo_rastreo', strtoupper(trim($request->query('pedido')))
        ))
        ->orderByDesc('id_pedido')
        ->get();

    $pendientes = [];
    foreach ($pedidos as $pedido) {
        foreach ($pedido->detalles as $detalle) {
            $id = $detalle->id_producto;
            // Se omite si ya lo calificó o si ya está en la lista (comprado en dos pedidos)
            if ($yaOpinados->contains($id) || isset($pendientes[$id])) {
                continue;
            }
            $pendientes[$id] = [
                'id_producto'    => $id,
                'nombre'         => $detalle->producto->nombre,
                'imagen_url'     => $urlImagen($detalle->producto->imagen_url),
                'codigo_rastreo' => $pedido->codigo_rastreo,
            ];
        }
    }

    return response()->json(array_values($pendientes), 200, [], JSON_UNESCAPED_UNICODE);
})->middleware('auth:sanctum');

// POST /api/resenas   body: { id_producto, calificacion, comentario? }   (requiere token)
Route::post('/resenas', function (Request $request) use ($formatearResena) {
    $datos = $request->validate([
        'id_producto'  => ['required', 'integer', 'exists:productos,id_producto'],
        'calificacion' => ['required', 'integer', 'between:1,5'],
        'comentario'   => ['nullable', 'string', 'max:500'],
    ], [
        'calificacion.required' => 'Elige una calificación de 1 a 5 estrellas.',
        'calificacion.between'  => 'La calificación debe ser de 1 a 5 estrellas.',
        'comentario.max'        => 'El comentario admite hasta 500 caracteres.',
    ]);

    $cliente = $request->user();

    // Compra verificada: debe existir un pedido ENTREGADO de este cliente con ese producto
    $pedido = Pedido::where('id_cliente', $cliente->id_cliente)
        ->where('estado', 'Entregado')
        ->whereHas('detalles', fn ($q) => $q->where('id_producto', $datos['id_producto']))
        ->orderByDesc('id_pedido')
        ->first();

    if (! $pedido) {
        return response()->json(
            ['message' => 'Solo puedes opinar sobre productos de pedidos que ya te fueron entregados.'],
            403, [], JSON_UNESCAPED_UNICODE
        );
    }

    if (Resena::where('id_cliente', $cliente->id_cliente)
              ->where('id_producto', $datos['id_producto'])->exists()) {
        return response()->json(
            ['message' => 'Ya dejaste tu opinión sobre este producto.'],
            409, [], JSON_UNESCAPED_UNICODE
        );
    }

    $resena = Resena::create([
        'id_cliente'   => $cliente->id_cliente,
        'id_producto'  => $datos['id_producto'],
        'id_pedido'    => $pedido->id_pedido,
        'calificacion' => $datos['calificacion'],
        'comentario'   => $datos['comentario'] ?? null,
    ]);

    return response()->json($formatearResena($resena->load('cliente')), 201, [], JSON_UNESCAPED_UNICODE);
})->middleware('auth:sanctum');

// ------------------------------------------------------------
// ADMINISTRADOR: pedidos (solo usuarios con rol "admin")
// ------------------------------------------------------------
$soloAdmin = function (Request $request) {
    if (($request->user()->rol ?? null) !== 'admin') {
        abort(403, 'Acceso solo para administradores.');
    }
};

$formatearPedidoAdmin = function ($pedido) {
    $items = $pedido->detalles;
    $primero = $items->first();
    $producto = $primero ? $primero->producto->nombre : '-';
    if ($items->count() > 1) {
        $producto .= ' y ' . ($items->count() - 1) . ' más';
    }

    return [
        'codigo'   => $pedido->codigo_rastreo,
        'cliente'  => trim($pedido->cliente->nombres . ' ' . $pedido->cliente->apellidos),
        'producto' => $producto,
        'fecha'    => \Carbon\Carbon::parse($pedido->fecha_registro)
                        ->locale('es')->translatedFormat('j M, H:i'),
        'total'    => (float) $pedido->monto_total,
        'estado'   => $pedido->estado,
    ];
};

// GET /api/admin/pedidos
Route::get('/admin/pedidos', function (Request $request) use ($soloAdmin, $formatearPedidoAdmin) {
    $soloAdmin($request);

    $pedidos = \App\Models\Pedido::with(['cliente', 'detalles.producto'])
        ->orderByDesc('id_pedido')
        ->get()
        ->map($formatearPedidoAdmin);

    return response()->json($pedidos, 200, [], JSON_UNESCAPED_UNICODE);
})->middleware('auth:sanctum');

// PATCH /api/admin/pedidos/{codigo}   body: { estado }
Route::patch('/admin/pedidos/{codigo}', function (Request $request, $codigo) use ($soloAdmin, $formatearPedidoAdmin) {
    $soloAdmin($request);

    $datos = $request->validate([
        'estado' => 'required|in:Registrado,En proceso,Despachado,Entregado',
    ]);

    $pedido = \App\Models\Pedido::with(['cliente', 'detalles.producto'])
        ->where('codigo_rastreo', strtoupper(trim($codigo)))
        ->first();

    if (!$pedido) {
        return response()->json(['message' => 'Pedido no encontrado.'], 404, [], JSON_UNESCAPED_UNICODE);
    }

    // Un pedido solo avanza: no se puede volver a un estado anterior
    $orden = ['Registrado', 'En proceso', 'Despachado', 'Entregado'];

    if (array_search($datos['estado'], $orden) < array_search($pedido->estado, $orden)) {
        return response()->json(
            ['message' => "El pedido ya está en «{$pedido->estado}» y no puede volver a «{$datos['estado']}»."],
            422, [], JSON_UNESCAPED_UNICODE
        );
    }

    $pedido->update(['estado' => $datos['estado']]);

    return response()->json($formatearPedidoAdmin($pedido), 200, [], JSON_UNESCAPED_UNICODE);
})->middleware('auth:sanctum');

// GET /api/admin/clientes  (solo admin)
Route::get('/admin/clientes', function (Request $request) use ($soloAdmin) {
    $soloAdmin($request);

    $clientes = Cliente::with(['pedidos' => fn ($q) => $q->orderByDesc('id_pedido')])
        ->where('rol', 'cliente')
        ->orderByDesc('id_cliente')
        ->get()
        ->map(fn ($c) => [
            'id_cliente'     => $c->id_cliente,
            'nombres'        => $c->nombres,
            'apellidos'      => $c->apellidos,
            'correo'         => $c->correo,
            'documento'      => $c->documento,
            'fecha_registro' => $c->fecha_registro,
            'total_pedidos'  => $c->pedidos->count(),
            'total_comprado' => (float) $c->pedidos->sum('monto_total'),
            'ultimo_pedido'  => optional($c->pedidos->first())->fecha_registro,
            'pedidos'        => $c->pedidos->map(fn ($p) => [
                'codigo' => $p->codigo_rastreo,
                'fecha'  => $p->fecha_registro,
                'total'  => (float) $p->monto_total,
                'estado' => $p->estado,
            ])->values(),
        ]);

    return response()->json($clientes, 200, [], JSON_UNESCAPED_UNICODE);
})->middleware('auth:sanctum');

// ------------------------------------------------------------
// ADMINISTRADOR: productos (solo usuarios con rol "admin")
// ------------------------------------------------------------

// Igual que el catálogo, pero con lo que necesita el panel: el precio de oferta tal cual
// (puede ser null) y si el producto está activo o desactivado.
$formatearProductoAdmin = fn (Producto $p) => [
    'id_producto'     => $p->id_producto,
    'codigo_sku'      => $p->codigo_sku,
    'nombre'          => $p->nombre,
    'marca'           => $p->marca,
    'categoria'       => $p->categoria->nombre,
    'descripcion'     => $p->descripcion,
    'precio_regular'  => $p->precio_regular,
    'precio_oferta'   => $p->precio_oferta,
    'stock'           => $p->stock,
    'activo'          => (bool) $p->activo,
    'imagen_url'      => $urlImagen($p->imagen_url),
    'imagenes'        => array_map($urlImagen, $p->imagenes ?: ($p->imagen_url ? [$p->imagen_url] : [])),
    'caracteristicas' => $p->caracteristicas ?? [],
];

// Valida los datos que envía el formulario del panel (crear y editar usan las mismas reglas)
$validarProducto = function (Request $request, ?int $idActual = null) {
    // Normaliza antes de validar: el SKU siempre en mayúsculas
    $request->merge(['codigo_sku' => strtoupper(trim((string) $request->input('codigo_sku')))]);

    return $request->validate([
        'codigo_sku'     => ['required', 'regex:/^[A-Z0-9-]{3,20}$/',
                             Rule::unique('productos', 'codigo_sku')->ignore($idActual, 'id_producto')],
        'nombre'         => ['required', 'string', 'min:5', 'max:150'],
        'marca'          => ['nullable', 'string', 'max:80'],
        'categoria'      => ['required', Rule::exists('categorias', 'nombre')],
        'precio_regular' => ['required', 'numeric', 'gt:0', 'max:9999999'],
        'precio_oferta'  => ['nullable', 'numeric', 'gt:0', 'lt:precio_regular'],
        'stock'          => ['required', 'integer', 'min:0', 'max:1000000'],
        'imagen_url'     => [$idActual ? 'nullable' : 'required', 'string'],
        'descripcion'    => ['required', 'string', 'min:10', 'max:1000'],
        'caracteristicas'            => ['nullable', 'array', 'max:12'],
        'caracteristicas.*.etiqueta' => ['required', 'string', 'max:40'],
        'caracteristicas.*.valor'    => ['required', 'string', 'max:120'],
    ], [
    ], [
        'codigo_sku.unique'    => 'Ya existe un producto con este SKU.',
        'codigo_sku.regex'     => 'Usa de 3 a 20 letras, números o guiones (ej. ZH-016).',
        'nombre.min'           => 'Escribe el nombre del producto (mínimo 5 caracteres).',
        'nombre.max'           => 'El nombre admite hasta 150 caracteres.',
        'marca.max'            => 'La marca admite hasta 80 caracteres.',
        'categoria.exists'     => 'Elige una categoría válida.',
        'precio_regular.numeric' => 'Ingresa un precio válido.',
        'precio_regular.gt'    => 'El precio debe ser mayor que 0.',
        'precio_regular.max'   => 'El precio no puede superar S/ 9,999,999.',
        'precio_oferta.numeric' => 'Ingresa un precio de oferta válido.',
        'precio_oferta.gt'     => 'El precio de oferta debe ser mayor que 0.',
        'precio_oferta.lt'     => 'La oferta debe ser menor que el precio regular.',
        'stock.integer'        => 'El stock debe ser un número entero (0 o más).',
        'stock.min'            => 'El stock debe ser un número entero (0 o más).',
        'stock.max'            => 'El stock no puede superar 1,000,000 unidades.',
        'imagen_url.required'  => 'Selecciona una imagen del producto.',
        'descripcion.required' => 'Escribe una descripción del producto.',
        'descripcion.min'      => 'La descripción debe tener al menos 10 caracteres.',
        'descripcion.max'      => 'La descripción admite hasta 1000 caracteres.',
        'caracteristicas.max'  => 'Puedes agregar hasta 12 especificaciones.',
        'caracteristicas.*.etiqueta.required' => 'Cada especificación necesita un nombre.',
        'caracteristicas.*.etiqueta.max'      => 'El nombre de la especificación admite hasta 40 caracteres.',
        'caracteristicas.*.valor.required'    => 'Cada especificación necesita un valor.',
        'caracteristicas.*.valor.max'         => 'El valor de la especificación admite hasta 120 caracteres.',
    ]);
};

// El front envía la imagen como texto ("data:image/png;base64,...."). Aquí se valida, se guarda
// como archivo en public/productos-subidos y se devuelve la ruta que se guarda en la base.
$guardarImagen = function (?string $dataUrl) {
    $error = fn (string $mensaje) => ValidationException::withMessages(['imagen_url' => [$mensaje]]);

    // Solo se mira el encabezado, para no aplicar la expresión regular a toda la imagen
    if (! $dataUrl || ! preg_match('#^data:image/(jpeg|png|webp);base64,#', substr($dataUrl, 0, 40), $m)) {
        throw $error('Selecciona una imagen JPG, PNG o WebP.');
    }

    $binario = base64_decode(substr($dataUrl, strlen($m[0])), true);
    if ($binario === false || $binario === '') {
        throw $error('No se pudo leer la imagen. Inténtalo de nuevo.');
    }
    if (strlen($binario) > 2 * 1024 * 1024) {
        throw $error('La imagen pesa más de 2 MB. Elige una más liviana.');
    }

    // Comprueba que de verdad sea una imagen, y no solo que diga serlo
    $permitidos = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
    $info = @getimagesizefromstring($binario);
    if (! $info || ! isset($permitidos[$info['mime']])) {
        throw $error('El archivo no es una imagen válida (JPG, PNG o WebP).');
    }

    $carpeta = public_path('productos-subidos');
    if (! is_dir($carpeta)) {
        mkdir($carpeta, 0755, true);
    }
    $nombre = Str::uuid() . '.' . $permitidos[$info['mime']];
    file_put_contents($carpeta . DIRECTORY_SEPARATOR . $nombre, $binario);

    return 'productos-subidos/' . $nombre;
};

// Al cambiar la imagen de un producto se borra la anterior, solo si fue subida desde el panel
$borrarImagenSubida = function (?string $ruta) {
    if ($ruta && str_starts_with($ruta, 'productos-subidos/')) {
        @unlink(public_path($ruta));
    }
};

// Deja cada especificación solo con "etiqueta" y "valor", sin espacios sobrantes
$limpiarCaracteristicas = fn (?array $lista) => collect($lista ?? [])
    ->map(fn ($c) => ['etiqueta' => trim($c['etiqueta']), 'valor' => trim($c['valor'])])
    ->values()
    ->all();

// GET /api/admin/productos   (todos: activos y desactivados)
Route::get('/admin/productos', function (Request $request) use ($soloAdmin, $formatearProductoAdmin) {
    $soloAdmin($request);

    $productos = Producto::with('categoria')
        ->orderByDesc('id_producto')
        ->get()
        ->map($formatearProductoAdmin);

    return response()->json($productos, 200, [], JSON_UNESCAPED_UNICODE);
})->middleware('auth:sanctum');

// POST /api/admin/productos   (crear)
Route::post('/admin/productos', function (Request $request) use ($soloAdmin, $validarProducto, $guardarImagen, $limpiarCaracteristicas, $formatearProductoAdmin) {
    $soloAdmin($request);

    $datos = $validarProducto($request);
    $ruta = $guardarImagen($datos['imagen_url'] ?? null);

    $producto = Producto::create([
        'id_categoria'   => Categoria::where('nombre', $datos['categoria'])->value('id_categoria'),
        'codigo_sku'     => $datos['codigo_sku'],
        'nombre'         => $datos['nombre'],
        'marca'          => $datos['marca'] ?? '',
        'descripcion'    => trim($datos['descripcion']),                
        'precio_regular' => $datos['precio_regular'],
        'precio_oferta'  => $datos['precio_oferta'] ?? null,
        'stock'          => $datos['stock'],
        'imagen_url'     => $ruta,
        'imagenes'       => [$ruta],
        'caracteristicas' => $limpiarCaracteristicas($datos['caracteristicas'] ?? []),
        'activo'         => true,
    ]);

    return response()->json($formatearProductoAdmin($producto->load('categoria')), 201, [], JSON_UNESCAPED_UNICODE);
})->middleware('auth:sanctum');

// PUT /api/admin/productos/{id}   (editar)
Route::put('/admin/productos/{id}', function (Request $request, $id) use ($soloAdmin, $validarProducto, $guardarImagen, $borrarImagenSubida, $limpiarCaracteristicas, $formatearProductoAdmin) {
    $soloAdmin($request);

    $producto = Producto::with('categoria')->find($id);
    if (! $producto) {
        return response()->json(['message' => 'Producto no encontrado.'], 404, [], JSON_UNESCAPED_UNICODE);
    }

    $datos = $validarProducto($request, $producto->id_producto);

    $cambios = [
        'id_categoria'   => Categoria::where('nombre', $datos['categoria'])->value('id_categoria'),
        'codigo_sku'     => $datos['codigo_sku'],
        'nombre'         => $datos['nombre'],
        'marca'          => $datos['marca'] ?? '',
        'precio_regular' => $datos['precio_regular'],
        'precio_oferta'  => $datos['precio_oferta'] ?? null,
        'stock'          => $datos['stock'],
        'descripcion'    => trim($datos['descripcion']),
    ];

    // Las especificaciones solo cambian si el front las envía (así una llamada que no
    // las incluya no borra las que ya tiene el producto)
    if ($request->has('caracteristicas')) {
        $cambios['caracteristicas'] = $limpiarCaracteristicas($datos['caracteristicas'] ?? []);
    }

    // La imagen solo cambia si llega una nueva. Si no se tocó, el front devuelve la URL
    // de siempre (no empieza con "data:") y se deja como está.
    if (str_starts_with((string) ($datos['imagen_url'] ?? ''), 'data:')) {
        $ruta = $guardarImagen($datos['imagen_url']);
        $borrarImagenSubida($producto->imagen_url);
        $cambios['imagen_url'] = $ruta;
        $cambios['imagenes'] = [$ruta];
    }

    $producto->update($cambios);

    return response()->json($formatearProductoAdmin($producto->fresh('categoria')), 200, [], JSON_UNESCAPED_UNICODE);
})->middleware('auth:sanctum');

// PATCH /api/admin/productos/{id}/activo   body: { activo: true | false }
// Desactivar no borra el producto: solo deja de verse en la tienda.
Route::patch('/admin/productos/{id}/activo', function (Request $request, $id) use ($soloAdmin, $formatearProductoAdmin) {
    $soloAdmin($request);

    $datos = $request->validate(['activo' => 'required|boolean']);

    $producto = Producto::with('categoria')->find($id);
    if (! $producto) {
        return response()->json(['message' => 'Producto no encontrado.'], 404, [], JSON_UNESCAPED_UNICODE);
    }

    $producto->update(['activo' => $datos['activo']]);

    return response()->json($formatearProductoAdmin($producto), 200, [], JSON_UNESCAPED_UNICODE);
})->middleware('auth:sanctum');

// ------------------------------------------------------------
// ADMINISTRADOR: página principal (resumen)
// ------------------------------------------------------------

// GET /api/admin/resumen
Route::get('/admin/resumen', function (Request $request) use ($soloAdmin) {
    $soloAdmin($request);

    $stockCritico = 5; // el mismo valor que STOCK_CRITICO en el front (src/data/admin.js)
    $nombresMes = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    $estados = ['Registrado', 'En proceso', 'Despachado', 'Entregado'];

    // Los 6 meses del gráfico: los 5 anteriores y el actual
    $inicio = now()->startOfMonth()->subMonths(5);
    $mesActual = now()->format('Y-m');

    $recientes = Pedido::where('fecha_registro', '>=', $inicio)
        ->get(['fecha_registro', 'monto_total', 'estado'])
        ->map(fn ($p) => [
            'mes'    => Carbon::parse($p->fecha_registro)->format('Y-m'),
            'monto'  => (float) $p->monto_total,
            'estado' => $p->estado,
        ]);

    $ventasMensuales = [];
    for ($i = 0; $i < 6; $i++) {
        $mes = $inicio->copy()->addMonths($i);
        $ventasMensuales[] = [
            'mes'   => $nombresMes[$mes->month - 1],
            'monto' => round($recientes->where('mes', $mes->format('Y-m'))->sum('monto'), 2),
        ];
    }

    // Dona: pedidos del mes actual según su estado (siempre salen los 4 estados, aunque sea con 0)
    $delMes = $recientes->where('mes', $mesActual);
    $porEstado = array_map(
        fn ($estado) => ['estado' => $estado, 'cantidad' => $delMes->where('estado', $estado)->count()],
        $estados
    );

    return response()->json([
        'pedidos_pendientes' => Pedido::where('estado', '!=', 'Entregado')->count(),
        'ventas_registradas' => round((float) Pedido::sum('monto_total'), 2),
        'productos_activos'  => Producto::where('activo', true)->count(),
        'stock_critico'      => Producto::where('activo', true)->where('stock', '<=', $stockCritico)->count(),
        'ventas_mensuales'   => $ventasMensuales,
        'pedidos_por_estado' => $porEstado,
    ], 200, [], JSON_UNESCAPED_UNICODE);
})->middleware('auth:sanctum');