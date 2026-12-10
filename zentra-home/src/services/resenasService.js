import { http } from "./http";

const USAR_MOCK = import.meta.env.VITE_USAR_MOCK_PRODUCTOS !== "false";

// Convierte el error de la API en un Error con mensaje legible y el código HTTP
function normalizarError(err) {
  let mensaje = "Ocurrió un error inesperado. Inténtalo nuevamente.";

  if (!err.response) {
    mensaje = "No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.";
  } else if (err.response.data?.errors) {
    mensaje = Object.values(err.response.data.errors)[0][0]; // primer error de validación
  } else if (err.response.data?.message) {
    mensaje = err.response.data.message;
  }

  const error = new Error(mensaje);
  error.status = err.response?.status;
  return error;
}

/*
 * GET /api/productos/{id}/resenas   (público)
 *   200: { promedio, total, resenas: [{ id_resena, autor, calificacion, comentario, fecha, verificada }] }
 */
export async function obtenerResenas(idProducto) {
  if (USAR_MOCK) return { promedio: 0, total: 0, resenas: [] };

  const { data } = await http.get(`/productos/${idProducto}/resenas`);
  return data.data ?? data;
}

/*
 * GET /api/resenas/pendientes   (requiere sesión)
 *   200: [{ id_producto, nombre, imagen_url, codigo_rastreo }]
 */
export async function obtenerPendientes() {
  if (USAR_MOCK) return [];

  const { data } = await http.get("/resenas/pendientes");
  return data.data ?? data;
}

/*
 * POST /api/resenas   (requiere sesión)
 *   body: { id_producto, calificacion (1-5), comentario? }
 *   201: la reseña creada · 403: no compró/recibió el producto · 409: ya opinó
 */
export async function publicarResena({ idProducto, calificacion, comentario }) {
  if (USAR_MOCK) {
    throw new Error("Las opiniones no están disponibles en el modo de prueba.");
  }

  try {
    const { data } = await http.post("/resenas", {
      id_producto: idProducto,
      calificacion,
      comentario: comentario.trim() || null,
    });
    return data.data ?? data;
  } catch (err) {
    throw normalizarError(err);
  }
}