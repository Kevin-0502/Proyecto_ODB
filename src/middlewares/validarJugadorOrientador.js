import Jugador from '../models/Jugador.js';

// T-B47: valida que el jugador solicitado sea de un equipo del orientador logueado.
// Se usa DESPUÉS de verifyOrientador, que deja en req.user.equipos los equipos
// activos asignados al orientador (consultados en la BD en cada request).
// Uso: router.post('/get_jugador_editar', validarJugadorOrientador, getJugadorParaEditar)
const validarJugadorOrientador = async (req, res, next) => {
    const id_jugador = String(req.body?.id_jugador ?? '').trim();

    if (!id_jugador) {
        return res.status(400).json({
            success: false,
            message: 'El id del jugador es obligatorio, por favor verifique.'
        });
    }

    try {
        const jugador = await Jugador.findOne({
            where: { id_jugador },
            attributes: ['id_jugador', 'id_equipo']
        });

        const id_equipo = String(jugador?.id_equipo ?? '').trim();

        // 403 y no 404: no se revela si el jugador existe cuando no es del orientador
        if (!jugador || !req.user.equipos.some(e => String(e.id_equipo).trim() === id_equipo)) {
            return res.status(403).json({
                success: false,
                message: 'El jugador no pertenece a los equipos del orientador.'
            });
        }

        req.body.id_jugador = id_jugador;
        req.jugador = jugador;
        next();
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: 'Error al validar el jugador.' });
    }
};

// T-B49: el orientador edita los datos del jugador pero no lo cambia de equipo
// (la categoría sale del equipo, así que tampoco cambia). La foto no se cambia por esta vía.
// Uso: router.put('/update_jugador', validarJugadorOrientador, bloquearCambioEquipo, updateJugador)
export const bloquearCambioEquipo = (req, res, next) => {
    req.body.id_equipo = req.jugador.id_equipo;
    delete req.body.foto_actual;
    next();
};

export default validarJugadorOrientador;
