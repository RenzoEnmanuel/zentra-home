import { BadgeCheck } from "lucide-react";
import Estrellas from "../ui/Estrellas";
import { formatoFecha } from "../../utils/formato";
import "./ListaResenas.css";

export default function ListaResenas({ datos }) {
  const { promedio, total, resenas } = datos;

  if (total === 0) {
    return <p>Aún no hay opiniones para este producto.</p>;
  }

  // Cuántas reseñas tiene cada puntuación, de 5 a 1 estrellas
  const conteo = [5, 4, 3, 2, 1].map((n) => ({
    n,
    cantidad: resenas.filter((r) => r.calificacion === n).length,
  }));

  return (
    <div className="resenas">
      <div className="resenas__resumen">
        <div className="resenas__promedio">
          <strong>{promedio.toFixed(1)}</strong>
          <Estrellas valor={promedio} size={16} />
          <span>{total} {total === 1 ? "opinión" : "opiniones"}</span>
        </div>

        <ul className="resenas__barras" aria-label="Distribución de calificaciones">
          {conteo.map(({ n, cantidad }) => (
            <li key={n}>
              <span>{n} ★</span>
              <div className="resenas__barra">
                <div style={{ width: `${(cantidad / total) * 100}%` }} />
              </div>
              <span className="resenas__cantidad">{cantidad}</span>
            </li>
          ))}
        </ul>
      </div>

      <ul className="resenas__lista">
        {resenas.map((r) => (
          <li key={r.id_resena} className="resena">
            <div className="resena__avatar" aria-hidden="true">
              {r.autor.charAt(0).toUpperCase()}
            </div>

            <div className="resena__cuerpo">
              <div className="resena__cabecera">
                <strong>{r.autor}</strong>
                {r.verificada && (
                  <span className="resena__verificada">
                    <BadgeCheck size={13} /> Compra verificada
                  </span>
                )}
              </div>

              <div className="resena__meta">
                <Estrellas valor={r.calificacion} size={13} />
                <span>{formatoFecha(r.fecha)}</span>
              </div>

              {r.comentario && <p className="resena__texto">{r.comentario}</p>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}