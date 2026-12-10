import { useEffect } from "react";
import { Star } from "lucide-react";
import useCalificaciones from "../../hooks/useCalificaciones";
import "./BotonCalificar.css";

// Aparece solo si el pedido que se está viendo es del cliente con sesión, está Entregado
// y aún tiene productos sin calificar. Si no, no dibuja nada.
export default function BotonCalificar({ codigoPedido }) {
  const { pendientes, abrirModal, recargar } = useCalificaciones();

  // Al entrar al rastreo se actualiza la lista (el pedido pudo marcarse Entregado hace poco)
  useEffect(() => {
    recargar();
  }, [recargar]);

  const delPedido = pendientes.filter((p) => p.codigo_rastreo === codigoPedido);
  if (delPedido.length === 0) return null;

  return (
    <div className="boton-calificar">
      <button className="boton-pildora" onClick={() => abrirModal(codigoPedido)}>
        <Star size={14} />
        {delPedido.length === 1 ? "Calificar mi producto" : `Calificar mis ${delPedido.length} productos`}
      </button>
    </div>
  );
}