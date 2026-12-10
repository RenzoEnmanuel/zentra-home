-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 28-11-2026 a las 18:15:14
-- Versión del servidor: 10.11.16-MariaDB
-- Versión de PHP: 8.5.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `zentra_home`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `cache`
--

CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `cache`
--

INSERT INTO `cache` (`key`, `value`, `expiration`) VALUES
('laravel-cache-5c785c036466adea360111aa28563bfd556b5fba', 'i:2;', 1795885827),
('laravel-cache-5c785c036466adea360111aa28563bfd556b5fba:timer', 'i:1795885827;', 1795885827);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `cache_locks`
--

CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `categorias`
--

CREATE TABLE `categorias` (
  `id_categoria` int(10) UNSIGNED NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `categorias`
--

INSERT INTO `categorias` (`id_categoria`, `nombre`, `descripcion`, `activo`) VALUES
(1, 'Refrigeración', NULL, 1),
(2, 'Lavado', NULL, 1),
(3, 'Cocina', NULL, 1),
(4, 'Entretenimiento', NULL, 1),
(5, 'Pequeños electrodomésticos', NULL, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `clientes`
--

CREATE TABLE `clientes` (
  `id_cliente` int(10) UNSIGNED NOT NULL,
  `nombres` varchar(100) NOT NULL,
  `apellidos` varchar(100) NOT NULL,
  `correo` varchar(150) NOT NULL,
  `documento` varchar(20) NOT NULL,
  `rol` varchar(20) NOT NULL DEFAULT 'cliente',
  `password` varchar(255) NOT NULL,
  `fecha_registro` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `clientes`
--

INSERT INTO `clientes` (`id_cliente`, `nombres`, `apellidos`, `correo`, `documento`, `rol`, `password`, `fecha_registro`) VALUES
(1, 'Administrador', 'Zentra Home', 'admin@zentra.com', 'ADMIN', 'admin', '$2y$12$xU6pwFCjFdekTrmsyKbEVe9tyQ2KwXo7xDf/y.jyEw1Th5LMg.jwm', '2026-11-08 01:26:40'),
(2, 'Nayeli', 'Roman', 'nyra111113@gmail.com', '75124170', 'cliente', '$2y$12$/DRTUjFusO6crcid5xPGses6FwB/1PCUvCfcVmd9SENT0o0GmY1mG', '2026-11-08 01:27:36'),
(3, 'jogeiber', 'cardona', 'jogeiber@gmail.com', '001744010', 'cliente', '$2y$12$rLovYz/7tiPekKyHpDDEGuyPyXdRrpMoE7Z02Hsr/bQmelQBSSq5W', '2026-11-08 02:56:03'),
(4, 'omar', 'puertas', 'puerta123@gmail.com', '70707070', 'cliente', '$2y$12$IVdl6YGow4UWaOjicNnB/et6uqE5shAqEBsPDrR1Rx4Xs.o9ZeONW', '2026-11-14 01:15:39'),
(5, 'jogeiber', 'Cardona', 'jogeiber12@gmail.com', '23194465', 'cliente', '$2y$12$m3HTfFokB.kjEnxQAquVnuSC4x45ZYjYbXQJsHXVZpnMw7F0AdHnW', '2026-11-23 04:52:10'),
(6, 'Carlos', 'Ordoñez', '54@gmail.com', '123456789', 'cliente', '$2y$12$sBkCDS2ik8xlmGGXE98Zreb/TfaW3Ct3U1j0afo/CZ/t.SO2oP1R6', '2026-11-28 16:32:47'),
(7, 'Ana', 'Lopez', 'azul@gmail.com', '789456123', 'cliente', '$2y$12$rhdTex288Wd3Z6Uz7oh73eWr52D8q/C38OTQBg7PfcXowO5Dmihia', '2026-11-28 16:33:46');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `detalle_pedidos`
--

CREATE TABLE `detalle_pedidos` (
  `id_detalle` int(10) UNSIGNED NOT NULL,
  `id_pedido` int(10) UNSIGNED NOT NULL,
  `id_producto` int(10) UNSIGNED NOT NULL,
  `cantidad` int(10) UNSIGNED NOT NULL,
  `precio_unitario` decimal(10,2) NOT NULL,
  `subtotal` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `detalle_pedidos`
--

INSERT INTO `detalle_pedidos` (`id_detalle`, `id_pedido`, `id_producto`, `cantidad`, `precio_unitario`, `subtotal`) VALUES
(1, 1, 1, 1, 1899.00, 1899.00),
(2, 2, 1, 1, 1899.00, 1899.00),
(3, 2, 2, 1, 350.00, 350.00),
(4, 3, 3, 2, 1850.00, 3700.00),
(5, 4, 1, 12, 1899.00, 22788.00),
(6, 5, 2, 1, 350.00, 350.00),
(7, 6, 1, 1, 1899.00, 1899.00),
(8, 7, 2, 1, 350.00, 350.00),
(9, 8, 2, 1, 350.00, 350.00),
(10, 9, 2, 1, 350.00, 350.00),
(11, 10, 2, 1, 350.00, 350.00),
(12, 11, 6, 1, 249.00, 249.00),
(13, 11, 10, 1, 3099.00, 3099.00),
(14, 12, 6, 1, 249.00, 249.00),
(15, 13, 3, 1, 1850.00, 1850.00),
(16, 14, 10, 1, 3099.00, 3099.00),
(17, 15, 2, 1, 350.00, 350.00),
(18, 15, 8, 1, 149.00, 149.00),
(19, 16, 14, 1, 1200.00, 1200.00),
(20, 16, 16, 1, 6500.00, 6500.00),
(21, 16, 15, 1, 30.00, 30.00),
(22, 16, 12, 1, 3000.00, 3000.00),
(23, 17, 13, 1, 569.00, 569.00);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `failed_jobs`
--

CREATE TABLE `failed_jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `uuid` varchar(255) NOT NULL,
  `connection` varchar(255) NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `jobs`
--

CREATE TABLE `jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` smallint(5) UNSIGNED NOT NULL,
  `reserved_at` int(10) UNSIGNED DEFAULT NULL,
  `available_at` int(10) UNSIGNED NOT NULL,
  `created_at` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `job_batches`
--

CREATE TABLE `job_batches` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext NOT NULL,
  `options` mediumtext DEFAULT NULL,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '0001_01_01_000000_create_users_table', 1),
(2, '0001_01_01_000001_create_cache_table', 1),
(3, '0001_01_01_000002_create_jobs_table', 1),
(4, '2026_11_04_232159_create_categorias_table', 1),
(5, '2026_11_04_232855_create_productos_table', 1),
(6, '2026_11_06_222138_add_caracteristicas_imagenes_to_productos_table', 1),
(7, '2026_11_06_231701_create_clientes_table', 1),
(8, '2026_11_06_232249_create_personal_access_tokens_table', 1),
(9, '2026_11_07_003816_add_rol_to_clientes_table', 1),
(10, '2026_11_07_044424_create_pedidos_table', 1),
(11, '2026_11_07_044427_create_detalle_pedidos_table', 1),
(12, '2026_11_10_000000_create_resenas_table', 2);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `pedidos`
--

CREATE TABLE `pedidos` (
  `id_pedido` int(10) UNSIGNED NOT NULL,
  `id_cliente` int(10) UNSIGNED NOT NULL,
  `codigo_rastreo` varchar(20) NOT NULL,
  `estado` varchar(20) NOT NULL DEFAULT 'Registrado',
  `fecha_registro` timestamp NOT NULL DEFAULT current_timestamp(),
  `tipo_entrega` varchar(20) NOT NULL,
  `direccion` varchar(255) DEFAULT NULL,
  `telefono_contacto` varchar(20) DEFAULT NULL,
  `metodo_pago` varchar(30) NOT NULL,
  `correo_boleta` varchar(150) DEFAULT NULL,
  `costo_envio` decimal(10,2) NOT NULL DEFAULT 0.00,
  `monto_total` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `pedidos`
--

INSERT INTO `pedidos` (`id_pedido`, `id_cliente`, `codigo_rastreo`, `estado`, `fecha_registro`, `tipo_entrega`, `direccion`, `telefono_contacto`, `metodo_pago`, `correo_boleta`, `costo_envio`, `monto_total`) VALUES
(1, 2, 'ZH-2026-0001', 'Entregado', '2026-11-08 01:27:51', 'despacho', 'Perseo 164', '960466754', 'tarjeta', 'nyra111113@gmail.com', 10.00, 1909.00),
(2, 3, 'ZH-2026-0002', 'Entregado', '2026-11-08 02:56:23', 'despacho', 'Perseo 164', '960466754', 'tarjeta', 'jogeiber@gmail.com', 10.00, 2259.00),
(3, 2, 'ZH-2026-0003', 'Entregado', '2026-11-14 00:43:18', 'retiro', 'Perseo 164', '960466754', 'mercado_pago', 'nyra111113@gmail.com', 0.00, 3700.00),
(4, 2, 'ZH-2026-0004', 'Entregado', '2026-11-14 02:53:38', 'retiro', NULL, '960466754', 'tarjeta', 'nyra111113@gmail.com', 0.00, 22788.00),
(5, 2, 'ZH-2026-0005', 'Entregado', '2026-11-14 02:58:12', 'retiro', NULL, '960466754', 'tarjeta', 'nyra111113@gmail.com', 0.00, 350.00),
(6, 5, 'ZH-2026-0006', 'Entregado', '2026-11-23 04:52:23', 'retiro', 'Perseo 164', '960466754', 'yape_plin', 'jogeiber12@gmail.com', 0.00, 1899.00),
(7, 5, 'ZH-2026-0007', 'Entregado', '2026-11-23 05:28:56', 'retiro', 'Perseo 164', '960466754', 'mercado_pago', 'jogeiber12@gmail.com', 0.00, 350.00),
(8, 5, 'ZH-2026-0008', 'Entregado', '2026-11-24 00:56:42', 'retiro', 'Perseo 164', '960466754', 'mercado_pago', 'jogeiber12@gmail.com', 0.00, 350.00),
(9, 5, 'ZH-2026-0009', 'Entregado', '2026-11-24 02:26:34', 'retiro', 'Perseo 164', '960466754', 'tarjeta', 'jogeiber12@gmail.com', 0.00, 350.00),
(10, 5, 'ZH-2026-0010', 'Entregado', '2026-11-24 03:01:49', 'retiro', 'Perseo 164', '960466754', 'mercado_pago', 'jogeiber12@gmail.com', 0.00, 350.00),
(11, 5, 'ZH-2026-0011', 'Entregado', '2026-11-24 03:20:45', 'retiro', 'Perseo 164', '960466754', 'tarjeta', 'jogeiber12@gmail.com', 0.00, 3348.00),
(12, 5, 'ZH-2026-0012', 'Entregado', '2026-11-24 03:29:10', 'retiro', 'Perseo 164', '960466754', 'tarjeta', 'jogeiber12@gmail.com', 0.00, 249.00),
(13, 5, 'ZH-2026-0013', 'Entregado', '2026-11-24 04:31:14', 'retiro', 'Perseo 164', '960466754', 'tarjeta', 'jogeiber12@gmail.com', 0.00, 1850.00),
(14, 2, 'ZH-2026-4SHNYN', 'Entregado', '2026-11-28 15:57:40', 'retiro', 'Perseo 164', '960466754', 'tarjeta', 'nyra111113@gmail.com', 0.00, 3099.00),
(15, 6, 'ZH-2026-CFZV6T', 'Entregado', '2026-11-28 16:33:02', 'retiro', 'Perseo 164', '960466754', 'yape_plin', '54@gmail.com', 0.00, 499.00),
(16, 7, 'ZH-2026-JAANXM', 'Entregado', '2026-11-28 16:34:10', 'retiro', 'Perseo 164', '960466754', 'mercado_pago', 'azul@gmail.com', 0.00, 10730.00),
(17, 5, 'ZH-2026-HN85A8', 'Registrado', '2026-11-28 17:09:05', 'despacho', 'Perseo 164', '960466754', 'tarjeta', 'jogeiber12@gmail.com', 10.00, 579.00);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `personal_access_tokens`
--

CREATE TABLE `personal_access_tokens` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `tokenable_type` varchar(255) NOT NULL,
  `tokenable_id` bigint(20) UNSIGNED NOT NULL,
  `name` text NOT NULL,
  `token` varchar(64) NOT NULL,
  `abilities` text DEFAULT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `personal_access_tokens`
--

INSERT INTO `personal_access_tokens` (`id`, `tokenable_type`, `tokenable_id`, `name`, `token`, `abilities`, `last_used_at`, `expires_at`, `created_at`, `updated_at`) VALUES
(2, 'App\\Models\\Cliente', 1, 'zentra-home', '1425a644f8966df1945d37fb5a2d3028672e94fea6c22c14a04e485c3ab08193', '[\"*\"]', '2026-11-08 01:32:09', NULL, '2026-11-08 01:32:06', '2026-11-08 01:32:09'),
(20, 'App\\Models\\Cliente', 1, 'zentra-home', '375bbe04a2afc96c7aeaac806d8e14f99e1fdf0f96504dd78385e9a26778f1e5', '[\"*\"]', '2026-11-20 01:19:21', NULL, '2026-11-20 01:18:43', '2026-11-20 01:19:21'),
(70, 'App\\Models\\Cliente', 5, 'zentra-home', '4d6873354854f0977a67171f68a751bc9018cde507d6f5aa8f27da60cc248587', '[\"*\"]', '2026-11-28 17:09:27', NULL, '2026-11-28 17:07:08', '2026-11-28 17:09:27');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `productos`
--

CREATE TABLE `productos` (
  `id_producto` int(10) UNSIGNED NOT NULL,
  `id_categoria` int(10) UNSIGNED NOT NULL,
  `codigo_sku` varchar(50) NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `marca` varchar(80) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `precio_regular` decimal(10,2) NOT NULL,
  `precio_oferta` decimal(10,2) DEFAULT NULL,
  `stock` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `imagen_url` varchar(255) DEFAULT NULL,
  `imagenes` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`imagenes`)),
  `caracteristicas` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`caracteristicas`)),
  `activo` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `productos`
--

INSERT INTO `productos` (`id_producto`, `id_categoria`, `codigo_sku`, `nombre`, `marca`, `descripcion`, `precio_regular`, `precio_oferta`, `stock`, `imagen_url`, `imagenes`, `caracteristicas`, `activo`) VALUES
(1, 3, 'ZH-001', 'Robot de cocina multifunción 38 cm x 32 cm x 35 cm', 'Por confirmar', 'Robot de cocina multifunción con pantalla táctil para preparar recetas paso a paso.', 2000.00, 1899.00, 12, 'productos-subidos/11e51f9a-112c-4e2c-bdec-8a66a9c91b7a.jpg', '[\"productos-subidos\\/11e51f9a-112c-4e2c-bdec-8a66a9c91b7a.jpg\"]', '[{\"etiqueta\":\"Dimensiones\",\"valor\":\"38 x 32 x 35 cm\"},{\"etiqueta\":\"Pantalla\",\"valor\":\"Táctil\"}]', 1),
(2, 5, 'ZH-002', 'Licuadora de Dial Roja 550W', 'Oster', 'Licuadora de 550 W con vaso de vidrio y control de dial.', 450.00, 350.00, 0, 'productos-subidos/0206ba5f-c53b-465f-9f82-71735fcfffcf.jpg', '[\"productos-subidos\\/0206ba5f-c53b-465f-9f82-71735fcfffcf.jpg\"]', '[{\"etiqueta\":\"Potencia\",\"valor\":\"550 W\"}]', 1),
(3, 2, 'ZH-003', 'LAVADORA Bespoke AI 25Kg Acero Oscuro Wf90f25adspe', 'Samsung', 'Lavadora de gran capacidad con tecnología AI y eficiencia energética.', 1900.00, 1850.00, 1, 'productos-subidos/e6247160-c7ed-40d0-be11-f48db13861b4.png', '[\"productos-subidos\\/e6247160-c7ed-40d0-be11-f48db13861b4.png\"]', '[{\"etiqueta\":\"Capacidad\",\"valor\":\"25 Kg\"},{\"etiqueta\":\"Color\",\"valor\":\"Acero oscuro\"}]', 1),
(4, 1, 'ZH-004', 'Refrigeradora MIDEA SIDE 511LTS', 'Midea', 'Refrigeradora side by side de 511 litros.', 3000.00, 2500.00, 15, 'productos-subidos/bfe049fa-be5b-45d9-aebd-d3b58163b674.jpg', '[\"productos-subidos\\/bfe049fa-be5b-45d9-aebd-d3b58163b674.jpg\"]', NULL, 1),
(5, 3, 'ZH-005', 'Cocina Eléctrica Infrarroja RAF R.8109 de 2 Hornillas 4400W Panel Táctil', 'RAF', 'Cocina eléctrica infrarroja de 2 hornillas con panel táctil.', 139.00, 84.00, 0, 'productos-subidos/df076295-635a-4fb1-96ca-5190baece556.jpg', '[\"productos-subidos\\/df076295-635a-4fb1-96ca-5190baece556.jpg\"]', NULL, 1),
(6, 3, 'ZH-006', 'MICROONDAS Empotrable Emtp24g2gxb 32 lt Negro', 'Por confirmar', 'Microondas empotrable de 32 litros, color negro.', 259.00, 249.00, 18, 'productos-subidos/1efcfe8f-9da6-4c73-a701-ffab81f49e14.jpg', '[\"productos-subidos\\/1efcfe8f-9da6-4c73-a701-ffab81f49e14.jpg\"]', NULL, 1),
(7, 5, 'ZH-007', 'PICATODO 3.5 Tazas - Onyx black', 'Por confirmar', 'Procesador de alimentos de 3.5 tazas.', 219.00, 169.00, 0, 'productos-subidos/678a382e-9fd0-4f89-8ad6-64cea7e213de.jpg', '[\"productos-subidos\\/678a382e-9fd0-4f89-8ad6-64cea7e213de.jpg\"]', NULL, 1),
(8, 5, 'ZH-008', 'Plancha vapor 1400W compacta Antiadherente', 'Por confirmar', 'Plancha a vapor compacta con base antiadherente.', 199.00, 149.00, 24, 'productos-subidos/535613ac-be13-4b78-9f73-0df02f99ef4d.jpg', '[\"productos-subidos\\/535613ac-be13-4b78-9f73-0df02f99ef4d.jpg\"]', NULL, 1),
(9, 4, 'ZH-009', 'LG Equipo de sonido 480W Bluetooth CJ44', 'LG', 'Equipo de sonido de 480 W con Bluetooth, radio FM y luces LED.', 899.00, 679.00, 10, 'productos-subidos/a6d39733-b5bb-410c-933f-428060e6d4ab.jpg', '[\"productos-subidos\\/a6d39733-b5bb-410c-933f-428060e6d4ab.jpg\"]', '[]', 1),
(10, 4, 'ZH-010', 'Consola Playstation 5 Slim con lectora de discos', 'Sony', 'Consola PlayStation 5 Slim con lectora de discos.', 3599.00, 3099.00, 28, 'productos-subidos/e8882ae1-1964-48ae-a0a6-1362cb64edc2.jpg', '[\"productos-subidos\\/e8882ae1-1964-48ae-a0a6-1362cb64edc2.jpg\"]', NULL, 1),
(11, 3, 'ZH-011', 'Cafetera automática 15 Lt Supremakaffe Touch Th-1750exnl 1350W', 'Supremakaffe', 'Cafetera automática con pantalla táctil de 1350 W.', 2499.00, 1899.00, 12, 'productos-subidos/7a6cbeeb-1bb5-44df-8fb3-bc666dbf26cc.jpg', '[\"productos-subidos\\/7a6cbeeb-1bb5-44df-8fb3-bc666dbf26cc.jpg\"]', NULL, 1),
(12, 2, 'ZH-012', 'Lava seca Ecobubble con Airwash 11kg/7kg', 'Samsung', 'Lavasecadora con tecnología Ecobubble y Airwash.', 4999.00, 3000.00, 17, 'productos-subidos/3f13dfa1-179b-46da-97ef-0207bfa2a618.jpg', '[\"productos-subidos\\/3f13dfa1-179b-46da-97ef-0207bfa2a618.jpg\"]', NULL, 1),
(13, 4, 'ZH-013', 'Televisor 32 PFD6910 mas Reproductor DVD Maxtron MX 1808', 'Philips', 'Televisor LED de 32 pulgadas con reproductor DVD.', 699.00, 569.00, 21, 'productos-subidos/2207644c-cf5f-4b17-b0c8-825f86c1a2e7.jpg', '[\"productos-subidos\\/2207644c-cf5f-4b17-b0c8-825f86c1a2e7.jpg\"]', NULL, 1),
(14, 5, 'ZH-014', 'Batidora de mano tecnología HeatSoft FPSTHMAMR', 'Por confirmar', 'Batidora de mano con tecnología HeatSoft.', 1800.00, 1200.00, 13, 'productos-subidos/0d3e3a85-aeae-4155-844f-7c281768e207.jpg', '[\"productos-subidos\\/0d3e3a85-aeae-4155-844f-7c281768e207.jpg\"]', NULL, 1),
(15, 5, 'ZH-015', 'Licuadora Portátil Shake & Go Mini colores', 'Por confirmar', 'Licuadora portátil recargable en varios colores.', 35.00, 30.00, 39, 'productos-subidos/a8e8f7d5-9581-4f62-9007-36c596dcaaf1.jpg', '[\"productos-subidos\\/a8e8f7d5-9581-4f62-9007-36c596dcaaf1.jpg\"]', NULL, 1),
(16, 4, 'ZH-016', 'Televisor Oled', 'Samsung', 'este es un producto bien caro', 6500.00, NULL, 49, 'productos-subidos/5b82208a-6255-4f42-b28b-45035b6cb0cc.jpg', '[\"productos-subidos\\/5b82208a-6255-4f42-b28b-45035b6cb0cc.jpg\"]', '[{\"etiqueta\":\"tama\\u00f1o\",\"valor\":\"40\\u00b0\"},{\"etiqueta\":\"dise\\u00f1o\",\"valor\":\"elegante\"}]', 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `resenas`
--

CREATE TABLE `resenas` (
  `id_resena` int(10) UNSIGNED NOT NULL,
  `id_cliente` int(10) UNSIGNED NOT NULL,
  `id_producto` int(10) UNSIGNED NOT NULL,
  `id_pedido` int(10) UNSIGNED NOT NULL,
  `calificacion` tinyint(3) UNSIGNED NOT NULL,
  `comentario` text DEFAULT NULL,
  `visible` tinyint(1) NOT NULL DEFAULT 1,
  `fecha_registro` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `resenas`
--

INSERT INTO `resenas` (`id_resena`, `id_cliente`, `id_producto`, `id_pedido`, `calificacion`, `comentario`, `visible`, `fecha_registro`) VALUES
(1, 5, 1, 6, 5, 'excelente producto', 1, '2026-11-23 05:27:51'),
(2, 5, 2, 7, 4, 'esta bueno pero necesito mas potencia', 1, '2026-11-23 05:29:52'),
(3, 2, 1, 4, 1, 'basura', 1, '2026-11-23 05:30:33'),
(4, 5, 6, 12, 4, 'buenisimo', 1, '2026-11-24 04:29:43'),
(5, 2, 2, 5, 5, 'excelente producto', 1, '2026-11-28 15:51:11'),
(6, 2, 10, 14, 5, 'excelente', 1, '2026-11-28 16:36:12'),
(7, 2, 3, 3, 5, 'Genial, me ahorra mucho tiempo.', 1, '2026-11-28 16:36:28'),
(8, 6, 2, 15, 5, 'Gran producto.', 1, '2026-11-28 16:38:02'),
(9, 6, 8, 15, 5, 'lo mejor en calidad', 1, '2026-11-28 16:38:12'),
(10, 7, 14, 16, 5, 'lo mejor', 1, '2026-11-28 16:38:37'),
(11, 7, 16, 16, 5, 'como en el cine', 1, '2026-11-28 16:38:43'),
(12, 7, 15, 16, 5, 'excelente', 1, '2026-11-28 16:38:54'),
(13, 7, 12, 16, 5, 'genial', 1, '2026-11-28 16:38:59'),
(14, 5, 3, 13, 5, 'lo mejor', 1, '2026-11-28 17:07:15'),
(15, 5, 10, 11, 5, 'genial', 1, '2026-11-28 17:07:26');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `sessions`
--

CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `cache`
--
ALTER TABLE `cache`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_expiration_index` (`expiration`);

--
-- Indices de la tabla `cache_locks`
--
ALTER TABLE `cache_locks`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_locks_expiration_index` (`expiration`);

--
-- Indices de la tabla `categorias`
--
ALTER TABLE `categorias`
  ADD PRIMARY KEY (`id_categoria`);

--
-- Indices de la tabla `clientes`
--
ALTER TABLE `clientes`
  ADD PRIMARY KEY (`id_cliente`),
  ADD UNIQUE KEY `clientes_correo_unique` (`correo`),
  ADD UNIQUE KEY `clientes_documento_unique` (`documento`);

--
-- Indices de la tabla `detalle_pedidos`
--
ALTER TABLE `detalle_pedidos`
  ADD PRIMARY KEY (`id_detalle`),
  ADD KEY `detalle_pedidos_id_pedido_foreign` (`id_pedido`),
  ADD KEY `detalle_pedidos_id_producto_foreign` (`id_producto`);

--
-- Indices de la tabla `failed_jobs`
--
ALTER TABLE `failed_jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`),
  ADD KEY `failed_jobs_connection_queue_failed_at_index` (`connection`,`queue`,`failed_at`);

--
-- Indices de la tabla `jobs`
--
ALTER TABLE `jobs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `jobs_queue_index` (`queue`);

--
-- Indices de la tabla `job_batches`
--
ALTER TABLE `job_batches`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`email`);

--
-- Indices de la tabla `pedidos`
--
ALTER TABLE `pedidos`
  ADD PRIMARY KEY (`id_pedido`),
  ADD UNIQUE KEY `pedidos_codigo_rastreo_unique` (`codigo_rastreo`),
  ADD KEY `pedidos_id_cliente_foreign` (`id_cliente`);

--
-- Indices de la tabla `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  ADD KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`),
  ADD KEY `personal_access_tokens_expires_at_index` (`expires_at`);

--
-- Indices de la tabla `productos`
--
ALTER TABLE `productos`
  ADD PRIMARY KEY (`id_producto`),
  ADD UNIQUE KEY `productos_codigo_sku_unique` (`codigo_sku`),
  ADD KEY `productos_id_categoria_foreign` (`id_categoria`);

--
-- Indices de la tabla `resenas`
--
ALTER TABLE `resenas`
  ADD PRIMARY KEY (`id_resena`),
  ADD UNIQUE KEY `resenas_id_cliente_id_producto_unique` (`id_cliente`,`id_producto`),
  ADD KEY `resenas_id_producto_foreign` (`id_producto`),
  ADD KEY `resenas_id_pedido_foreign` (`id_pedido`);

--
-- Indices de la tabla `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sessions_user_id_index` (`user_id`),
  ADD KEY `sessions_last_activity_index` (`last_activity`);

--
-- Indices de la tabla `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `categorias`
--
ALTER TABLE `categorias`
  MODIFY `id_categoria` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `clientes`
--
ALTER TABLE `clientes`
  MODIFY `id_cliente` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT de la tabla `detalle_pedidos`
--
ALTER TABLE `detalle_pedidos`
  MODIFY `id_detalle` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=24;

--
-- AUTO_INCREMENT de la tabla `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `jobs`
--
ALTER TABLE `jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT de la tabla `pedidos`
--
ALTER TABLE `pedidos`
  MODIFY `id_pedido` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT de la tabla `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=71;

--
-- AUTO_INCREMENT de la tabla `productos`
--
ALTER TABLE `productos`
  MODIFY `id_producto` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT de la tabla `resenas`
--
ALTER TABLE `resenas`
  MODIFY `id_resena` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT de la tabla `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `detalle_pedidos`
--
ALTER TABLE `detalle_pedidos`
  ADD CONSTRAINT `detalle_pedidos_id_pedido_foreign` FOREIGN KEY (`id_pedido`) REFERENCES `pedidos` (`id_pedido`),
  ADD CONSTRAINT `detalle_pedidos_id_producto_foreign` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`);

--
-- Filtros para la tabla `pedidos`
--
ALTER TABLE `pedidos`
  ADD CONSTRAINT `pedidos_id_cliente_foreign` FOREIGN KEY (`id_cliente`) REFERENCES `clientes` (`id_cliente`);

--
-- Filtros para la tabla `productos`
--
ALTER TABLE `productos`
  ADD CONSTRAINT `productos_id_categoria_foreign` FOREIGN KEY (`id_categoria`) REFERENCES `categorias` (`id_categoria`);

--
-- Filtros para la tabla `resenas`
--
ALTER TABLE `resenas`
  ADD CONSTRAINT `resenas_id_cliente_foreign` FOREIGN KEY (`id_cliente`) REFERENCES `clientes` (`id_cliente`),
  ADD CONSTRAINT `resenas_id_pedido_foreign` FOREIGN KEY (`id_pedido`) REFERENCES `pedidos` (`id_pedido`),
  ADD CONSTRAINT `resenas_id_producto_foreign` FOREIGN KEY (`id_producto`) REFERENCES `productos` (`id_producto`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
