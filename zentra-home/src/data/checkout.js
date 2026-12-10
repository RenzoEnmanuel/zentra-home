// Datos fijos del checkout. Si cambia el costo de despacho o un método de pago,
// se cambia SOLO aquí y toda la pantalla se actualiza.

export const COSTO_DESPACHO = 10;

// Los 3 pasos del proceso. "ruta" es el último tramo de la URL: /checkout/<ruta>
export const PASOS = [
  { numero: 1, ruta: "entrega", etiqueta: "Entrega" },
  { numero: 2, ruta: "pago", etiqueta: "Pago" },
  { numero: 3, ruta: "finalizado", etiqueta: "¡Finalizado!" },
];

export const OPCIONES_ENTREGA = [
  { id: "retiro", etiqueta: "Retiro en tienda", costo: 0 },
  { id: "despacho", etiqueta: "Despacho a dirección", costo: COSTO_DESPACHO },
];

export const METODOS_PAGO = [
  { id: "tarjeta", etiqueta: "Tarjeta de Crédito o Débito (Visa, Mastercard, Amex)" },
  { id: "yape_plin", etiqueta: "Yape o Plin" },
  { id: "mercado_pago", etiqueta: "Mercado Pago" },
];

// ---------- Pago (simulado) ----------
// Muestra el aviso "entorno de demostración" en la pantalla de pago. Ponlo en false al publicar.
export const MODO_DEMO = false;

// Tarjeta de prueba que siempre es rechazada por fondos insuficientes (solo dígitos)
export const TARJETA_FONDOS_INSUFICIENTES = "4000000000009995";

// Datos a los que el cliente enviará el Yape/Plin. Cámbialos por los reales de la tienda.
export const DATOS_YAPE = { numero: "960 466 754", titular: "Zentra Home S.A.C." };

export const MINUTOS_CODIGO_YAPE = 10; // cuánto dura el código de operación
export const HORAS_PLAZO_MP = 24;      // plazo para completar el pago en Mercado Pago

// Efecto "procesando": un mensaje por cada paso, cada PASO_PROCESANDO_MS milisegundos
export const PASO_PROCESANDO_MS = 1000;
export const MENSAJES_PROCESANDO = {
  tarjeta: [
    "Validando los datos de tu tarjeta…",
    "Contactando con tu banco…",
    "Confirmando tu pedido…",
  ],
  yape_plin: [
    "Verificando tu pago en Yape o Plin…",
    "Confirmando la operación…",
    "Registrando tu pedido…",
  ],
  mercado_pago: [
    "Conectando con Mercado Pago…",
    "Generando tu orden de pago…",
    "Registrando tu pedido…",
  ],
};