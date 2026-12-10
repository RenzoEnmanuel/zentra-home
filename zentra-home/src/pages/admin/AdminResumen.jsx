import { useEffect, useState } from "react";
import { ClipboardList, ShoppingCart, Package, Info } from "lucide-react";
import TarjetaDato from "../../components/admin/TarjetaDato";
import GraficoVentas from "../../components/admin/GraficoVentas";
import DonaEstados from "../../components/admin/DonaEstados";
import { obtenerResumenAdmin } from "../../services/adminService";
import { formatoSoles } from "../../utils/formato";
import "./AdminPaginas.css";

// 61800 -> "S/ 61.8K"; los montos menores a mil se muestran completos
const formatoCorto = (n) => (n >= 1000 ? `S/ ${(n / 1000).toFixed(1)}K` : formatoSoles(n));

export default function AdminResumen() {
  // Todos los datos vienen de la API (GET /api/admin/resumen)
  const [resumen, setResumen] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    obtenerResumenAdmin()
      .then((datos) => {
        if (activo) setResumen(datos);
      })
      .catch(() => {
        if (activo) setError("No pudimos cargar el resumen. Intenta nuevamente.");
      });
    return () => {
      activo = false;
    };
  }, []);

  // Fecha de hoy, ej. "Viernes, 6 de noviembre"
  const hoy = new Date().toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long" });
  const fecha = hoy.charAt(0).toUpperCase() + hoy.slice(1);

  const saludo = (
    <div className="admin-saludo">
      <p className="admin-saludo__fecha">{fecha}</p>
      <h2 className="admin-saludo__titulo">Bienvenido, admin</h2>
    </div>
  );

  if (error) {
    return (
      <>
        {saludo}
        <p className="panel aviso-panel" role="alert">{error}</p>
      </>
    );
  }

  if (!resumen) {
    return (
      <>
        {saludo}
        <p className="panel aviso-panel" role="status">Cargando resumen…</p>
      </>
    );
  }

  const {
    pedidos_pendientes: pendientes,
    ventas_registradas: ventas,
    productos_activos: productosActivos,
    stock_critico: stockCritico,
    ventas_mensuales: ventasMensuales,
    pedidos_por_estado: pedidosPorEstado,
  } = resumen;

  // Gráfico: último mes frente al anterior
  const ultimo = ventasMensuales[ventasMensuales.length - 1];
  const anterior = ventasMensuales[ventasMensuales.length - 2];
  const pedidosMes = pedidosPorEstado.reduce((suma, e) => suma + e.cantidad, 0);

  // Si no hubo ventas el mes anterior (o no hay pedidos) no se puede calcular y no se muestra
  const crecimiento = anterior.monto > 0 ? ((ultimo.monto - anterior.monto) / anterior.monto) * 100 : null;
  const ticketPromedio = pedidosMes > 0 ? Math.round(ultimo.monto / pedidosMes) : 0;

  return (
    <>
      {saludo}

      <section className="resumen__tarjetas" aria-label="Indicadores principales">
        <TarjetaDato titulo="Pedidos pendientes" valor={pendientes} nota="Requieren seguimiento" Icono={ClipboardList} />
        <TarjetaDato titulo="Ventas registradas" valor={formatoSoles(ventas)} nota="En todos los pedidos" Icono={ShoppingCart} />
        <TarjetaDato titulo="Productos activos" valor={productosActivos} nota="En el catálogo" Icono={Package} />
        <TarjetaDato titulo="Stock crítico" valor={stockCritico} nota="Productos por reponer" Icono={Info} alerta />
      </section>

      <section className="resumen__paneles">
        <article className="panel">
          <div className="panel__cabecera">
            <div>
              <h3 className="panel__titulo">
                Evolución de ventas
                {crecimiento !== null && (
                  <span className="crecimiento">
                    {crecimiento >= 0 ? "+" : ""}{crecimiento.toFixed(1)}%
                  </span>
                )}
              </h3>
              <p className="panel__sub">Valor referencial de pedidos registrados</p>
            </div>
            <span className="chip">Últimos 6 meses</span>
          </div>

          <div className="mini-stats">
            <div><small>Ventas de {ultimo.mes}</small><strong>{formatoCorto(ultimo.monto)}</strong></div>
            <div><small>Pedidos</small><strong>{pedidosMes}</strong></div>
            <div><small>Ticket promedio</small><strong>{formatoSoles(ticketPromedio)}</strong></div>
          </div>

          <GraficoVentas datos={ventasMensuales} />
        </article>

        <article className="panel">
          <h3 className="panel__titulo">Estado de pedidos</h3>
          <p className="panel__sub">Distribución del mes actual</p>
          <DonaEstados datos={pedidosPorEstado} />
        </article>
      </section>
    </>
  );
}
