// T-B46: valida que el equipo solicitado pertenezca al orientador logueado.
// Se usa DESPUÉS de verifyOrientador, que deja en req.user.equipos los equipos
// activos asignados al orientador (consultados en la BD en cada request).
// El id_equipo se toma de la URL (:id_equipo), del body o del query, en ese orden.
const validarEquipoOrientador = (req, res, next) => {
    const id_equipo = String(
        req.params.id_equipo ?? req.body?.id_equipo ?? req.query.id_equipo ?? ''
    ).trim();

    if (!id_equipo) {
        return res.status(400).json({
            success: false,
            message: 'El id del equipo es obligatorio, por favor verifique.'
        });
    }

    const equipo = req.user.equipos.find(e => String(e.id_equipo).trim() === id_equipo);

    // 403 y no 404: no se revela si el equipo existe cuando no es del orientador
    if (!equipo) {
        return res.status(403).json({
            success: false,
            message: 'El equipo solicitado no pertenece al orientador.'
        });
    }

    // Si vino en el body (ej. add_jugador), el controller usa el id ya validado
    if (req.body?.id_equipo !== undefined) req.body.id_equipo = equipo.id_equipo;

    req.equipo = equipo;
    next();
};

export default validarEquipoOrientador;
