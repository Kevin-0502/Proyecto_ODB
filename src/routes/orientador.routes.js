import { Router } from 'express';
import validarJugadoresOrientador from '../middlewares/validarJugadoresOrientador.js';
import { setJugadoresActivo } from '../controllers/JugadorController.js';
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

// T-B48: activar/desactivar varios jugadores de sus equipos (mismo nombre y método que la ruta del admin)
router.put('/set_jugadores_activo', validarJugadoresOrientador, setJugadoresActivo);

export default router;
