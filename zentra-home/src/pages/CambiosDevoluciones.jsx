import { Link } from "react-router-dom";
import {
  RefreshCw, MapPin, Package, Receipt, Store, ClipboardCheck,
  CircleCheck, CircleX, Wallet,
} from "lucide-react";
import CabeceraInfo from "../components/info/CabeceraInfo";
import "./Info.css";

const PASOS = [
  { Icono: Package, titulo: "Reúne tu producto", texto: "Guárdalo en su empaque original, con todos sus accesorios, manuales y sin señales de mal uso." },
  { Icono: Receipt, titulo: "Lleva tu comprobante", texto: "Presenta tu boleta o factura electrónica y tu código de pedido (ej. ZH-2026-0041)." },
  { Icono: Store, titulo: "Acércate a la tienda", texto: "Visita la tienda Zentra Home más cercana a tu domicilio. La atención es presencial." },
  { Icono: ClipboardCheck, titulo: "Revisión y solución", texto: "Nuestro personal revisa el producto y te ofrece un cambio, una nota de crédito o la devolución." },
];

const SI_APLICA = [
  "El producto llegó con defectos de fábrica o dañado durante el transporte.",
  "Recibiste un modelo, color o capacidad distinta a la que compraste.",
  "El producto está sellado o en perfecto estado, con empaque y accesorios completos.",
  "Lo solicitas dentro de los 7 días calendario posteriores a la entrega.",
];

const NO_APLICA = [
  "Productos usados, manipulados o con daños causados por el cliente.",
  "Productos sin empaque original, sin accesorios o sin comprobante.",
  "Fallas por instalación incorrecta o por mal uso del equipo.",
  "Solicitudes presentadas fuera del plazo indicado.",
];

const PREGUNTAS = [
  { p: "¿Puedo pedir un cambio o devolución por la página web?", r: "No. Para validar el estado del producto, los cambios y devoluciones se realizan siempre de manera presencial en nuestra tienda más cercana." },
  { p: "¿Qué hago si mi producto llegó dañado?", r: "Conserva el empaque, toma fotos del daño y acércate cuanto antes a la tienda con tu comprobante. Mientras antes lo reportes, más rápido podremos ayudarte." },
  { p: "¿Dónde encuentro mi código de pedido?", r: "Aparece en la pantalla de confirmación de tu compra. También puedes consultar tu pedido en la sección de seguimiento." },
  { p: "¿Cuánto demora la devolución del dinero?", r: "Una vez aprobada la devolución, el reembolso se realiza por el mismo medio de pago en un máximo de 10 días hábiles." },
];

export default function CambiosDevoluciones() {
  return (
    <div className="info">
      <CabeceraInfo
        Icono={RefreshCw}
        titulo="Cambios y Devoluciones"
        descripcion="Queremos que estés conforme con tu compra. Si algo no salió como esperabas, te explicamos cómo resolverlo."
      />

      <div className="info__contenido">
        <section className="info-destacado">
          <MapPin size={32} aria-hidden="true" />
          <div>
            <h2>Todo se gestiona en tienda</h2>
            <p>
              Para realizar un cambio o una devolución debes acercarte a la <strong>tienda
              Zentra Home más cercana</strong> con tu producto y tu comprobante de compra.
              De esta forma podemos revisar el equipo contigo y darte una solución en el momento.
            </p>
          </div>
        </section>

        <section className="info-tarjeta" aria-labelledby="titulo-pasos">
          <h2 id="titulo-pasos">¿Cómo hacerlo? En 4 pasos</h2>
          <ol className="pasos">
            {PASOS.map(({ Icono, titulo, texto }, i) => (
              <li key={titulo} className="paso">
                <span className="paso__numero">{i + 1}</span>
                <Icono size={22} aria-hidden="true" />
                <h3>{titulo}</h3>
                <p>{texto}</p>
              </li>
            ))}
          </ol>
        </section>

        <div className="info__dos">
          <section className="info-tarjeta" aria-labelledby="titulo-si">
            <h2 id="titulo-si">Cuándo sí aplica</h2>
            <ul className="lista-iconos lista-iconos--si">
              {SI_APLICA.map((t) => (
                <li key={t}><CircleCheck size={18} aria-hidden="true" />{t}</li>
              ))}
            </ul>
          </section>

          <section className="info-tarjeta" aria-labelledby="titulo-no">
            <h2 id="titulo-no">Cuándo no aplica</h2>
            <ul className="lista-iconos lista-iconos--no">
              {NO_APLICA.map((t) => (
                <li key={t}><CircleX size={18} aria-hidden="true" />{t}</li>
              ))}
            </ul>
          </section>
        </div>

        <section className="info-tarjeta" aria-labelledby="titulo-reembolso">
          <h2 id="titulo-reembolso">Reembolsos</h2>
          <p className="info-tarjeta__icono-texto">
            <Wallet size={20} aria-hidden="true" />
            <span>
              Si tu devolución es aprobada, te devolvemos el dinero por el mismo medio de pago
              que usaste, en un máximo de 10 días hábiles. Si prefieres, también puedes elegir
              un cambio por otro producto o una nota de crédito para tu próxima compra.
            </span>
          </p>
        </section>

        <section className="info-tarjeta" aria-labelledby="titulo-faq">
          <h2 id="titulo-faq">Preguntas frecuentes</h2>
          <div className="faq">
            {PREGUNTAS.map(({ p, r }) => (
              <details key={p}>
                <summary>{p}</summary>
                <p>{r}</p>
              </details>
            ))}
          </div>
        </section>

        <div className="info__acciones">
          <Link to="/rastreo" className="boton-pildora">Consultar mi pedido</Link>
          <Link to="/terminos-y-condiciones" className="boton-pildora boton-pildora--claro">
            Ver términos y condiciones
          </Link>
        </div>
      </div>
    </div>
  );
}