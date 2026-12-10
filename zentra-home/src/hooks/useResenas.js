import { useEffect, useState } from "react";
import { obtenerResenas } from "../services/resenasService.js";

// Carga las reseñas de un producto, pero solo cuando "activo" es true
// (es decir, cuando el cliente abre la pestaña "Opiniones").
export default function useResenas(idProducto, activo) {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (!activo) return;
    let cancelado = false;

    obtenerResenas(idProducto)
      .then((resultado) => {
        if (cancelado) return;
        setDatos(resultado);
        setError(null);
      })
      .catch(() => {
        if (!cancelado) setError("No pudimos cargar las opiniones.");
      });

    return () => {
      cancelado = true;
    };
  }, [idProducto, activo, intento]);

  const reintentar = () => {
    setError(null);
    setIntento((n) => n + 1);
  };

  return { datos, cargando: activo && !datos && !error, error, reintentar };
}