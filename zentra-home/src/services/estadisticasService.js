import { http } from "./http";

const USAR_MOCK = import.meta.env.VITE_USAR_MOCK_PRODUCTOS !== "false";

/*
 * GET /api/estadisticas   (público)
 *   200: { hogares_equipados, pedidos_entregados, satisfaccion, total_resenas }
 */
export async function obtenerEstadisticas() {
  if (USAR_MOCK) {
    return { hogares_equipados: 0, pedidos_entregados: 0, satisfaccion: 0, total_resenas: 0 };
  }

  const { data } = await http.get("/estadisticas");
  return data.data ?? data;
}