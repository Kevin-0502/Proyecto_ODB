import { Router } from 'express';
import validarEquipoOrientador from '../middlewares/validarEquipoOrientador.js';
import { getJugadoresDeMiEquipo, getOrientadoresDeMiEquipo } from '../controllers/OrientadorPanelController.js';
import { addJugador } from '../controllers/JugadorController.js';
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

// T-B50: 404 propio del router de orientador (debe mantenerse siempre al final).
// Sin esto, una ruta inexistente bajo /api/orientador/... cae en el router de admin
// (verifyToken -> 401) y el frontend cierra la sesión del orientador.
router.use((req, res) => {
    return res.status(404).json({ message: 'Ruta no encontrada' });
});

export default router;
