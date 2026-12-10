// Utilidades para el formulario de tarjeta (solo validan y dan formato en pantalla).
// Los datos de la tarjeta NUNCA se envían al servidor ni se guardan.
import { TARJETA_FONDOS_INSUFICIENTES } from "../data/checkout";

const soloDigitos = (valor) => valor.replace(/\D/g, "");

export function detectarMarca(numero) {
  const n = soloDigitos(numero);
  if (/^4/.test(n)) return "Visa";
  if (/^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d\d|27[01]\d|2720)/.test(n)) return "Mastercard";
  if (/^3[47]/.test(n)) return "American Express";
  return "";
}

// 4111111111111111 -> "4111 1111 1111 1111" (American Express va 4-6-5)
export function formatearNumeroTarjeta(valor) {
  const n = soloDigitos(valor);
  const esAmex = /^3[47]/.test(n);
  const digitos = n.slice(0, esAmex ? 15 : 16);
  const grupos = esAmex ? [4, 6, 5] : [4, 4, 4, 4];

  const partes = [];
  let desde = 0;
  for (const largo of grupos) {
    if (desde >= digitos.length) break;
    partes.push(digitos.slice(desde, desde + largo));
    desde += largo;
  }
  return partes.join(" ");
}

// 1226 -> "12/26"
export function formatearVencimiento(valor) {
  const n = soloDigitos(valor).slice(0, 4);
  return n.length > 2 ? `${n.slice(0, 2)}/${n.slice(2)}` : n;
}

export const formatearCvv = (valor) => soloDigitos(valor).slice(0, 4);

export const ultimosDigitos = (numero) => soloDigitos(numero).slice(-4);

// Devuelve true si es la tarjeta de prueba que simula fondos insuficientes
export const esTarjetaSinFondos = (numero) =>
  soloDigitos(numero) === TARJETA_FONDOS_INSUFICIENTES;

// Algoritmo de Luhn: detecta números mal escritos (lo usan todas las tarjetas reales)
function pasaLuhn(numero) {
  let suma = 0;
  let duplicar = false;
  for (let i = numero.length - 1; i >= 0; i--) {
    let digito = Number(numero[i]);
    if (duplicar) {
      digito *= 2;
      if (digito > 9) digito -= 9;
    }
    suma += digito;
    duplicar = !duplicar;
  }
  return suma % 10 === 0;
}

// ---------- Reglas (devuelven "" si está bien) ----------
export const validarNumeroTarjeta = (valor) => {
  const n = soloDigitos(valor);
  if (!n) return "Ingresa el número de tu tarjeta.";

  const marca = detectarMarca(n);
  if (!marca) return "Solo aceptamos tarjetas Visa, Mastercard o American Express.";

  const largo = marca === "American Express" ? 15 : 16;
  if (n.length !== largo || !pasaLuhn(n)) {
    return "El número de la tarjeta no es válido. Revísalo e inténtalo de nuevo.";
  }
  return "";
};

export const validarTitular = (valor) => {
  const v = valor.trim();
  if (!v) return "Ingresa el nombre que aparece en la tarjeta.";
  if (v.length < 3 || !/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' .-]+$/.test(v)) {
    return "Escribe el nombre como figura en la tarjeta (solo letras).";
  }
  return "";
};

export const validarVencimiento = (valor) => {
  const m = valor.match(/^(\d{2})\/(\d{2})$/);
  if (!m) return "Usa el formato MM/AA (ej. 08/29).";

  const mes = Number(m[1]);
  const anio = 2000 + Number(m[2]);
  if (mes < 1 || mes > 12) return "El mes debe estar entre 01 y 12.";

  // La tarjeta vale hasta el último día del mes indicado: se compara con el día 1 del mes siguiente
  if (new Date(anio, mes, 1) <= new Date()) return "La tarjeta está vencida.";
  return "";
};

export const validarCvv = (valor) =>
  /^\d{3,4}$/.test(valor.trim()) ? "" : "Ingresa el código de seguridad (3 o 4 dígitos).";