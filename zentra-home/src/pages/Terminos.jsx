import { Link } from "react-router-dom";
import { FileText } from "lucide-react";
import CabeceraInfo from "../components/info/CabeceraInfo";
import "./Info.css";

// Cada sección: id (para el índice), título, párrafos y, opcionalmente, una lista
const SECCIONES = [
  {
    id: "aceptacion",
    titulo: "Aceptación de los términos",
    parrafos: [
      "Al acceder y utilizar la tienda virtual de ZENTRA HOME, el usuario declara haber leído y aceptado estos Términos y Condiciones. Si no está de acuerdo con alguno de ellos, le recomendamos no utilizar el sitio.",
    ],
  },
  {
    id: "cuenta",
    titulo: "Registro y cuenta de usuario",
    parrafos: ["Para registrar pedidos es necesario crear una cuenta. El usuario se compromete a:"],
    lista: [
      "Proporcionar información veraz, completa y actualizada.",
      "Mantener la confidencialidad de su contraseña y de su sesión.",
      "Informar de inmediato cualquier uso no autorizado de su cuenta.",
    ],
  },
  {
    id: "productos",
    titulo: "Productos, precios y disponibilidad",
    parrafos: [
      "Las imágenes, descripciones, características, precios y disponibilidad de los productos se muestran con fines informativos y pueden actualizarse sin previo aviso. Las imágenes son referenciales.",
      "La disponibilidad depende del stock registrado en el sistema. Si un producto se agota antes de confirmar el pedido, ZENTRA HOME informará al cliente para que elija una alternativa.",
    ],
  },
  {
    id: "pedidos",
    titulo: "Registro de pedidos",
    parrafos: [
      "Al confirmar una compra, el sistema genera un código alfanumérico único de seguimiento (por ejemplo, ZH-2026-0041) con el que el cliente puede consultar el estado de su pedido: Registrado, En proceso, Despachado o Entregado.",
      "ZENTRA HOME podrá anular un pedido ante errores evidentes de precio, falta de stock o datos inconsistentes, comunicándolo al cliente.",
    ],
  },
  {
    id: "pagos",
    titulo: "Medios de pago",
    parrafos: [
      "Esta tienda es una plataforma demostrativa: los pagos son una simulación y no se realizan cargos reales ni se solicitan ni almacenan números de tarjetas bancarias.",
    ],
  },
  {
    id: "entrega",
    titulo: "Entrega y seguimiento",
    parrafos: [
      "Los plazos de entrega son estimados y pueden variar según la zona, la disponibilidad del producto y las condiciones logísticas. El cliente debe proporcionar una dirección y un teléfono de contacto correctos para facilitar la entrega.",
    ],
  },
  {
    id: "cambios",
    titulo: "Cambios y devoluciones",
    parrafos: [
      "Los cambios y devoluciones se realizan de forma presencial en la tienda ZENTRA HOME más cercana, presentando el producto, sus accesorios, su empaque original y el comprobante de compra, dentro de los plazos indicados en la página de Cambios y Devoluciones.",
    ],
  },
  {
    id: "garantia",
    titulo: "Garantía",
    parrafos: [
      "Los electrodomésticos cuentan con la garantía del fabricante o del proveedor, según el producto. La garantía no cubre daños por mal uso, instalación incorrecta, manipulación por terceros o desgaste normal.",
    ],
  },
  {
    id: "datos",
    titulo: "Datos personales y privacidad",
    parrafos: [
      "ZENTRA HOME recopila únicamente los datos indispensables para la atención de los pedidos (nombres, documento, correo, teléfono y dirección de entrega). Estos datos no se venden ni se comparten con terceros ajenos a la operación, y su visualización está restringida al personal autorizado.",
      "El usuario puede solicitar la actualización o eliminación de sus datos comunicándose con la tienda.",
    ],
  },
  {
    id: "propiedad",
    titulo: "Propiedad intelectual",
    parrafos: [
      "Los logotipos, textos, imágenes y el diseño de este sitio pertenecen a ZENTRA HOME o a sus respectivos titulares. Queda prohibida su reproducción o uso comercial sin autorización previa.",
    ],
  },
  {
    id: "reclamaciones",
    titulo: "Libro de reclamaciones",
    parrafos: [
      "El usuario puede registrar quejas o reclamos a través del Libro de Reclamaciones disponible en el pie de página, de acuerdo con la normativa de protección al consumidor vigente en el Perú.",
    ],
  },
  {
    id: "modificaciones",
    titulo: "Modificaciones y ley aplicable",
    parrafos: [
      "ZENTRA HOME puede actualizar estos Términos y Condiciones en cualquier momento; los cambios se publicarán en esta página. Para cualquier controversia se aplicará la legislación peruana y serán competentes los tribunales de la ciudad de Lima.",
    ],
  },
];

export default function Terminos() {
  return (
    <div className="info">
      <CabeceraInfo
        Icono={FileText}
        titulo="Términos y Condiciones"
        descripcion="Lee con atención las reglas de uso de nuestra tienda virtual. Última actualización: noviembre de 2026."
      />

      <div className="info__contenido info__contenido--terminos">
        <nav className="info-tarjeta indice" aria-label="Índice de secciones">
          <h2>Contenido</h2>
          <ol>
            {SECCIONES.map((s) => (
              <li key={s.id}><a href={`#${s.id}`}>{s.titulo}</a></li>
            ))}
          </ol>
        </nav>

        <div className="terminos">
          {SECCIONES.map((s, i) => (
            <section key={s.id} id={s.id} className="info-tarjeta" aria-labelledby={`t-${s.id}`}>
              <h2 id={`t-${s.id}`}>
                <span className="terminos__numero">{i + 1}.</span> {s.titulo}
              </h2>
              {s.parrafos.map((texto) => <p key={texto}>{texto}</p>)}
              {s.lista && (
                <ul className="terminos__lista">
                  {s.lista.map((item) => <li key={item}>{item}</li>)}
                </ul>
              )}
            </section>
          ))}

          <div className="info__acciones">
            <Link to="/cambios-y-devoluciones" className="boton-pildora boton-pildora--claro">
              Cambios y devoluciones
            </Link>
            <Link to="/" className="boton-pildora">Volver a la tienda</Link>
          </div>
        </div>
      </div>
    </div>
  );
}