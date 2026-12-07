import { Op } from 'sequelize';
import Jugador from '../models/Jugador.js';

// T-B48: valida que TODOS los jugadores de req.body.ids_jugadores sean de los equipos
// del orientador logueado (si uno no lo es, no se toca ninguno). Se usa DESPUÉS de
// verifyOrientador, que deja en req.user.equipos los equipos activos asignados.
// Reescribe req.body.ids_jugadores con la lista validada (sin espacios ni repetidos).
// Uso: router.put('/set_jugadores_activo', validarJugadoresOrientador, setJugadoresActivo)
const validarJugadoresOrientador = async (req, res, next) => {
    const { ids_jugadores } = req.body ?? {};

    if (!Array.isArray(ids_jugadores) || ids_jugadores.length === 0 ||
        !ids_jugadores.every(id => typeof id === 'string' && id.trim())) {
        return res.status(400).json({
            success: false,
            message: "'ids_jugadores' debe ser un arreglo no vacío de ids, por favor verifique."
        });
    }

    const ids = [...new Set(ids_jugadores.map(id => id.trim()))];
    const equipos = req.user.equipos.map(e => String(e.id_equipo).trim());

    try {
        const propios = await Jugador.count({
            where: { id_jugador: { [Op.in]: ids }, id_equipo: { [Op.in]: equipos } }
        });

        // 403 y no 404: no se revela cuáles existen cuando no son del orientador
        if (propios !== ids.length) {
            return res.status(403).json({
                success: false,
                message: 'Uno o más jugadores no pertenecen a los equipos del orientador.'
            });
        }

        req.body.ids_jugadores = ids;
        next();
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: 'Error al validar los jugadores.' });
    }
};

export default validarJugadoresOrientador;
