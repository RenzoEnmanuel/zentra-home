import { formatoSolesExacto } from "../../utils/formato";
import "./DetallePago.css";

export default function PagoMercadoPago({ total, limite }) {
  const textoLimite = limite.toLocaleString("es-PE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="pago-detalle">
      <p className="pago-detalle__texto">
        Al confirmar, te llevaremos a <strong>Mercado Pago</strong> para completar tu pago de{" "}
        <strong>{formatoSolesExacto(total)}</strong> de forma segura, con tu tarjeta o tu saldo.
      </p>

      <div className="mp-plazo">
        <strong>Tienes 24 horas para completar tu pago</strong>
        <span>
          Plazo máximo: {textoLimite}. Si el pago no se completa dentro de ese tiempo, tu pedido se
          cancelará.
        </span>
      </div>

      <p className="pago-detalle__nota">
        Podrás ver el estado de tu pedido en cualquier momento desde «Rastrear mi pedido».
      </p>
    </div>
  );
}