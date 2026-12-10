import { useCallback, useEffect, useState } from "react";
import { CalificacionesContext } from "./CalificacionesContext";
import useAuth from "../hooks/useAuth";
import { obtenerPendientes } from "../services/resenasService";

export default function CalificacionesProvider({ children }) {
  const { usuario } = useAuth();
  const idCliente = usuario?.id_cliente;

  // La lista se guarda junto al cliente al que pertenece, para no mostrarle
  // a alguien los pendientes de otra cuenta si cambian de sesión
  const [guardado, setGuardado] = useState({ idCliente: null, lista: [] });
  const [recarga, setRecarga] = useState(0);
  const [version, setVersion] = useState(0);
  const [modal, setModal] = useState({ abierto: false, codigoPedido: null });
  const [ocultoPara, setOcultoPara] = useState(null);

  // Cada vez que alguien inicia sesión (o se pide recargar), consulta sus pendientes
  useEffect(() => {
    if (!idCliente) return;
    let cancelado = false;

    obtenerPendientes()
      .then((lista) => {
        if (!cancelado) setGuardado({ idCliente, lista });
      })
      .catch(() => {
        if (!cancelado) setGuardado({ idCliente, lista: [] });
      });

    return () => {
      cancelado = true;
    };
  }, [idCliente, recarga]);

  const pendientes = guardado.idCliente === idCliente ? guardado.lista : [];

  const recargar = useCallback(() => setRecarga((n) => n + 1), []);
  const abrirModal = useCallback((codigoPedido = null) => setModal({ abierto: true, codigoPedido }), []);
  const cerrarModal = useCallback(() => setModal({ abierto: false, codigoPedido: null }), []);
  const ocultarAviso = useCallback(() => setOcultoPara(idCliente), [idCliente]);

  // Tras publicar: se quita de la lista y se avisa al catálogo para que recargue las estrellas
  const marcarPublicada = useCallback((idProducto) => {
    setGuardado((g) => ({ ...g, lista: g.lista.filter((p) => p.id_producto !== idProducto) }));
    setVersion((v) => v + 1);
  }, []);

  return (
    <CalificacionesContext.Provider
      value={{
        pendientes,
        avisoVisible: Boolean(idCliente) && ocultoPara !== idCliente,
        ocultarAviso,
        modal,
        abrirModal,
        cerrarModal,
        marcarPublicada,
        recargar,
        version,
      }}
    >
      {children}
    </CalificacionesContext.Provider>
  );
}