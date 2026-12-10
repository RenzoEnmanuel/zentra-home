import { useContext } from "react";
import { CalificacionesContext } from "../context/CalificacionesContext";

export default function useCalificaciones() {
  const contexto = useContext(CalificacionesContext);
  if (!contexto) {
    throw new Error("useCalificaciones debe usarse dentro de <CalificacionesProvider>");
  }
  return contexto;
}