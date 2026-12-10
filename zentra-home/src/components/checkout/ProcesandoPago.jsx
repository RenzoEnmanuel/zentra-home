import { useEffect, useState } from "react";
import { MENSAJES_PROCESANDO, PASO_PROCESANDO_MS } from "../../data/checkout";
import "./ProcesandoPago.css";

// Pantalla que tapa todo mientras "se procesa" el pago. Cambia de mensaje cada PASO_PROCESANDO_MS.
export default function ProcesandoPago({ metodo }) {
  const mensajes = MENSAJES_PROCESANDO[metodo] ?? MENSAJES_PROCESANDO.tarjeta;
  const [indice, setIndice] = useState(0);

  useEffect(() => {
    const id = setInterval(
      () => setIndice((i) => Math.min(i + 1, mensajes.length - 1)),
      PASO_PROCESANDO_MS
    );
    return () => clearInterval(id);
  }, [mensajes.length]);

  return (
    <div
      className="procesando"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="procesando-titulo"
      aria-live="polite"
    >
      <div className="procesando__caja">
        <span className="procesando__giro" aria-hidden="true" />
        <h2 id="procesando-titulo" className="procesando__titulo">Procesando tu pago</h2>
        <p className="procesando__mensaje">{mensajes[indice]}</p>

        <div className="procesando__puntos" aria-hidden="true">
          {mensajes.map((_, i) => (
            <span
              key={i}
              className={i <= indice ? "procesando__punto procesando__punto--activo" : "procesando__punto"}
            />
          ))}
        </div>

        <small>No cierres ni actualices esta página.</small>
      </div>
    </div>
  );
}