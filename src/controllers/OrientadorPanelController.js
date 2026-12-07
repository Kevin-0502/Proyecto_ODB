import Jugador from '../models/Jugador.js';
import Orientador from '../models/Orientador.js';
import OrientadorEquipo from '../models/OrientadorEquipo.js';
import { Op, literal } from 'sequelize';
import { fotoWhere } from './JugadorController.js';

// T-B50: endpoints del panel del orientador.
// Todos van detrás de verifyOrientador + validarEquipoOrientador (T-B46),
// así que req.equipo ya es un equipo que pertenece al orientador.

// Jugadores de uno de sus equipos.
// Filtros opcionales: ?estado=activo|inactivo  ?tienenFoto=true|false
export const getJugadoresDeMiEquipo = async (req, res) => {
    try {
        const { estado, tienenFoto } = req.query;

        if (estado && !['activo', 'inactivo'].includes(estado)) {
            return res.status(400).json({
                success: false,
                message: 'El estado debe ser "activo" o "inactivo".'
            });
        }

        const where = { id_equipo: req.equipo.id_equipo };
        if (estado) where.activo = estado === 'activo';
        const fotoCond = fotoWhere(tienenFoto);
        if (fotoCond) where[Op.and] = [fotoCond];

        // Mismos campos que la tabla del admin (sin la foto, solo si tiene o no)
        const jugadores = await Jugador.findAll({
            where,
            attributes: [
                'id_jugador', 'nombre1', 'nombre2', 'apellido1', 'apellido2',
                'fecha_nacimiento', 'activo', 'id_equipo',
                [literal('CASE WHEN DATALENGTH(foto_actual) > 0 THEN CAST(1 AS BIT) ELSE CAST(0 AS BIT) END'), 'tiene_foto'],
            ],
            order: [['apellido1', 'ASC'], ['nombre1', 'ASC']]
        });

        // Un equipo sin jugadores no es un error: lista vacía
        return res.status(200).json({ success: true, equipo: req.equipo, jugadores });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: 'Error al obtener los jugadores del equipo' });
    }
};

// Orientadores de uno de sus equipos (para la ficha colectiva).
export const getOrientadoresDeMiEquipo = async (req, res) => {
    try {
        const asignaciones = await OrientadorEquipo.findAll({
            where: { id_equipo: req.equipo.id_equipo },
            // Lista blanca: nunca el DUI (es la contraseña del orientador) ni datos personales
            attributes: ['rol'],
            include: [{ model: Orientador, as: 'orientador', attributes: ['nombre_orientador'] }]
        });

        return res.status(200).json({ success: true, equipo: req.equipo, orientadores: asignaciones });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ success: false, message: 'Error al obtener los orientadores del equipo' });
    }
};
