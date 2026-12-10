import { useEffect, useState } from "react";
import { X, CircleCheck } from "lucide-react";
import useCalificaciones from "../../hooks/useCalificaciones";
import EstrellasSeleccion from "../ui/EstrellasSeleccion";
import { publicarResena } from "../../services/resenasService";
import "./ResenaModal.css";

const MAX_COMENTARIO = 500;

// Formulario de UN producto. Se dibuja con key={id_producto}, así empieza limpio con cada producto.
function FormularioResena({ producto, restantes, onPublicada, onOmitir }) {
  const [calificacion, setCalificacion] = useState(0);
  const [comentario, setComentario] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  const enviar = async (e) => {
    e.preventDefault();
    if (calificacion === 0) {
      setError("Elige de 1 a 5 estrellas para continuar.");
      return;
    }

    setEnviando(true);
    setError("");
    try {
      await publicarResena({ idProducto: producto.id_producto, calificacion, comentario });
      onPublicada(producto.id_producto, true);
    } catch (err) {
      if (err.status === 409) {
        onPublicada(producto.id_producto, false); // ya había opinado: se quita sin agradecer
        return;
      }
      setError(err.message);
      setEnviando(false);
    }
  };

  return (
    <form className="resena-form" onSubmit={enviar} noValidate>
      <div className="resena-form__producto">
        <img src={producto.imagen_url} alt="" />
        <div>
          <span className="resena-form__codigo">Pedido {producto.codigo_rastreo}</span>
          <strong>{producto.nombre}</strong>
        </div>
      </div>

      <p className="resena-form__etiqueta" id="etiqueta-calificacion">¿Qué calificación le das?</p>
      <EstrellasSeleccion valor={calificacion} onCambiar={setCalificacion} etiquetaId="etiqueta-calificacion" />

      <label className="resena-form__etiqueta" htmlFor="comentario-resena">
        Cuéntanos tu experiencia <small>(opcional)</small>
      </label>
      <textarea
        id="comentario-resena"
        rows={4}
        maxLength={MAX_COMENTARIO}
        value={comentario}
        onChange={(e) => setComentario(e.target.value)}
        placeholder="¿Qué te gustó? ¿Lo recomendarías?"
      />
      <span className="resena-form__contador">{comentario.length}/{MAX_COMENTARIO}</span>

      {error && <p className="resena-form__error" role="alert">{error}</p>}

      <div className="resena-form__acciones">
        <button type="button" className="boton-pildora boton-pildora--claro" onClick={onOmitir} disabled={enviando}>
          {restantes > 1 ? "Omitir" : "Ahora no"}
        </button>
        <button type="submit" className="boton-pildora" disabled={enviando}>
          {enviando ? "Publicando…" : "Publicar opinión"}
        </button>
      </div>
    </form>
  );
}

// Contenido del cuadro. Solo existe mientras el cuadro está abierto,
// así "omitidos" y "publicadas" empiezan en cero cada vez que se abre.
function ContenidoModal() {
  const { pendientes, modal, cerrarModal, marcarPublicada, recargar } = useCalificaciones();
  const [omitidos, setOmitidos] = useState([]);
  const [publicadas, setPublicadas] = useState(0);

  // Esc cierra el cuadro y la página de atrás no se desplaza (igual que DetalleModal)
  useEffect(() => {
    const alPresionar = (e) => {
      if (e.key === "Escape") cerrarModal();
    };
    document.addEventListener("keydown", alPresionar);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", alPresionar);
      document.body.style.overflow = "";
    };
  }, [cerrarModal]);

  // Si se abrió desde el rastreo, solo los productos de ese pedido
  const lista = pendientes.filter(
    (p) =>
      (!modal.codigoPedido || p.codigo_rastreo === modal.codigoPedido) &&
      !omitidos.includes(p.id_producto)
  );
  const actual = lista[0];

  const alPublicar = (idProducto, cuenta) => {
    marcarPublicada(idProducto);
    if (cuenta) setPublicadas((n) => n + 1);
    else recargar();
  };

  return (
    <div className="resena-modal__fondo" onClick={cerrarModal}>
      <div
        className="resena-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-resena"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="resena-modal__cerrar" onClick={cerrarModal} aria-label="Cerrar">
          <X size={20} />
        </button>

        {actual ? (
          <>
            <h2 id="titulo-resena" className="resena-modal__titulo">Cuéntanos qué te pareció</h2>
            {lista.length > 1 && (
              <p className="resena-modal__progreso">{lista.length} productos por calificar</p>
            )}
            <FormularioResena
              key={actual.id_producto}
              producto={actual}
              restantes={lista.length}
              onPublicada={alPublicar}
              onOmitir={() => (lista.length > 1 ? setOmitidos((o) => [...o, actual.id_producto]) : cerrarModal())}
            />
          </>
        ) : (
          <div className="resena-modal__final">
            <CircleCheck size={44} />
            <h2 id="titulo-resena" className="resena-modal__titulo">
              {publicadas > 0 ? "¡Gracias por tu opinión!" : "Todo al día"}
            </h2>
            <p>
              {publicadas > 0
                ? "Tu reseña ya está publicada y ayuda a otros clientes a decidir mejor."
                : "No tienes más productos pendientes por calificar."}
            </p>
            <button className="boton-pildora" onClick={cerrarModal}>Cerrar</button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ResenaModal() {
  const { modal } = useCalificaciones();
  if (!modal.abierto) return null;
  return <ContenidoModal />;
}