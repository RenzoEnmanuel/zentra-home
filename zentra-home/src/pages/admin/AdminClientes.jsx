import { useEffect, useState } from "react";
import { Search, Eye, Users, UserPlus, ShoppingBag } from "lucide-react";
import DetalleCliente from "../../components/admin/DetalleCliente";
import TarjetaDato from "../../components/admin/TarjetaDato";
import { listarClientesAdmin } from "../../services/adminService";
import { formatoFecha, formatoSoles, normalizarTexto } from "../../utils/formato";
import "./AdminPaginas.css";

const FILTROS = ["Todos", "Con pedidos", "Sin pedidos"];

export default function AdminClientes() {
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState("Todos");
  const [seleccionado, setSeleccionado] = useState(null);

  const cargar = () => {
    setCargando(true);
    setError("");
    listarClientesAdmin()
      .then(setClientes)
      .catch(() => setError("No pudimos cargar los clientes."))
      .finally(() => setCargando(false));
  };

  // Carga inicial (con la bandera `activo` para no actualizar si el usuario ya salió)
  useEffect(() => {
    let activo = true;
    listarClientesAdmin()
      .then((datos) => activo && setClientes(datos))
      .catch(() => activo && setError("No pudimos cargar los clientes."))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, []);

  // Buscar por nombre, documento o correo (sin importar mayúsculas ni tildes)
  const texto = normalizarTexto(busqueda.trim());
  const visibles = clientes.filter((c) => {
    const coincideFiltro =
      filtro === "Todos" ||
      (filtro === "Con pedidos" ? c.total_pedidos > 0 : c.total_pedidos === 0);
    const coincideTexto =
      !texto ||
      normalizarTexto(`${c.nombres} ${c.apellidos} ${c.documento} ${c.correo}`).includes(texto);
    return coincideFiltro && coincideTexto;
  });

  const cuenta = (f) =>
    f === "Todos"
      ? clientes.length
      : clientes.filter((c) => (f === "Con pedidos" ? c.total_pedidos > 0 : c.total_pedidos === 0)).length;

  // Resumen superior
  const hoy = new Date();
  const nuevosMes = clientes.filter((c) => {
    const f = new Date(c.fecha_registro);
    return f.getMonth() === hoy.getMonth() && f.getFullYear() === hoy.getFullYear();
  }).length;
  const conPedidos = cuenta("Con pedidos");

  return (
    <>
      <div className="resumen__tarjetas clientes__tarjetas">
        <TarjetaDato titulo="Clientes registrados" valor={clientes.length} nota="Total en la tienda" Icono={Users} />
        <TarjetaDato titulo="Nuevos este mes" valor={nuevosMes} nota="Registros del mes actual" Icono={UserPlus} />
        <TarjetaDato titulo="Con pedidos" valor={conPedidos} nota={`${clientes.length - conPedidos} aún sin comprar`} Icono={ShoppingBag} />
      </div>

      <div className="pedidos__barra">
        <div className="buscador">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            placeholder="Buscar por nombre, documento o correo"
            aria-label="Buscar clientes"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <div className="filtros" role="group" aria-label="Filtrar clientes">
          {FILTROS.map((f) => (
            <button
              key={f}
              type="button"
              className={`filtro ${filtro === f ? "filtro--activo" : ""}`}
              aria-pressed={filtro === f}
              onClick={() => setFiltro(f)}
            >
              {f} ({cuenta(f)})
            </button>
          ))}
        </div>
      </div>

      {cargando && <p className="panel aviso-panel" role="status">Cargando clientes…</p>}

      {!cargando && error && (
        <div className="panel aviso-panel" role="alert">
          <p>{error}</p>
          <button type="button" className="boton-pildora" onClick={cargar}>Reintentar</button>
        </div>
      )}

      {!cargando && !error && (
        <div className="panel tabla-envoltorio">
          <table className="tabla">
            <thead>
              <tr>
                <th>Cliente</th><th>Correo</th><th>Registro</th>
                <th>Pedidos</th><th>Total comprado</th><th className="tabla__derecha">Acción</th>
              </tr>
            </thead>
            <tbody>
              {visibles.length === 0 ? (
                <tr><td colSpan="6" className="tabla__vacio">No hay clientes que coincidan.</td></tr>
              ) : (
                visibles.map((c) => (
                  <tr key={c.id_cliente}>
                    <td>
                      <span className="tabla__codigo">{c.nombres} {c.apellidos}</span>
                      <small className="tabla__sku">Doc. {c.documento}</small>
                    </td>
                    <td>{c.correo}</td>
                    <td>{formatoFecha(c.fecha_registro)}</td>
                    <td>
                      <span className={`badge ${c.total_pedidos > 0 ? "badge--activo" : "badge--desactivado"}`}>
                        {c.total_pedidos}
                      </span>
                    </td>
                    <td className="tabla__total">{formatoSoles(c.total_comprado)}</td>
                    <td>
                      <div className="tabla__acciones">
                        <button type="button" className="boton-revisar" onClick={() => setSeleccionado(c)}>
                          <Eye size={14} aria-hidden="true" /> Ver
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {seleccionado && (
        <DetalleCliente cliente={seleccionado} onCerrar={() => setSeleccionado(null)} />
      )}
    </>
  );
}