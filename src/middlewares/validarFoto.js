// T-B51: valida la foto (base64) antes de guardarla: solo JPG o PNG (por sus
// primeros bytes, no por la extensión) y con un tamaño máximo de FOTO_MAX_MB (por defecto 2).
// Acepta el base64 con o sin prefijo "data:image/...;base64," y deja req.body.foto_actual limpio.
const FIRMAS = ['ffd8ff', '89504e47']; // JPG, PNG

const validarFoto = (req, res, next) => {
    const foto = String(req.body?.foto_actual ?? '')
        .replace(/^data:image\/[\w.+-]+;base64,/, '')
        .trim();

    if (!foto) {
        return res.status(400).json({ success: false, message: 'La foto es obligatoria.' });
    }

    const buffer = Buffer.from(foto, 'base64');
    const inicio = buffer.subarray(0, 4).toString('hex');

    if (!FIRMAS.some(f => inicio.startsWith(f))) {
        return res.status(400).json({ success: false, message: 'La foto debe ser JPG o PNG.' });
    }

    const maxMb = Number(process.env.FOTO_MAX_MB) || 2;
    if (buffer.length > maxMb * 1024 * 1024) {
        return res.status(400).json({
            success: false,
            message: `La foto no puede pesar más de ${maxMb} MB.`
        });
    }

    req.body.foto_actual = foto;
    next();
};

export default validarFoto;
