import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import CampoFormulario from "../../components/auth/CampoFormulario";
import PagoTarjeta from "../../components/checkout/PagoTarjeta";
import PagoYape from "../../components/checkout/PagoYape";
import PagoMercadoPago from "../../components/checkout/PagoMercadoPago";
import ProcesandoPago from "../../components/checkout/ProcesandoPago";
import useAuth from "../../hooks/useAuth";
import useCarrito from "../../hooks/useCarrito";
import useCheckout from "../../hooks/useCheckout";
import useFormulario from "../../hooks/useFormulario";
import { crearPedido } from "../../services/pedidoService";
import { validarCorreo, validarObligatorio } from "../../utils/validaciones";
import {
  validarNumeroTarjeta,
  validarTitular,
  validarVencimiento,
  validarCvv,
  detectarMarca,
  ultimosDigitos,
  esTarjetaSinFondos,
} from "../../utils/tarjeta";
import {
  METODOS_PAGO,
  MODO_DEMO,
  MINUTOS_CODIGO_YAPE,
  HORAS_PLAZO_MP,
  MENSAJES_PROCESANDO,
  PASO_PROCESANDO_MS,
} from "../../data/checkout";
import "./Checkout.css";

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms));

// Código para identificar el pago por Yape/Plin (dura MINUTOS_CODIGO_YAPE minutos)
const generarCodigoYape = () => ({
  codigo: `ZH-YP-${Math.floor(100000 + Math.random() * 900000)}`,
  expira: Date.now() + MINUTOS_CODIGO_YAPE * 60 * 1000,
});

// Fecha límite para pagar con Mercado Pago
const calcularLimiteMercadoPago = () => new Date(Date.now() + HORAS_PLAZO_MP * 60 * 60 * 1000);

export default function Pago() {
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const { items, vaciar } = useCarrito();
  const {
    entregaConfirmada,
    tipoEntrega,
    direccion,
    telefono,
    costoEnvio,
    totalFinal,
    registrarPedido,
    procesando,
    setProcesando,
    pago,
    guardarPago,
  } = useCheckout();

  const metodo = pago.metodoPago;

  const [yape, setYape] = useState(generarCodigoYape);
  const [limiteMercadoPago] = useState(calcularLimiteMercadoPago);

  // Las reglas de la tarjeta solo se exigen si eligió pagar con tarjeta
  const reglas = {
    metodoPago: validarObligatorio("Elige un método de pago."),
    correo: validarCorreo,
    ...(metodo === "tarjeta" && {
      tarjeta_numero: validarNumeroTarjeta,
      tarjeta_titular: validarTitular,
      tarjeta_vence: validarVencimiento,
      tarjeta_cvv: validarCvv,
    }),
  };

  const { propsDe, enviar, errorGeneral, formRef } = useFormulario(
    {
      metodoPago: pago.metodoPago,
      correo: pago.correo || usuario?.correo || "",
      tarjeta_numero: "",
      tarjeta_titular: "",
      tarjeta_vence: "",
      tarjeta_cvv: "",
    },
    reglas
  );
  const campoMetodo = propsDe("metodoPago");
  const campoCorreo = propsDe("correo");

  // No se puede pagar sin haber completado la entrega
  if (!entregaConfirmada) return <Navigate to="/checkout/entrega" replace />;

  // Se ejecuta solo si el formulario es válido
  const pagar = async (valores) => {
    if (valores.metodoPago === "yape_plin" && Date.now() > yape.expira) {
      throw new Error("Tu código de Yape venció. Genera uno nuevo y vuelve a confirmar.");
    }

    setProcesando(true);
    try {
      // Se espera a la vez la respuesta del servidor y la animación, para que el efecto se vea completo
      const animacion = esperar(MENSAJES_PROCESANDO[valores.metodoPago].length * PASO_PROCESANDO_MS);

      if (valores.metodoPago === "tarjeta" && esTarjetaSinFondos(valores.tarjeta_numero)) {
        await animacion;
        throw new Error(
          "Pago rechazado: fondos insuficientes. Prueba con otra tarjeta o elige otro método de pago."
        );
      }           
     
      const [pedido] = await Promise.all([        
        crearPedido({
          cliente: usuario,
          items,
          tipoEntrega,
          direccion,
          telefono,
          costoEnvio,
          total: totalFinal,
          metodoPago: valores.metodoPago,
          correoBoleta: valores.correo.trim(),
        }),
        animacion,
      ]);

      // Solo se guarda lo que se puede mostrar en el comprobante (nunca el número completo ni el CVV)
      const infoPago =
        valores.metodoPago === "tarjeta"
          ? { marca: detectarMarca(valores.tarjeta_numero), ultimos4: ultimosDigitos(valores.tarjeta_numero) }
          : valores.metodoPago === "yape_plin"
            ? { codigoOperacion: yape.codigo }
            : null;

      // El servidor no devuelve las fotos: se toman del carrito (antes de vaciarlo) para el comprobante
      const imagenes = Object.fromEntries(items.map((i) => [i.id_producto, i.imagen]));
      const pedidoParaComprobante = {
        ...pedido,
        detalle: pedido.detalle.map((d) => ({ ...d, imagen: imagenes[d.id_producto] })),
      };

      registrarPedido(pedidoParaComprobante, infoPago);
      vaciar();
      return pedido;
    } finally {
      setProcesando(false);
    }
  };

  return (
    <section aria-labelledby="titulo-pago">
      <h1 id="titulo-pago" className="paso__titulo">Medios de pago</h1>

      {MODO_DEMO && (
        <p className="paso__demo">
          <strong>Entorno de demostración:</strong> no se realiza ningún cobro real ni se guardan los
          datos de tu tarjeta.
        </p>
      )}

      {errorGeneral && <p className="paso__alerta" role="alert">{errorGeneral}</p>}

      <form
        id="form-pago"
        ref={formRef}
        onSubmit={enviar(pagar, () => navigate("/checkout/finalizado", { replace: true }))}
        noValidate
      >
        <fieldset className="paso__tarjeta">
          <legend>Elige cómo quieres pagar</legend>
          {METODOS_PAGO.map((m) => (
            <label
              key={m.id}
              className={`opcion ${campoMetodo.value === m.id ? "opcion--activa" : ""}`}
            >
              <input
                type="radio"
                name="metodoPago"
                value={m.id}
                checked={campoMetodo.value === m.id}
                onChange={(e) => {
                  campoMetodo.onChange(e);
                  guardarPago({ metodoPago: e.target.value });
                }}
              />
              <span className="opcion__texto">{m.etiqueta}</span>
            </label>
          ))}
          {campoMetodo.error && <p className="paso__error" role="alert">{campoMetodo.error}</p>}
        </fieldset>

        {metodo === "tarjeta" && (
          <div className="paso__tarjeta">
            <h2 className="paso__titulo">Datos de tu tarjeta</h2>
            {MODO_DEMO && (
              <p className="pago-detalle__nota">
                Tarjeta de prueba: 4111 1111 1111 1111, con cualquier fecha futura y CVV 123.
              </p>
            )}
            <PagoTarjeta
              numero={propsDe("tarjeta_numero")}
              titular={propsDe("tarjeta_titular")}
              vence={propsDe("tarjeta_vence")}
              cvv={propsDe("tarjeta_cvv")}
            />
          </div>
        )}

        {metodo === "yape_plin" && (
          <div className="paso__tarjeta">
            <h2 className="paso__titulo">Paga con Yape o Plin</h2>
            <PagoYape
              total={totalFinal}
              codigo={yape.codigo}
              expira={yape.expira}
              onRenovar={() => setYape(generarCodigoYape())}
            />
          </div>
        )}

        {metodo === "mercado_pago" && (
          <div className="paso__tarjeta">
            <h2 className="paso__titulo">Paga con Mercado Pago</h2>
            <PagoMercadoPago total={totalFinal} limite={limiteMercadoPago} />
          </div>
        )}

        <div className="paso__tarjeta">
          <h2 className="paso__titulo">Boleta</h2>
          <CampoFormulario
            etiqueta="Correo donde enviaremos tu boleta:"
            type="email"
            autoComplete="email"
            {...campoCorreo}
            onChange={(e) => {
              campoCorreo.onChange(e);
              guardarPago({ correo: e.target.value });
            }}
          />
        </div>
      </form>

      {procesando && <ProcesandoPago metodo={metodo} />}
    </section>
  );
}