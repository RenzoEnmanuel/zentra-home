import { useEffect, useState } from "react";
import { formatoSolesExacto } from "../../utils/formato";
import { DATOS_YAPE } from "../../data/checkout";
import "./DetallePago.css";

const formatearTiempo = (ms) => {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const minutos = String(Math.floor(total / 60)).padStart(2, "0");
  const segundos = String(total % 60).padStart(2, "0");
  return `${minutos}:${segundos}`;
};

export default function PagoYape({ total, codigo, expira, onRenovar }) {
  // Reloj que avanza cada segundo; el tiempo restante se calcula con él
  const [ahora, setAhora] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const restante = expira - ahora;
  const vencido = restante <= 0;

  return (
    <div className="pago-detalle">
      <ol className="pago-detalle__pasos">
        <li>Abre tu app de <strong>Yape</strong> o <strong>Plin</strong> y elige la opción de enviar dinero.</li>
        <li>
          Envía <strong>{formatoSolesExacto(total)}</strong> al número{" "}
          <strong>{DATOS_YAPE.numero}</strong> ({DATOS_YAPE.titular}).
        </li>
        <li>En el mensaje del envío escribe tu <strong>código de operación</strong>.</li>
        <li>Vuelve aquí y pulsa <strong>Confirmar pago</strong>.</li>
      </ol>

      <div className={`yape-codigo ${vencido ? "yape-codigo--vencido" : ""}`}>
        <span className="yape-codigo__etiqueta">Tu código de operación</span>
        <strong className="yape-codigo__valor">{codigo}</strong>

        {vencido ? (
          <>
            <span>El código venció.</span>
            <button type="button" className="boton-pildora boton-pildora--claro" onClick={onRenovar}>
              Generar nuevo código
            </button>
          </>
        ) : (
          <span>Vence en <strong>{formatearTiempo(restante)}</strong></span>
        )}
      </div>
    </div>
  );
}