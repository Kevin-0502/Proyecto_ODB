import { Router } from 'express';
import validarEquipoOrientador from '../middlewares/validarEquipoOrientador.js';
import validarJugadorOrientador, { bloquearCambioEquipo } from '../middlewares/validarJugadorOrientador.js';
import validarJugadoresOrientador from '../middlewares/validarJugadoresOrientador.js';
import { getJugadoresDeMiEquipo, getOrientadoresDeMiEquipo } from '../controllers/OrientadorPanelController.js';
import {
    addJugador,
    getJugadorParaEditar,
    updateJugador,
    getFotoJugador,
    setJugadorActivo,
    setJugadoresActivo,
    getMisJugadores,
    getDetalleMiJugador,
    getFotoMiJugador,
    updateFotoMiJugador,
    setMiJugadorActivo,
    setMisJugadoresActivos
} from '../controllers/JugadorController.js';
const router = Router();

// T-B44: rutas del rol orientador.
// Se montan en src/index.js como app.use('/api/orientador', verifyOrientador, router),
// así que todas pasan por verifyOrientador y req.user.equipos viene de la BD.
// Convención: consultas con GET, acciones con POST/PUT.
// Las próximas rutas (T-B46 a T-B50) se agregan aquí.

// Equipos activos asignados al orientador (adelanta "Consultar mis equipos" de T-B50)
router.get('/mis_equipos', (req, res) => {
    return res.json({ success: true, equipos: req.user.equipos });
});

// T-B46: las rutas siguientes validan que el equipo pertenezca al orientador (403 si no)

// Jugadores de uno de sus equipos (?estado=activo|inactivo, ?tienenFoto=true|false)
router.get('/equipos/:id_equipo/jugadores', validarEquipoOrientador, getJugadoresDeMiEquipo);

// Orientadores de uno de sus equipos (ficha colectiva)
router.get('/equipos/:id_equipo/orientadores', validarEquipoOrientador, getOrientadoresDeMiEquipo);

// Agregar un jugador a uno de sus equipos (id_equipo en el body; misma lógica que el admin)
router.post('/add_jugador', validarEquipoOrientador, addJugador);

// T-B50: endpoints de un jugador, con las validaciones de T-B47 a T-B49.
// Mismos nombres, métodos y body que las rutas del admin (reutilizan sus controladores).

// T-B47: el jugador debe ser de alguno de sus equipos (403 si no). Body: { id_jugador }
router.post('/get_jugador_editar', validarJugadorOrientador, getJugadorParaEditar);
router.post('/get_foto_jugador', validarJugadorOrientador, getFotoJugador);
// Body: { id_jugador, activo: true|false }
router.put('/set_jugador_activo', validarJugadorOrientador, setJugadorActivo);

// T-B47 + T-B49: edita los datos pero no cambia el equipo ni la categoría (ni la foto)
router.put('/update_jugador', validarJugadorOrientador, bloquearCambioEquipo, updateJugador);

// T-B48: todos los jugadores deben ser de sus equipos. Body: { ids_jugadores: [...], activo: true|false }
router.put('/set_jugadores_activo', validarJugadoresOrientador, setJugadoresActivo);

// T-F50 / T-F52: rutas que usa el panel del orientador en el frontend
router.get('/mis_jugadores', getMisJugadores);
router.get('/mis_jugadores/:id_jugador', getDetalleMiJugador);
router.get('/mis_jugadores/:id_jugador/foto', getFotoMiJugador);
router.put('/mis_jugadores/:id_jugador/foto', updateFotoMiJugador);
router.put('/mis_jugadores/:id_jugador/estado', setMiJugadorActivo);
router.put('/mis_jugadores/estado', setMisJugadoresActivos);

// T-B50: cualquier ruta inexistente del orientador responde 404 (y no cae en las de admin).
// Debe quedar SIEMPRE al final: las rutas nuevas van arriba.
router.use((req, res) => {
    return res.status(404).json({ message: 'Ruta no encontrada' });
});

export default router;
