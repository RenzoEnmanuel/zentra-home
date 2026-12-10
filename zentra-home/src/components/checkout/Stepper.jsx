import { Link } from "react-router-dom";
import { PASOS } from "../../data/checkout";
import "./Stepper.css";

// Indicador "1 Entrega — 2 Pago — 3 ¡Finalizado!".
// Los pasos ya completados son enlaces para volver a corregir algo.
export default function Stepper({ paso }) {
  return (
    <nav className="stepper" aria-label="Progreso de la compra">
      <ol>
        {PASOS.map((p) => {
          const estado = p.numero < paso ? "hecho" : p.numero === paso ? "actual" : "pendiente";

          // Se puede volver a un paso anterior, pero no desde el final: el pedido ya está hecho
          const esEnlace = estado === "hecho" && paso < 3;

          const contenido = (
            <>
              <span className="stepper__circulo">{p.numero}</span>
              <span className="stepper__etiqueta">{p.etiqueta}</span>
            </>
          );

          return (
            <li
              key={p.numero}
              className={`stepper__paso stepper__paso--${estado}`}
              aria-current={estado === "actual" ? "step" : undefined}
            >
              {esEnlace ? (
                <Link
                  to={`/checkout/${p.ruta}`}
                  className="stepper__enlace"
                  aria-label={`Volver a ${p.etiqueta}`}
                >
                  {contenido}
                </Link>
              ) : (
                contenido
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}