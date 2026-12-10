import CampoFormulario from "../auth/CampoFormulario";
import {
  detectarMarca,
  formatearNumeroTarjeta,
  formatearVencimiento,
  formatearCvv,
} from "../../utils/tarjeta";
import "./DetallePago.css";

// Recibe los 4 campos ya conectados al formulario (resultado de propsDe) y les da formato al escribir
export default function PagoTarjeta({ numero, titular, vence, cvv }) {
  const marca = detectarMarca(numero.value);

  // propsDe.onChange solo lee e.target.value: le pasamos el valor ya formateado
  const conFormato = (campo, formatear) => (e) =>
    campo.onChange({ target: { value: formatear(e.target.value) } });

  return (
    <div className="pago-detalle">
      <CampoFormulario
        etiqueta={
          <>
            Número de tarjeta
            {marca && <span className="pago-detalle__marca">{marca}</span>}
          </>
        }
        inputMode="numeric"
        autoComplete="off"   // número de tarjeta (antes "cc-number")
        placeholder="0000 0000 0000 0000"
        maxLength={19}
        {...numero}
        onChange={conFormato(numero, formatearNumeroTarjeta)}
      />

      <CampoFormulario
        etiqueta="Nombre del titular:"
        autoComplete="off"   // nombre del titular (antes "cc-name")
        placeholder="Como aparece en la tarjeta"
        {...titular}
      />

      <div className="pago-detalle__fila">
        <CampoFormulario
          etiqueta="Vencimiento:"
          inputMode="numeric"
          autoComplete="off"  // fecha de vencimiento (antes "cc-exp")
          placeholder="MM/AA"
          maxLength={5}
          {...vence}
          onChange={conFormato(vence, formatearVencimiento)}
        />
        <CampoFormulario
          etiqueta="CVV:"
          type="password"
          inputMode="numeric"
          autoComplete="off"  // código de seguridad (antes "cc-csc")
          placeholder="123"
          maxLength={4}
          {...cvv}
          onChange={conFormato(cvv, formatearCvv)}
        />
      </div>
    </div>
  );
}