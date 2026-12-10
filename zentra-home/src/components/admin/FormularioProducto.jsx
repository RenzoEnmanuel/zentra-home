import { useRef, useState } from "react";
import { ImagePlus, X, Plus } from "lucide-react";
import CampoFormulario from "../auth/CampoFormulario";
import useFormulario from "../../hooks/useFormulario";
import useModalAbierto from "../../hooks/useModalAbierto";
import { CATEGORIAS } from "../../data/categorias";

// Imagen: solo estos formatos y hasta 2 MB
const TIPOS_IMAGEN = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 2 * 1024 * 1024;
const MAX_DESCRIPCION = 1000;
const MAX_ESPECIFICACIONES = 12;

// ---------- Reglas de validación (devuelven "" si está bien) ----------
const validarNombre = (v) =>
  v.trim().length >= 5 ? "" : "Escribe el nombre del producto (mínimo 5 caracteres).";

const validarCategoria = (v) => (v ? "" : "Elige una categoría.");

const validarPrecio = (v) => {
  if (!v.trim()) return "Ingresa el precio regular.";
  if (!(Number(v) > 0)) return "El precio debe ser mayor que 0.";
  return "";
};

// La oferta es opcional: vacío es válido
const validarOferta = (v) => {
  if (!v.trim()) return "";
  return Number(v) > 0 ? "" : "El precio de oferta debe ser mayor que 0.";
};

const validarStock = (v) => {
  if (!v.trim()) return "Ingresa el stock.";
  if (!/^\d+$/.test(v.trim())) return "El stock debe ser un número entero (0 o más).";
  return "";
};

const validarDescripcion = (v) =>
  v.trim().length >= 10 ? "" : "Escribe una descripción del producto (mínimo 10 caracteres).";

export default function FormularioProducto({ producto, skusUsados, onCerrar, onGuardar }) {
  // `producto` es null cuando se crea uno nuevo
  const inicial = {
    codigo_sku: producto?.codigo_sku ?? "",
    nombre: producto?.nombre ?? "",
    marca: producto?.marca ?? "",
    descripcion: producto?.descripcion ?? "",    
    categoria: producto?.categoria ?? "",
    precio_regular: producto ? String(producto.precio_regular) : "",
    precio_oferta: producto?.precio_oferta ? String(producto.precio_oferta) : "",
    stock: producto ? String(producto.stock) : "",
  };

  const reglas = {
    codigo_sku: (v) => {
      const sku = v.trim();
      if (!sku) return "Ingresa el código SKU.";
      if (!/^[A-Za-z0-9-]{3,20}$/.test(sku)) return "Usa de 3 a 20 letras, números o guiones (ej. ZH-016).";
      if (skusUsados.includes(sku.toLowerCase())) return "Ya existe un producto con este SKU.";
      return "";
    },
    nombre: validarNombre,
    descripcion: validarDescripcion,    
    categoria: validarCategoria,
    precio_regular: validarPrecio,
    precio_oferta: validarOferta,
    stock: validarStock,
  };

  const { propsDe, enviar, enviando, errorGeneral, formRef } = useFormulario(inicial, reglas);
  useModalAbierto(true, onCerrar); // cierra con Escape y bloquea el scroll de fondo

  // ---------- Imagen: se elige un archivo del equipo (no se escribe una URL) ----------
  const inputArchivoRef = useRef(null);
  const [imagen, setImagen] = useState(producto?.imagenes?.[0] ?? producto?.imagen_url ?? "");
  const [nombreArchivo, setNombreArchivo] = useState("");
  const [errorImagen, setErrorImagen] = useState("");

  const elegirArchivo = (e) => {
    const archivo = e.target.files?.[0];
    e.target.value = ""; // permite volver a elegir el mismo archivo
    if (!archivo) return;

    if (!TIPOS_IMAGEN.includes(archivo.type)) {
      setErrorImagen("Elige una imagen JPG, PNG o WebP.");
      return;
    }
    if (archivo.size > MAX_BYTES) {
      setErrorImagen("La imagen pesa más de 2 MB. Elige una más liviana.");
      return;
    }

    // Convierte el archivo a texto (data URL) para mostrarlo y guardarlo con el producto
    const lector = new FileReader();
    lector.onload = () => {
      setImagen(lector.result);
      setNombreArchivo(archivo.name);
      setErrorImagen("");
    };
    lector.onerror = () => setErrorImagen("No se pudo leer la imagen. Inténtalo de nuevo.");
    lector.readAsDataURL(archivo);
  };

  const quitarImagen = () => {
    setImagen("");
    setNombreArchivo("");
  };

  // ---------- Especificaciones: lista de pares "nombre: valor" (ej. Capacidad: 1.5 L) ----------
  const [specs, setSpecs] = useState(() =>
    (producto?.caracteristicas ?? []).map((c) => ({ etiqueta: c.etiqueta, valor: c.valor }))
  );
  const [errorSpecs, setErrorSpecs] = useState("");

  const agregarSpec = () => {
    if (specs.length >= MAX_ESPECIFICACIONES) return;
    setSpecs((s) => [...s, { etiqueta: "", valor: "" }]);
  };
  const cambiarSpec = (i, campo, texto) => {
    setSpecs((s) => s.map((fila, j) => (j === i ? { ...fila, [campo]: texto } : fila)));
    setErrorSpecs("");
  };
  const quitarSpec = (i) => {
    setSpecs((s) => s.filter((_, j) => j !== i));
    setErrorSpecs("");
  };

  // Validación que necesita dos campos a la vez: la oferta debe ser menor al precio regular
  const guardar = (v) => {
    if (!imagen) {
      const mensaje = "Selecciona una imagen del producto.";
      setErrorImagen(mensaje);
      const error = new Error("Revisa los datos ingresados.");
      error.campos = { imagen: mensaje }; // el hook enfoca el botón con name="imagen"
      throw error;
    }

    // Se ignoran las filas totalmente vacías; las demás deben estar completas y sin repetirse
    const filas = specs
      .map((s) => ({ etiqueta: s.etiqueta.trim(), valor: s.valor.trim() }))
      .filter((s) => s.etiqueta || s.valor);

    const errorFila = filas.some((s) => !s.etiqueta || !s.valor)
      ? "Completa el nombre y el valor de cada especificación, o quita la fila vacía."
      : new Set(filas.map((s) => s.etiqueta.toLowerCase())).size < filas.length
        ? "No repitas el nombre de una especificación."
        : "";

    if (errorFila) {
      setErrorSpecs(errorFila);
      const error = new Error("Revisa los datos ingresados.");
      error.campos = { caracteristicas: errorFila }; // el hook enfoca el botón con name="caracteristicas"
      throw error;
    }

    const regular = Number(v.precio_regular);
    const oferta = v.precio_oferta.trim() ? Number(v.precio_oferta) : null;

    if (oferta !== null && oferta >= regular) {
      const error = new Error("Revisa los datos ingresados.");
      error.campos = { precio_oferta: "La oferta debe ser menor que el precio regular." };
      throw error;
    }

    // Se devuelve para que el formulario espere la respuesta del servidor
    // y muestre sus errores (por ejemplo, un SKU repetido)
    return onGuardar({
      codigo_sku: v.codigo_sku.trim().toUpperCase(),
      nombre: v.nombre.trim(),
      marca: v.marca.trim(),
      descripcion: v.descripcion.trim(),
      caracteristicas: filas,      
      categoria: v.categoria,
      precio_regular: regular,
      precio_oferta: oferta,
      stock: Number(v.stock),
      imagen_url: imagen,
    });
  };

  // Si el producto tiene una categoría que no está en la lista, se conserva como opción
  const opciones =
    !inicial.categoria || CATEGORIAS.includes(inicial.categoria)
      ? CATEGORIAS
      : [...CATEGORIAS, inicial.categoria];

  // El <select> no usa CampoFormulario, así que separamos su error a mano
  const { error: errorCategoria, ...propsCategoria } = propsDe("categoria");
    // La descripción es un <textarea>, que CampoFormulario no maneja: se separa su error igual que el del <select>
  const { error: errorDescripcion, ...propsDescripcion } = propsDe("descripcion");

  return (
    <div className="modal-fondo" onClick={onCerrar}>
      <form
        className="modal modal--ancho"
        ref={formRef}
        onSubmit={enviar(guardar)}
        noValidate
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-producto"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="titulo-producto" className="modal__titulo">
          {producto ? "Editar producto" : "Nuevo producto"}
        </h3>

        {errorGeneral && <p className="auth-form__alerta" role="alert">{errorGeneral}</p>}

        <div className="modal__rejilla">
          <CampoFormulario etiqueta="SKU:" placeholder="ZH-016" {...propsDe("codigo_sku")} />
          <CampoFormulario etiqueta="Marca:" placeholder="Opcional" {...propsDe("marca")} />

          <div className="modal__completo">
            <CampoFormulario etiqueta="Nombre:" placeholder="Nombre del producto" {...propsDe("nombre")} />
          </div>

          <div className={`campo ${errorCategoria ? "campo--error" : ""}`}>
            <label htmlFor="campo-categoria">Categoría:</label>
            <select
              id="campo-categoria"
              aria-invalid={errorCategoria ? "true" : undefined}
              {...propsCategoria}
            >
              <option value="">Elige una categoría</option>
              {opciones.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            {errorCategoria && <p className="campo__error" role="alert">{errorCategoria}</p>}
          </div>

          <CampoFormulario
            etiqueta="Stock:"
            type="number"
            min="0"
            step="1"
            placeholder="0"
            {...propsDe("stock")}
          />
          <CampoFormulario
            etiqueta="Precio regular (S/):"
            type="number"
            min="0"
            step="0.01"
            placeholder="0.00"
            {...propsDe("precio_regular")}
          />
          <CampoFormulario
            etiqueta="Precio oferta (S/):"
            type="number"
            min="0"
            step="0.01"
            placeholder="Opcional"
            {...propsDe("precio_oferta")}
          />

          <div className={`campo modal__completo ${errorDescripcion ? "campo--error" : ""}`}>
            <label htmlFor="campo-descripcion">Descripción:</label>
            <textarea
              id="campo-descripcion"
              rows={4}
              maxLength={MAX_DESCRIPCION}
              placeholder="Describe el producto: para qué sirve, qué incluye, materiales…"
              aria-invalid={errorDescripcion ? "true" : undefined}
              {...propsDescripcion}
            />
            <small className="campo__contador">
              {propsDescripcion.value.length}/{MAX_DESCRIPCION}
            </small>
            {errorDescripcion && <p className="campo__error" role="alert">{errorDescripcion}</p>}
          </div>

          <div className={`campo modal__completo ${errorSpecs ? "campo--error" : ""}`}>
            <span className="subida__titulo">Especificaciones (opcional):</span>

            {specs.length > 0 && (
              <ul className="specs">
                {specs.map((s, i) => (
                  <li key={i} className="specs__fila">
                    <input
                      type="text"
                      aria-label={`Nombre de la especificación ${i + 1}`}
                      placeholder="Ej. Capacidad"
                      maxLength={40}
                      value={s.etiqueta}
                      onChange={(e) => cambiarSpec(i, "etiqueta", e.target.value)}
                    />
                    <input
                      type="text"
                      aria-label={`Valor de la especificación ${i + 1}`}
                      placeholder="Ej. 1.5 L"
                      maxLength={120}
                      value={s.valor}
                      onChange={(e) => cambiarSpec(i, "valor", e.target.value)}
                    />
                    <button
                      type="button"
                      className="subida__quitar"
                      onClick={() => quitarSpec(i)}
                      aria-label={`Quitar especificación ${i + 1}`}
                    >
                      <X size={16} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <button
              type="button"
              name="caracteristicas"
              className="boton-pildora boton-pildora--claro specs__agregar"
              onClick={agregarSpec}
              disabled={specs.length >= MAX_ESPECIFICACIONES}
            >
              <Plus size={16} aria-hidden="true" /> Agregar especificación
            </button>
            <small className="campo__ayuda">
              Ejemplos: Capacidad: 1.5 L · Potencia: 550 W · Color: Rojo ({specs.length}/{MAX_ESPECIFICACIONES})
            </small>
            {errorSpecs && <p className="campo__error" role="alert">{errorSpecs}</p>}
          </div>

          <div className={`campo modal__completo ${errorImagen ? "campo--error" : ""}`}>
            <span className="subida__titulo">Imagen del producto:</span>

            <div className="subida">
              {imagen ? (
                <img className="subida__vista" src={imagen} alt="Vista previa del producto" />
              ) : (
                <span className="subida__vacia" aria-hidden="true"><ImagePlus size={26} /></span>
              )}

              <div className="subida__info">
                <button
                  type="button"
                  name="imagen"
                  className="boton-pildora boton-pildora--claro"
                  onClick={() => inputArchivoRef.current?.click()}
                >
                  {imagen ? "Cambiar imagen" : "Seleccionar imagen"}
                </button>
                <small>{nombreArchivo || "JPG, PNG o WebP. Máximo 2 MB."}</small>
              </div>

              {imagen && (
                <button type="button" className="subida__quitar" onClick={quitarImagen} aria-label="Quitar imagen">
                  <X size={16} aria-hidden="true" />
                </button>
              )}

              <input
                ref={inputArchivoRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={elegirArchivo}
                hidden
              />
            </div>

            {errorImagen && <p className="campo__error" role="alert">{errorImagen}</p>}
          </div>
        </div>

        <div className="modal__acciones">
          <button type="button" className="boton-pildora boton-pildora--claro" onClick={onCerrar}>
            Cancelar
          </button>
          <button type="submit" className="boton-pildora" disabled={enviando}>
            Guardar
          </button>
        </div>
      </form>
    </div>
  );
}