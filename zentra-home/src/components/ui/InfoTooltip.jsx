import { useEffect, useId, useRef, useState } from "react";
import { Info } from "lucide-react";
import "./InfoTooltip.css";

export default function InfoTooltip({
  etiqueta,
  titulo,
  Icono,
  puntos = [],
  nota,
  alineacion = "izq",
}) {
  const [abierto, setAbierto] = useState(false);
  const contenedor = useRef(null);
  const id = useId();

  // Cierra con Escape o al tocar fuera (útil en móvil)
  useEffect(() => {
    if (!abierto) return;
    const cerrarEsc = (e) => e.key === "Escape" && setAbierto(false);
    const cerrarFuera = (e) => {
      if (contenedor.current && !contenedor.current.contains(e.target)) setAbierto(false);
    };
    document.addEventListener("keydown", cerrarEsc);
    document.addEventListener("pointerdown", cerrarFuera);
    return () => {
      document.removeEventListener("keydown", cerrarEsc);
      document.removeEventListener("pointerdown", cerrarFuera);
    };
  }, [abierto]);

  return (
    <span
      ref={contenedor}
      className="info-tip"
      onMouseEnter={() => setAbierto(true)}
      onMouseLeave={() => setAbierto(false)}
    >
      <button
        type="button"
        className="info-tip__boton"
        aria-label={etiqueta}
        aria-expanded={abierto}
        aria-describedby={abierto ? id : undefined}
        onClick={() => setAbierto((v) => !v)}
        onFocus={() => setAbierto(true)}
        onBlur={(e) => {
          if (!contenedor.current?.contains(e.relatedTarget)) setAbierto(false);
        }}
      >
        <Info size={14} />
      </button>

      <span
        id={id}
        role="tooltip"
        className={`info-tip__tarjeta info-tip__tarjeta--${alineacion}${abierto ? " info-tip__tarjeta--visible" : ""}`}
      >
        <span className="info-tip__cabecera">
          {Icono && (
            <span className="info-tip__icono-titulo">
              <Icono size={16} />
            </span>
          )}
          <strong>{titulo}</strong>
        </span>

        <ul className="info-tip__lista">
          {puntos.map(({ Icono: IconoPunto, texto }, i) => (
            <li key={i}>
              <IconoPunto size={14} />
              <span>{texto}</span>
            </li>
          ))}
        </ul>

        {nota && <span className="info-tip__nota">{nota}</span>}
      </span>
    </span>
  );
}