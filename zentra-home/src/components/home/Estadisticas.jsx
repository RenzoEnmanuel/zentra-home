import useCalificaciones from "../../hooks/useCalificaciones";
import useEstadisticas from "../../hooks/useEstadisticas";
import "./Estadisticas.css";

export default function Estadisticas() {
  // "version" sube cada vez que un cliente publica una opinión: la barra se actualiza sola
  const { version } = useCalificaciones();
  const datos = useEstadisticas(version);

  const hogares = datos?.hogares_equipados ?? 0;
  const opiniones = datos?.total_resenas ?? 0;

  const items = [
    {
      valor: hogares > 0 ? hogares.toLocaleString("es-PE") : "—",
      texto: hogares === 1 ? "hogar equipado" : "hogares equipados",
    },
    // Promesa de servicio (no es una cifra que se pueda medir con los datos actuales)
    { valor: "24 h", texto: "para confirmar tu pedido" },
    {
      valor: opiniones > 0 ? `${datos.satisfaccion.toFixed(1)} / 5` : "—",
      texto:
        opiniones > 0
          ? `satisfacción del cliente · ${opiniones} ${opiniones === 1 ? "opinión" : "opiniones"}`
          : "satisfacción del cliente (aún sin opiniones)",
    },
  ];

  return (
    <section id="beneficios" className="estadisticas">
      {items.map((item) => (
        <div key={item.texto} className="estadisticas__item">
          <strong>{item.valor}</strong>
          <span>{item.texto}</span>
        </div>
      ))}
    </section>
  );
}