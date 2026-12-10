import Equipo from "../models/Equipo.js"

const validations = () => {

    const validate_DUI = (dui_jugador) => {

        const duiRegex = /^\d{8}-\d{1}$/;

        const validate_dui = duiRegex.test(dui_jugador)

        return validate_dui
    }

    return { validate_DUI }
}

// Unicidad del nombre acotada a la categoría: el mismo nombre puede repetirse
// entre categorías distintas, pero no dentro de la misma.
export const isNombreEquipoUnico = async (nombre, id_categoria, excludeId = null) => {
    const equipo = await Equipo.findOne({ where: { nombre, id_categoria } })
    if (!equipo) return true
    if (excludeId && equipo.id_equipo === excludeId) return true
    return false
}

// Extrae el año de una fecha sin pasar por new Date(), que interpreta strings
// "YYYY-MM-DD" como UTC y puede correr la fecha un día en husos horarios
// negativos (ej. El Salvador, UTC-6), afectando el año en fechas de
// fin/inicio de año (ej. "2020-01-01" podía leerse como 2019).
const obtenerAnio = (fecha) => {
    if (typeof fecha === "string") {
        const match = fecha.match(/^(\d{4})-\d{2}-\d{2}/)
        if (match) return parseInt(match[1], 10)
    }
    // Fallback para objetos Date u otros formatos que ya lleguen parseados
    return new Date(fecha).getFullYear()
}

// T-B41: valida el año de nacimiento del jugador contra el rango de años
// permitido por la categoría, en vez de la edad exacta calculada con mes/día.
// Usa la misma fórmula que ya se muestra en el frontend (CategoriasPanel.js,
// columna "Años de categoria"): añoActual - edad. Límites inclusivos en ambos
// extremos (un jugador nacido justo en el año límite sí es válido).
export const validarAnioNacimiento = (fecha_nacimiento, categoria) => {
    // Si la categoría no define rango de edades, no hay nada que validar
    if (!categoria || categoria.edadmin == null || categoria.edadmax == null) {
        return { valido: true }
    }

    const anioActual = new Date().getFullYear()
    const anioNacimiento = obtenerAnio(fecha_nacimiento)

    const anioMin = anioActual - categoria.edadmax // nacidos este año o después
    const anioMax = anioActual - categoria.edadmin // nacidos este año o antes

    if (anioNacimiento < anioMin) {
        return {
            valido: false,
            mensaje: `Este jugador nació en ${anioNacimiento} y sobrepasa la edad máxima (${categoria.edadmax}) de esta categoría. Debe haber nacido entre ${anioMin} y ${anioMax}.`
        }
    }

    if (anioNacimiento > anioMax) {
        return {
            valido: false,
            mensaje: `Este jugador nació en ${anioNacimiento} y no cumple la edad mínima (${categoria.edadmin}) de esta categoría. Debe haber nacido entre ${anioMin} y ${anioMax}.`
        }
    }

    return { valido: true }
}

// T-B51: valida formato real (JPG/PNG por magic bytes) y tamaño máximo de una foto en Base64.
// 5 MB binarios equivalen a ~6.7 MB en Base64, lo cual cubre fotos de alta calidad
// tomadas con celular sin superar el límite de 10 MB de express.json.
export const MAX_FOTO_BYTES = 5 * 1024 * 1024 // 5 MB

export const validarFotoBase64 = (fotoBase64, maxBytes = MAX_FOTO_BYTES) => {
    if (typeof fotoBase64 !== "string" || !fotoBase64.trim()) {
        return { valido: false, mensaje: "La foto es requerida." }
    }

    // Limpiar prefijo data URI si el cliente lo incluye (ej. "data:image/jpeg;base64,...")
    const base64Limpio = fotoBase64
        .trim()
        .replace(/^data:[^;]+;base64,/i, "")
        .replace(/\s+/g, "")

    if (!base64Limpio || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64Limpio)) {
        return { valido: false, mensaje: "El formato de la imagen no es válido." }
    }

    const buffer = Buffer.from(base64Limpio, "base64")

    if (buffer.length === 0) {
        return { valido: false, mensaje: "La imagen está vacía." }
    }

    if (buffer.length > maxBytes) {
        const maxMB = (maxBytes / (1024 * 1024)).toFixed(0)
        return {
            valido: false,
            mensaje: `La imagen excede el tamaño máximo permitido (${maxMB} MB).`
        }
    }

    const esJpg =
        buffer.length >= 3 &&
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff

    const esPng =
        buffer.length >= 8 &&
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a

    if (!esJpg && !esPng) {
        return {
            valido: false,
            mensaje: "Formato de imagen no permitido. Solo se aceptan imágenes JPG o PNG."
        }
    }

    return { valido: true, buffer }
}

export default validations


