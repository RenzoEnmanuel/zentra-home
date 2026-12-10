import { useEffect } from "react";
import { formatoFecha, formatoSoles, normalizarTexto } from "../../utils/formato";

const claseEstado = (estado) => normalizarTexto(estado).replace(/\s+/g, "-");

export default function DetalleCliente({ cliente, onCerrar }) {
  // Cerrar con la tecla Escape
  useEffect(() => {
    const alTeclear = (e) => e.key === "Escape" && onCerrar();
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, [onCerrar]);

  return (
    <div className="modal-fondo" onClick={onCerrar}>
      <div
        className="modal modal--ancho"
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-cliente"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="titulo-cliente" className="modal__titulo">
          {cliente.nombres} {cliente.apellidos}
        </h3>

        <dl className="modal__datos">
          <div><dt>Documento</dt><dd>{cliente.documento}</dd></div>
          <div><dt>Correo</dt><dd>{cliente.correo}</dd></div>
          <div><dt>Cliente desde</dt><dd>{formatoFecha(cliente.fecha_registro)}</dd></div>
          <div><dt>Pedidos realizados</dt><dd>{cliente.total_pedidos}</dd></div>
          <div><dt>Total comprado</dt><dd>{formatoSoles(cliente.total_comprado)}</dd></div>
        </dl>

        <section aria-labelledby="titulo-historial">
          <h4 id="titulo-historial" className="cliente__subtitulo">Historial de pedidos</h4>

          {cliente.pedidos.length === 0 ? (
            <p className="cliente__vacio">Este cliente aún no ha registrado pedidos.</p>
          ) : (
            <ul className="cliente__pedidos">
              {cliente.pedidos.map((p) => (
                <li key={p.codigo}>
                  <div>
                    <strong>{p.codigo}</strong>
                    <small>{formatoFecha(p.fecha)}</small>
                  </div>
                  <span className="tabla__total">{formatoSoles(p.total)}</span>
                  <span className={`badge badge--${claseEstado(p.estado)}`}>{p.estado}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="modal__acciones">
          <button type="button" className="boton-pildora" onClick={onCerrar}>Cerrar</button>
        </div>
      </div>
    </div>
  );
}