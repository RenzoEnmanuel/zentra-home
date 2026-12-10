import { useEffect, useState } from "react";
import { Search, Pencil, Plus } from "lucide-react";
import FormularioProducto from "../../components/admin/FormularioProducto";
import {
  listarProductosAdmin,
  crearProductoAdmin,
  actualizarProductoAdmin,
  cambiarActivoProducto,
} from "../../services/adminService";
import { STOCK_CRITICO } from "../../data/admin";
import { formatoSoles, normalizarTexto } from "../../utils/formato";
import "./AdminPaginas.css";

// Convierte el error de validación de Laravel (422) en el formato que entiende el formulario:
// un Error con "campos" = { campo: "mensaje" } para marcar cada campo en rojo.
function errorDeFormulario(e) {
  const errores = e.response?.data?.errors;
  if (!errores) return new Error("No se pudo guardar el producto. Intenta nuevamente.");

  // Los errores de imagen y de especificaciones no tienen un campo único que marcar:
  // van como mensaje general
  const esAparte = (campo) => campo === "imagen_url" || campo.startsWith("caracteristicas");

  const campos = {};
  for (const [campo, mensajes] of Object.entries(errores)) {
    if (!esAparte(campo)) campos[campo] = mensajes[0];
  }

  const mensajeAparte = Object.entries(errores).find(([campo]) => esAparte(campo))?.[1][0];
  const error = new Error(mensajeAparte ?? "Revisa los datos ingresados.");
  error.campos = campos;
  return error;
}

export default function AdminProductos() {
  // Los productos vienen de la API (GET /api/admin/productos): activos y desactivados
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(""); // no se pudo cargar la lista
  const [aviso, setAviso] = useState(""); // no se pudo activar o desactivar un producto
  const [intento, setIntento] = useState(0);
  const [formulario, setFormulario] = useState(null); // null = cerrado | "nuevo" | un producto
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    let activo = true;
    listarProductosAdmin()
      .then((datos) => {
        if (!activo) return;
        setProductos(datos);
        setError("");
      })
      .catch(() => {
        if (activo) setError("No pudimos cargar los productos. Intenta nuevamente.");
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, [intento]);

  const reintentar = () => {
    setCargando(true);
    setIntento((n) => n + 1);
  };

  // Buscar por nombre, SKU o categoría (sin importar mayúsculas ni tildes)
  const texto = normalizarTexto(busqueda.trim());
  const visibles = productos.filter(
    (p) =>
      !texto || normalizarTexto(`${p.nombre} ${p.codigo_sku} ${p.categoria}`).includes(texto)
  );

  // Guarda en la base de datos y actualiza la fila con lo que responde la API
  const cambiarActivo = async (p) => {
    try {
      const actualizado = await cambiarActivoProducto(p.id_producto, !p.activo);
      setProductos((lista) => lista.map((x) => (x.id_producto === p.id_producto ? actualizado : x)));
      setAviso("");
    } catch {
      setAviso("No se pudo cambiar la disponibilidad del producto.");
    }
  };

  // El formulario espera esta función: si lanza un error, lo muestra dentro del formulario
  const guardarProducto = async (datos) => {
    try {
      if (formulario === "nuevo") {
        const creado = await crearProductoAdmin(datos);
        setProductos((lista) => [creado, ...lista]);
      } else {
        const actualizado = await actualizarProductoAdmin(formulario.id_producto, datos);
        setProductos((lista) =>
          lista.map((x) => (x.id_producto === actualizado.id_producto ? actualizado : x))
        );
      }
    } catch (e) {
      throw errorDeFormulario(e);
    }
    setAviso("");
    setFormulario(null);
  };

  // SKU ya usados por OTROS productos (para no permitir repetidos)
  const skusUsados = formulario
    ? productos
        .filter((p) => formulario === "nuevo" || p.id_producto !== formulario.id_producto)
        .map((p) => p.codigo_sku.toLowerCase())
    : [];

  const claseStock = (stock) =>
    stock <= 0 ? "stock stock--cero" : stock <= STOCK_CRITICO ? "stock stock--bajo" : "stock";

  return (
    <>
      <div className="pedidos__barra">
        <div className="buscador">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            placeholder="Buscar nombre, SKU o categoría"
            aria-label="Buscar productos"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <button type="button" className="boton-pildora boton-nuevo" onClick={() => setFormulario("nuevo")}>
          <Plus size={14} aria-hidden="true" /> Nuevo producto
        </button>
      </div>

      {aviso && <p className="panel aviso-panel" role="alert">{aviso}</p>}

      {cargando && <p className="panel aviso-panel" role="status">Cargando productos…</p>}

      {!cargando && error && (
        <div className="panel aviso-panel" role="alert">
          <p>{error}</p>
          <button type="button" className="boton-pildora" onClick={reintentar}>Reintentar</button>
        </div>
      )}

      {!cargando && !error && (
        <div className="panel tabla-envoltorio">
          <table className="tabla">
            <thead>
              <tr>
                <th>Producto</th><th>Categoría</th><th>Precio</th>
                <th>Stock</th><th>Disponibilidad</th><th className="tabla__derecha">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {visibles.length === 0 ? (
                <tr><td colSpan="6" className="tabla__vacio">No hay productos que coincidan.</td></tr>
              ) : (
                visibles.map((p) => (
                  <tr key={p.id_producto} className={p.activo ? "" : "fila--inactiva"}>
                    <td>
                      <span className="tabla__codigo">{p.nombre}</span>
                      <small className="tabla__sku">{p.codigo_sku}</small>
                    </td>
                    <td>{p.categoria}</td>
                    <td className="tabla__total">
                      {formatoSoles(p.precio_oferta ?? p.precio_regular)}
                      {p.precio_oferta != null && <s className="tabla__tachado">{formatoSoles(p.precio_regular)}</s>}
                    </td>
                    <td className={claseStock(p.stock)}>{p.stock} {p.stock === 1 ? "unidad" : "unidades"}</td>
                    <td>
                      <span className={`badge ${p.activo ? "badge--activo" : "badge--desactivado"}`}>
                        {p.activo ? "Activo" : "Desactivado"}
                      </span>
                    </td>
                    <td>
                      <div className="tabla__acciones">
                        <button type="button" className="boton-revisar" onClick={() => setFormulario(p)}>
                          <Pencil size={14} aria-hidden="true" /> Editar
                        </button>
                        <button
                          type="button"
                          className={p.activo ? "boton-desactivar" : "boton-activar"}
                          onClick={() => cambiarActivo(p)}
                        >
                          {p.activo ? "Desactivar" : "Activar"}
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

      {formulario && (
        <FormularioProducto
          producto={formulario === "nuevo" ? null : formulario}
          skusUsados={skusUsados}
          onCerrar={() => setFormulario(null)}
          onGuardar={guardarProducto}
        />
      )}
    </>
  );
}