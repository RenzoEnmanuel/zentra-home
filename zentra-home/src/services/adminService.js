import { http } from "./http";

export async function listarPedidosAdmin() {
  const { data } = await http.get("/admin/pedidos");
  return data;
}

export async function cambiarEstadoPedido(codigo, estado) {
  const { data } = await http.patch(
    `/admin/pedidos/${encodeURIComponent(codigo)}`,
    { estado }
  );
  return data;
}

// ---------- Productos del panel ----------
// GET /api/admin/productos (todos: activos y desactivados)
export async function listarProductosAdmin() {
  const { data } = await http.get("/admin/productos");
  return data;
}

// POST /api/admin/productos
export async function crearProductoAdmin(producto) {
  const { data } = await http.post("/admin/productos", producto);
  return data;
}

// PUT /api/admin/productos/{id}
export async function actualizarProductoAdmin(id, producto) {
  const { data } = await http.put(`/admin/productos/${id}`, producto);
  return data;
}

// PATCH /api/admin/productos/{id}/activo (desactivar no borra: solo oculta de la tienda)
export async function cambiarActivoProducto(id, activo) {
  const { data } = await http.patch(`/admin/productos/${id}/activo`, { activo });
  return data;
}

// ---------- Página principal del panel ----------
// GET /api/admin/resumen
export async function obtenerResumenAdmin() {
  const { data } = await http.get("/admin/resumen");
  return data;
}

const USAR_MOCK_CLIENTES = import.meta.env.VITE_USAR_MOCK_CLIENTES !== "false";
const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms));

const CLIENTES_MOCK = [
  { id_cliente: 1, nombres: "María",  apellidos: "Torres",    correo: "maria.torres@gmail.com",   documento: "45879612", fecha_registro: "2026-09-12T10:20:00", total_pedidos: 2, total_comprado: 2548, ultimo_pedido: "2026-11-06T10:42:00",
    pedidos: [{ codigo: "ZH-2026-0004", fecha: "2026-11-06T10:42:00", total: 2099, estado: "Registrado" }, { codigo: "ZH-2026-0001", fecha: "2026-10-02T15:10:00", total: 449, estado: "Entregado" }] },
  { id_cliente: 2, nombres: "Carlos", apellidos: "Mendoza",   correo: "carlos.mendoza@hotmail.com", documento: "40125873", fecha_registro: "2026-09-20T09:05:00", total_pedidos: 1, total_comprado: 1849, ultimo_pedido: "2026-11-05T09:16:00",
    pedidos: [{ codigo: "ZH-2026-0003", fecha: "2026-11-05T09:16:00", total: 1849, estado: "En proceso" }] },
  { id_cliente: 3, nombres: "Lucía",  apellidos: "Fernández", correo: "lucia.fernandez@gmail.com", documento: "72458631", fecha_registro: "2026-10-03T16:40:00", total_pedidos: 1, total_comprado: 1399, ultimo_pedido: "2026-11-04T16:28:00",
    pedidos: [{ codigo: "ZH-2026-0002", fecha: "2026-11-04T16:28:00", total: 1399, estado: "Despachado" }] },
  { id_cliente: 4, nombres: "Diego",  apellidos: "Salazar",   correo: "diego.salazar@outlook.com", documento: "70256984", fecha_registro: "2026-10-15T12:00:00", total_pedidos: 0, total_comprado: 0, ultimo_pedido: null, pedidos: [] },
  { id_cliente: 5, nombres: "Andrea", apellidos: "Rojas",     correo: "andrea.rojas@gmail.com",    documento: "46321587", fecha_registro: "2026-11-02T18:25:00", total_pedidos: 0, total_comprado: 0, ultimo_pedido: null, pedidos: [] },
];

export async function listarClientesAdmin() {
  if (USAR_MOCK_CLIENTES) {
    await esperar(500); // simula la espera de red
    return CLIENTES_MOCK;
  }
  const { data } = await http.get("/admin/clientes");
  return data.data ?? data;
}