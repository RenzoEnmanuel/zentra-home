// Banda verde con ícono, título y descripción. La usan las 3 páginas informativas.
export default function CabeceraInfo({ Icono, titulo, descripcion }) {
  return (
    <header className="info-cabecera">
      <span className="info-cabecera__icono">
        <Icono size={26} aria-hidden="true" />
      </span>
      <h1>{titulo}</h1>
      <p>{descripcion}</p>
    </header>
  );
}