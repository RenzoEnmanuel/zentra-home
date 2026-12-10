import { useState } from "react";
import { Star } from "lucide-react";
import "./EstrellasSeleccion.css";

const TEXTOS = ["Muy malo", "Malo", "Regular", "Bueno", "Excelente"];

// Fila de 5 estrellas para ELEGIR una calificación (la de Estrellas.jsx solo las muestra)
export default function EstrellasSeleccion({ valor, onCambiar, etiquetaId }) {
  const [vista, setVista] = useState(0); // estrella sobre la que está el mouse
  const mostrado = vista || valor;

  return (
    <div
      className="estrellas-sel"
      role="radiogroup"
      aria-labelledby={etiquetaId}
      onMouseLeave={() => setVista(0)}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={valor === n}
          aria-label={`${n} ${n === 1 ? "estrella" : "estrellas"}`}
          className={
            n <= mostrado
              ? "estrellas-sel__estrella estrellas-sel__estrella--llena"
              : "estrellas-sel__estrella"
          }
          onMouseEnter={() => setVista(n)}
          onClick={() => onCambiar(n)}
        >
          <Star size={34} />
        </button>
      ))}
      <span className="estrellas-sel__texto" aria-live="polite">
        {mostrado ? TEXTOS[mostrado - 1] : "Toca una estrella"}
      </span>
    </div>
  );
}