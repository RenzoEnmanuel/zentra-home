import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { CircleCheck, Clock, Copy, Check, Printer } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import useCheckout from "../../hooks/useCheckout";
import { formatoFechaHora, formatoSolesExacto } from "../../utils/formato";
import { OPCIONES_ENTREGA, HORAS_PLAZO_MP } from "../../data/checkout";
import "./Checkout.css";

const NOMBRE_METODO = {
  tarjeta: "Tarjeta de crédito o débito",
  yape_plin: "Yape o Plin",
  mercado_pago: "Mercado Pago",
};

export default function Finalizado() {
  const { usuario } = useAuth();
  const { pedidoCreado: pedido, infoPago, telefono } = useCheckout();
  const [copiado, setCopiado] = useState(false);

  // Si entra directo a esta URL (o recarga la página) no hay pedido que mostrar
  if (!pedido) return <Navigate to="/" replace />;

  const copiarCodigo = async () => {
    try {
      await navigator.clipboard.writeText(pedido.codigo_rastreo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // Si el navegador no deja copiar, el código sigue visible para anotarlo
    }
  };

  const esMercadoPago = pedido.metodo_pago === "mercado_pago";
  const nombreCompleto = `${usuario?.nombres ?? ""} ${usuario?.apellidos ?? ""}`.trim();
  const primerNombre = usuario?.nombres?.split(" ")[0];
  const entrega =
    OPCIONES_ENTREGA.find((o) => o.id === pedido.tipo_entrega)?.etiqueta ?? pedido.tipo_entrega;
  const subtotalProductos = pedido.detalle.reduce((suma, d) => suma + d.subtotal, 0);

  // Mercado Pago: el plazo cuenta desde que se registró el pedido
  const limiteMercadoPago = new Date(
    new Date(pedido.fecha_registro).getTime() + HORAS_PLAZO_MP * 60 * 60 * 1000
  );

  // Detalle del método de pago que se muestra en el comprobante
  let detallePago = "";
  if (pedido.metodo_pago === "tarjeta" && infoPago) {
    detallePago = `${infoPago.marca || "Tarjeta"} terminada en ${infoPago.ultimos4}`;
  } else if (pedido.metodo_pago === "yape_plin" && infoPago) {
    detallePago = `Código de operación ${infoPago.codigoOperacion}`;
  } else if (esMercadoPago) {
    detallePago = `Completa tu pago antes del ${formatoFechaHora(limiteMercadoPago)}`;
  }

  return (
    <section aria-labelledby="titulo-final">
      <div className={`final__cabecera ${esMercadoPago ? "final__cabecera--pendiente" : ""}`}>
        <span className="final__icono" aria-hidden="true">
          {esMercadoPago ? <Clock size={28} /> : <CircleCheck size={28} />}
        </span>
        <div>
          <h1 id="titulo-final" className="paso__titulo">
            ¡Gracias por tu compra{primerNombre ? `, ${primerNombre}` : ""}!
          </h1>
          <p>
            {esMercadoPago
              ? "Registramos tu pedido. Completa tu pago en Mercado Pago dentro de las próximas 24 horas."
              : "Tu pago fue procesado correctamente y tu pedido ya está registrado."}
          </p>
        </div>
      </div>

      <p className="paso__texto">Tu número de código del pedido es:</p>
      <div className="final__codigo">
        <p className="codigo-pedido">{pedido.codigo_rastreo}</p>
        <button type="button" className="final__copiar no-imprimir" onClick={copiarCodigo}>
          {copiado ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
          {copiado ? "¡Código copiado!" : "Copiar código"}
        </button>
      </div>

      <article className="comprobante" aria-labelledby="titulo-comprobante">
        <h2 id="titulo-comprobante" className="comprobante__titulo">Resumen de tu compra</h2>

        <dl className="comprobante__datos">
          <div><dt>Fecha</dt><dd>{formatoFechaHora(pedido.fecha_registro)}</dd></div>
          <div><dt>Estado</dt><dd>{pedido.estado}</dd></div>
          <div><dt>Cliente</dt><dd>{nombreCompleto || "—"}</dd></div>
          <div><dt>Correo de la boleta</dt><dd>{pedido.correo_boleta}</dd></div>
        </dl>

        <ul className="comprobante__productos">
          {pedido.detalle.map((d) => (
            <li key={d.id_producto}>
              {d.imagen && <img src={d.imagen} alt="" />}
              <div className="comprobante__producto-info">
                <strong>{d.nombre}</strong>
                <small>{d.cantidad} × {formatoSolesExacto(d.precio_unitario)}</small>
              </div>
              <span>{formatoSolesExacto(d.subtotal)}</span>
            </li>
          ))}
        </ul>

        <dl className="comprobante__totales">
          <div><dt>Productos</dt><dd>{formatoSolesExacto(subtotalProductos)}</dd></div>
          <div>
            <dt>Entrega</dt>
            <dd>{pedido.costo_envio > 0 ? formatoSolesExacto(pedido.costo_envio) : "Gratis"}</dd>
          </div>
          <div className="comprobante__total">
            <dt>{esMercadoPago ? "Total a pagar" : "Total pagado"}</dt>
            <dd>{formatoSolesExacto(pedido.monto_total)}</dd>
          </div>
        </dl>

        <div className="comprobante__bloques">
          <div>
            <h3>Entrega</h3>
            <p>{entrega}</p>
            {pedido.direccion && <p>{pedido.direccion}</p>}
            {telefono && <p>Teléfono: {telefono}</p>}
          </div>
          <div>
            <h3>Pago</h3>
            <p>{NOMBRE_METODO[pedido.metodo_pago] ?? pedido.metodo_pago}</p>
            {detallePago && <p>{detallePago}</p>}
          </div>
        </div>
      </article>

      <div className="paso__acciones">
        <Link to={`/rastreo/${pedido.codigo_rastreo}`} className="boton-pildora">
          Rastrear mi pedido
        </Link>
        <button type="button" className="boton-pildora boton-pildora--claro" onClick={() => window.print()}>
          <Printer size={14} aria-hidden="true" /> Imprimir comprobante
        </button>
        <Link to="/" className="boton-pildora boton-pildora--claro">Seguir comprando</Link>
      </div>
    </section>
  );
}