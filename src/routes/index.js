import { Router } from 'express';
const router = Router();
//const dataController = require('../controllers/dataController');
import { getCategorias, addCategoria, updateCategoria, deleteCategoria } from '../controllers/CategoriaController.js';
import { getEquipos, addEquipo, updateEquipo, deleteEquipo } from '../controllers/EquipoController.js'
import {
    getJugadores,
    addJugador,
    updateJugador,
    deleteJugador,
    JugadorByID,
    JugadorByFullName,
    JugadorByEquipo,
    JugadorByCategoria,
    ChangeJugadorEquipo,
    updateFotoJugador,
    getFotoJugador,
    getJugadorParaEditar,
    setJugadorActivo,
    setJugadoresActivo,
    setJugadoresEquipoActivo
} from '../controllers/JugadorController.js';
import {
    getOrientadores,
    addOrientador,
    updateOrientador,
    deleteOrientador,
    asignarOrientadorEquipo,
    removeOrientadorEquipo,
    getEquiposByOrientador,
    getOrientadoresByEquipo,
    getFotoOrientador,
    updateFotoOrientador
} from '../controllers/OrientadorController.js'
import {
    getTorneos,
    addTorneo,
    updateTorneo,
    deleteTorneo,
    asignarCategoriaATorneo,
    removeCategoriaDeTorneo,
    getCategoriasAsignadasTorneo,
    updateParticipacion
 } from '../controllers/TorneoController.js';
import {
    list_infracciones,
    update_infraccion,
    list_infracciones_jugadores,
    asignar_infraccion_jugador,
    update_infraccion_jugador,
    delete_infraccion_jugador,
    list_infracciones_orientadores,
    asignar_infraccion_orientador,
    update_infraccion_orientador,
    delete_infraccion_orientador
} from '../controllers/InfraccionesController.js'
import {
    list_jornadas,
    jornada_actual,
    suspensiones_jugadores,
    suspensiones_orientadores
} from '../controllers/JornadaController.js';
import verifyToken from '../middlewares/verifyToken.js';
import limiteLoginOrientador from '../middlewares/limiteLoginOrientador.js';
import { login, loginOrientador } from '../controllers/AuthController.js';

//routes
//endpoint de autenticación (sin Api_key)
router.post('/api/login', login);
router.post('/api/login_orientador', limiteLoginOrientador, loginOrientador);

//endpoint for test
router.get('/api/test', (req, res) => {
    const data = {
        "id": "1",
        "name": "API is working"
    }
    res.json(data);
});

// T-B44.2: todo lo que está debajo es exclusivo del admin (denegar por defecto).
// verifyToken se aplica una sola vez a /api, así una ruta nueva no queda pública
// por olvidar el middleware. Las rutas públicas van ARRIBA de esta línea y las
// del orientador se montan antes en src/index.js (/api/orientador).
router.use('/api', verifyToken);

//endpoints para jugadores
router.get('/api/list_jugadores', getJugadores)
router.post('/api/add_jugador', addJugador)
router.put('/api/update_jugador', updateJugador)
router.put('/api/update_foto_jugador', updateFotoJugador)
router.post('/api/get_foto_jugador', getFotoJugador)
router.post('/api/get_jugador_editar', getJugadorParaEditar)
router.delete('/api/delete_jugador', deleteJugador)

//endpoints para activar/desactivar jugadores
router.put('/api/set_jugador_activo', setJugadorActivo)
router.put('/api/set_jugadores_activo', setJugadoresActivo)
router.put('/api/set_jugadores_equipo_activo', setJugadoresEquipoActivo)

//endpoint para cambio de equipo
router.post('/api/change_jugador_equipo', ChangeJugadorEquipo)

//enpoints para buscar jugadores
router.post('/api/search_by_id_jugador', JugadorByID)
router.post('/api/search_by_name_jugador', JugadorByFullName)
router.post('/api/search_by_equipo_jugador', JugadorByEquipo)
router.post('/api/search_by_categoria_equipo_jugador', JugadorByCategoria)

//endpoints para categorias
router.get('/api/list_categorias', getCategorias)
router.post('/api/add_categoria', addCategoria)
router.put('/api/update_categoria', updateCategoria)
router.delete('/api/delete_categoria', deleteCategoria)

//endpoints para orientadores
router.get('/api/list_orientadores', getOrientadores)
router.post('/api/add_orientador', addOrientador)
router.put('/api/update_orientador', updateOrientador)
router.delete('/api/delete_orientador', deleteOrientador)

//endpoints para obtener y actualizar la foto del orientador
router.post('/api/get_foto_orientador', getFotoOrientador)
router.post('/api/update_foto_orientador', updateFotoOrientador)

//endpoints para orientador-equipo
router.post('/api/asignar_orientador_equipo', asignarOrientadorEquipo)
router.delete('/api/remove_orientador_equipo', removeOrientadorEquipo)
router.post('/api/get_equipos_by_orientador', getEquiposByOrientador)
router.post('/api/get_orientadores_by_equipo', getOrientadoresByEquipo)

//endpoints para equipos
router.get('/api/list_equipos', getEquipos);
router.post('/api/add_equipo', addEquipo);
router.put('/api/update_equipo', updateEquipo);
router.delete('/api/delete_equipo', deleteEquipo);

//endpoints para torneos
router.get('/api/list_torneos', getTorneos);
router.post('/api/add_torneo', addTorneo);
router.put('/api/update_torneo', updateTorneo);
router.delete('/api/delete_torneo', deleteTorneo);
router.post('/api/asignar_categoria_torneo', asignarCategoriaATorneo);
router.delete('/api/remove_categoria_torneo', removeCategoriaDeTorneo);
router.post('/api/get_categorias_torneo', getCategoriasAsignadasTorneo);
router.put('/api/update_participacio_torneo', updateParticipacion);

//enpoints para infracciones
router.get('/api/list_infracciones', list_infracciones);
router.put('/api/update_infraccion', update_infraccion);
router.get('/api/list_infracciones_jugadores', list_infracciones_jugadores);
router.post('/api/asignar_infraccion', asignar_infraccion_jugador);
router.put('/api/update_asignacion_infraccion_jugador', update_infraccion_jugador);
router.delete('/api/delete_asignacion_infraccion_jugador', delete_infraccion_jugador);

//endpoints para jornadas y suspensiones (calculadas, no persistidas)
router.get('/api/list_jornadas', list_jornadas);
router.get('/api/jornada_actual', jornada_actual);
router.get('/api/suspensiones_jugadores', suspensiones_jugadores);
router.get('/api/suspensiones_orientadores', suspensiones_orientadores);

//endpoints para infracciones de orientadores
router.get('/api/list_infracciones_orientadores', list_infracciones_orientadores);
router.post('/api/asignar_infraccion_orientador', asignar_infraccion_orientador);
router.put('/api/update_asignacion_infraccion_orientador', update_infraccion_orientador);
router.delete('/api/delete_asignacion_infraccion_orientador', delete_infraccion_orientador);

export default router