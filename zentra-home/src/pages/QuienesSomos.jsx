import { Link } from "react-router-dom";
import { Building2, Target, Eye, ShieldCheck, Tag, HeartHandshake } from "lucide-react";
import CabeceraInfo from "../components/info/CabeceraInfo";
import "./Info.css";

const VALORES = [
  { Icono: ShieldCheck, titulo: "Productos confiables", texto: "Electrodomésticos de alta calidad, seleccionados para acompañarte día a día." },
  { Icono: Tag, titulo: "Precios accesibles", texto: "Opciones para distintas necesidades y presupuestos, con información clara." },
  { Icono: HeartHandshake, titulo: "Atención cercana", texto: "Un servicio transparente y de confianza en cada etapa de tu compra." },
];

export default function QuienesSomos() {
  return (
    <div className="info">
      <CabeceraInfo
        Icono={Building2}
        titulo="¿Quiénes somos?"
        descripcion="Transformamos los hogares en espacios más cómodos, eficientes y modernos."
      />

      <div className="info__contenido">
        <section className="info-tarjeta" aria-labelledby="titulo-historia">
          <h2 id="titulo-historia">Nuestra historia</h2>
          <p>
            En <strong>ZENTRA HOME</strong>, nos dedicamos a transformar los hogares en espacios
            más cómodos, eficientes y modernos. Desde nuestra fundación en <strong>2020</strong>,
            nos hemos especializado en la comercialización y distribución de electrodomésticos de
            alta calidad, diseñados para facilitar la vida diaria de las familias.
          </p>
        </section>

        <div className="info__dos">
          <section className="info-tarjeta info-tarjeta--mision" aria-labelledby="titulo-mision">
            <span className="info-tarjeta__etiqueta"><Target size={18} aria-hidden="true" /> Misión</span>
            <h2 id="titulo-mision">Nuestra misión</h2>
            <p>
              Ofrecer soluciones prácticas y tecnológicas para el hogar, garantizando productos
              confiables, precios accesibles y un servicio de atención al cliente cercano y
              transparente en cada etapa de la compra.
            </p>
          </section>

          <section className="info-tarjeta info-tarjeta--vision" aria-labelledby="titulo-vision">
            <span className="info-tarjeta__etiqueta"><Eye size={18} aria-hidden="true" /> Visión</span>
            <h2 id="titulo-vision">Nuestra visión</h2>
            <p>
              Ser la empresa de electrodomésticos líder y más confiable de la región, reconocida
              por nuestro compromiso con la calidad, la innovación continua y la satisfacción
              absoluta de quienes confían en nosotros para equipar sus hogares.
            </p>
          </section>
        </div>

        <section aria-labelledby="titulo-valores">
          <h2 id="titulo-valores" className="info__titulo-suelto">Lo que nos distingue</h2>
          <ul className="valores">
            {VALORES.map(({ Icono, titulo, texto }) => (
              <li key={titulo} className="valor">
                <span className="valor__icono"><Icono size={22} aria-hidden="true" /></span>
                <h3>{titulo}</h3>
                <p>{texto}</p>
              </li>
            ))}
          </ul>
        </section>

        <div className="info__acciones">
          <Link to="/" className="boton-pildora">Explorar el catálogo</Link>
        </div>
      </div>
    </div>
  );
}