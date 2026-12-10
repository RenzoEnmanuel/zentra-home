import { PackageCheck, X } from "lucide-react";
import useCalificaciones from "../../hooks/useCalificaciones";
import "./AvisoCalificacion.css";

// Aviso discreto en una esquina: no bloquea la página como lo haría un cuadro obligatorio
export default function AvisoCalificacion() {
  const { pendientes, avisoVisible, ocultarAviso, modal, abrirModal } = useCalificaciones();

  if (!avisoVisible || pendientes.length === 0 || modal.abierto) return null;

  const pedidos = [...new Set(pendientes.map((p) => p.codigo_rastreo))];
  const titulo =
    pedidos.length === 1 ? `Tu pedido ${pedidos[0]} fue entregado` : "Tus pedidos fueron entregados";
  const detalle =
    pendientes.length === 1
      ? `Cuéntanos qué te pareció ${pendientes[0].nombre}.`
      : `Tienes ${pendientes.length} productos por calificar.`;

  return (
    <aside className="aviso-calif" role="status" aria-live="polite">
      <span className="aviso-calif__icono"><PackageCheck size={22} /></span>

      <div className="aviso-calif__texto">
        <strong>{titulo}</strong>
        <p>{detalle}</p>
        <div className="aviso-calif__acciones">
          <button className="boton-pildora" onClick={() => abrirModal()}>Calificar</button>
          <button className="aviso-calif__ahora-no" onClick={ocultarAviso}>Ahora no</button>
        </div>
      </div>

      <button className="aviso-calif__cerrar" onClick={ocultarAviso} aria-label="Cerrar aviso">
        <X size={16} />
      </button>
    </aside>
  );
}