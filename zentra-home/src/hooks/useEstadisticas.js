import { useEffect, useState } from "react";
import { obtenerEstadisticas } from "../services/estadisticasService.js";

// Carga las cifras de la barra de inicio. "recarga" cambia cuando hay que pedirlas de nuevo.
export default function useEstadisticas(recarga = 0) {
  const [datos, setDatos] = useState(null);

  useEffect(() => {
    let cancelado = false;

    obtenerEstadisticas()
      .then((resultado) => {
        if (!cancelado) setDatos(resultado);
      })
      .catch(() => {
        // Si falla, la barra sigue visible con guiones; no hace falta molestar al cliente
      });

    return () => {
      cancelado = true;
    };
  }, [recarga]);

  return datos;
}