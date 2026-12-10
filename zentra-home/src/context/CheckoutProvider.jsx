import { useState } from "react";
import { CheckoutContext } from "./CheckoutContext";
import useCarrito from "../hooks/useCarrito";
import { OPCIONES_ENTREGA } from "../data/checkout";

export default function CheckoutProvider({ children }) {
  const { total } = useCarrito();

  // ---------- Lo que se guarda (estado) ----------
  const [tipoEntrega, setTipoEntrega] = useState("retiro"); // "retiro" | "despacho"
  const [direccion, setDireccion] = useState("");
  const [telefono, setTelefono] = useState("");
  const [entregaConfirmada, setEntregaConfirmada] = useState(false);
  const [pedidoCreado, setPedidoCreado] = useState(null); // lo que devuelve el servicio
  const [procesando, setProcesando] = useState(false);
  // Lo elegido en el paso de pago, para no perderlo si el cliente vuelve atrás
  // (los datos de la tarjeta NO se guardan aquí: nunca deben quedar en memoria compartida)
  const [pago, setPago] = useState({ metodoPago: "", correo: "" });
    // Lo que se puede mostrar del pago en el comprobante (marca y últimos 4 dígitos, código de Yape…)
  const [infoPago, setInfoPago] = useState(null);
  const guardarPago = (parcial) => setPago((p) => ({ ...p, ...parcial }));

  // ---------- Acciones ----------
  const cambiarTipoEntrega = (tipo) => {
    setTipoEntrega(tipo);
    setEntregaConfirmada(false); // si cambia la entrega, debe volver a confirmarla
  };

    const confirmarEntrega = ({ direccion: nuevaDireccion, telefono: nuevoTelefono }) => {
    setDireccion(nuevaDireccion);
    setTelefono(nuevoTelefono);
    setEntregaConfirmada(true);
  };

  const registrarPedido = (pedido, info = null) => {
    setPedidoCreado(pedido);
    setInfoPago(info);
  };

  // ---------- Valores derivados (se calculan, no se guardan) ----------
  const costoEnvio = OPCIONES_ENTREGA.find((o) => o.id === tipoEntrega)?.costo ?? 0;
  const descuentos = 0; // el carrito aún no guarda el precio regular
  const totalFinal = total + costoEnvio - descuentos;

  return (
    <CheckoutContext.Provider
      value={{
        tipoEntrega,
        direccion,
        telefono,
        entregaConfirmada,
        pedidoCreado,
        infoPago,
        procesando,
        pago,
        guardarPago,
        cambiarTipoEntrega,
        confirmarEntrega,
        registrarPedido,
        setProcesando,
        costoEnvio,
        descuentos,
        totalFinal,
      }}
    >
      {children}
    </CheckoutContext.Provider>
  );
}