import { Router } from 'express';
import validarJugadorOrientador, { bloquearCambioEquipo } from '../middlewares/validarJugadorOrientador.js';
import validarFoto from '../middlewares/validarFoto.js';
import {
    getJugadorParaEditar,
    updateJugador,
    getFotoJugador,
    updateFotoJugador,
    setJugadorActivo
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

// T-B47/T-B49/T-B51: edición de jugadores de sus equipos (mismos nombres y métodos que las rutas del admin)
router.post('/get_jugador_editar', validarJugadorOrientador, getJugadorParaEditar);
router.put('/update_jugador', validarJugadorOrientador, bloquearCambioEquipo, updateJugador);
router.post('/get_foto_jugador', validarJugadorOrientador, getFotoJugador);
router.put('/update_foto_jugador', validarJugadorOrientador, validarFoto, updateFotoJugador);
router.put('/set_jugador_activo', validarJugadorOrientador, setJugadorActivo);

export default router;
