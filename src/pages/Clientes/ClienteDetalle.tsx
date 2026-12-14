
import type { ClienteRespuestaDto } from '../../models/Cliente'

interface ClienteDetalleProps {
    cliente: ClienteRespuestaDto
    onCerrar: () => void
    onEditar: (cliente: ClienteRespuestaDto) => void
}

function ClienteDetalle({
    cliente,
    onCerrar,
    onEditar
}: ClienteDetalleProps) {

    // Obtener el nombre completo del cliente.
    const obtenerNombreCliente = () => {

        if (cliente.tipoCliente === 'PersonaJuridica') {
            return cliente.razonSocial || 'Sin razón social'
        }

        return `${cliente.nombres ?? ''} ${cliente.apellidos ?? ''}`.trim()
            || 'Sin nombre'
    }

    // Formatear las fechas para mostrarlas en pantalla.
    const formatearFecha = (fecha?: string | null) => {

        if (!fecha) {
            return 'No registrada'
        }

        const fechaConvertida = new Date(fecha)

        if (isNaN(fechaConvertida.getTime())) {
            return 'No disponible'
        }

        return fechaConvertida.toLocaleString('es-EC')
    }

    // Mostrar un valor o indicar que no está registrado.
    const mostrarValor = (valor?: string | null) => {
        return valor?.trim() || 'No registrado'
    }

    return (
        <>
            {/* Fondo oscuro del detalle */}
            <div className="modal-backdrop fade show"></div>

            {/* Ventana de detalle */}
            <div
                className="modal fade show"
                style={{ display: 'block' }}
                role="dialog"
                aria-modal="true"
                aria-labelledby="titulo-detalle-cliente"
                tabIndex={-1}
            >
                <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">

                    <div className="modal-content">

                        {/* Encabezado */}
                        <div className="modal-header">

                            <div>
                                <h5
                                    className="modal-title"
                                    id="titulo-detalle-cliente"
                                >
                                    Detalle del cliente
                                </h5>

                                <small className="text-muted">
                                    Información general y datos de contacto.
                                </small>
                            </div>

                            <button
                                type="button"
                                className="btn-close"
                                onClick={onCerrar}
                                aria-label="Cerrar"
                            />

                        </div>

                        {/* Contenido */}
                        <div className="modal-body">

                            {/* Información principal */}
                            <div className="d-flex justify-content-between align-items-start mb-4">

                                <div>
                                    <h4 className="mb-1">
                                        {obtenerNombreCliente()}
                                    </h4>

                                    <span className="text-muted">
                                        {cliente.identificacion}
                                    </span>
                                </div>

                                <span className={
                                    cliente.estado
                                        ? 'badge bg-success'
                                        : 'badge bg-secondary'
                                }>
                                    {cliente.estado ? 'Activo' : 'Inactivo'}
                                </span>

                            </div>

                            {/* Datos generales */}
                            <h6 className="border-bottom pb-2 mb-3">
                                Datos generales
                            </h6>

                            <div className="row mb-4">

                                <div className="col-md-6 mb-3">
                                    <small className="text-muted d-block">
                                        Tipo de cliente
                                    </small>
                                    <strong>
                                        {cliente.tipoCliente}
                                    </strong>
                                </div>

                                <div className="col-md-6 mb-3">
                                    <small className="text-muted d-block">
                                        Tipo de identificación
                                    </small>
                                    <strong>
                                        {cliente.tipoIdentificacion}
                                    </strong>
                                </div>

                                <div className="col-md-6 mb-3">
                                    <small className="text-muted d-block">
                                        Identificación
                                    </small>
                                    <strong>
                                        {mostrarValor(cliente.identificacion)}
                                    </strong>
                                </div>

                                {cliente.tipoCliente === 'PersonaNatural' && (
                                    <>
                                        <div className="col-md-6 mb-3">
                                            <small className="text-muted d-block">
                                                Nombres
                                            </small>
                                            <strong>
                                                {mostrarValor(cliente.nombres)}
                                            </strong>
                                        </div>

                                        <div className="col-md-6 mb-3">
                                            <small className="text-muted d-block">
                                                Apellidos
                                            </small>
                                            <strong>
                                                {mostrarValor(cliente.apellidos)}
                                            </strong>
                                        </div>
                                    </>
                                )}

                                {cliente.tipoCliente === 'PersonaJuridica' && (
                                    <>
                                        <div className="col-md-6 mb-3">
                                            <small className="text-muted d-block">
                                                Razón social
                                            </small>
                                            <strong>
                                                {mostrarValor(cliente.razonSocial)}
                                            </strong>
                                        </div>

                                        <div className="col-md-6 mb-3">
                                            <small className="text-muted d-block">
                                                Nombre comercial
                                            </small>
                                            <strong>
                                                {mostrarValor(cliente.nombreComercial)}
                                            </strong>
                                        </div>
                                    </>
                                )}

                            </div>

                            {/* Datos de contacto */}
                            <h6 className="border-bottom pb-2 mb-3">
                                Información de contacto
                            </h6>

                            <div className="row mb-4">

                                <div className="col-md-6 mb-3">
                                    <small className="text-muted d-block">
                                        Correo electrónico
                                    </small>
                                    <strong>
                                        {mostrarValor(cliente.email)}
                                    </strong>
                                </div>

                                <div className="col-md-6 mb-3">
                                    <small className="text-muted d-block">
                                        Teléfono
                                    </small>
                                    <strong>
                                        {mostrarValor(cliente.telefono)}
                                    </strong>
                                </div>

                                <div className="col-md-6 mb-3">
                                    <small className="text-muted d-block">
                                        Celular
                                    </small>
                                    <strong>
                                        {mostrarValor(cliente.celular)}
                                    </strong>
                                </div>

                                <div className="col-md-12 mb-3">
                                    <small className="text-muted d-block">
                                        Dirección
                                    </small>
                                    <strong>
                                        {mostrarValor(cliente.direccion)}
                                    </strong>
                                </div>

                            </div>

                            {/* Información adicional */}
                            <h6 className="border-bottom pb-2 mb-3">
                                Información adicional
                            </h6>

                            <div className="row">

                                <div className="col-md-12 mb-3">
                                    <small className="text-muted d-block">
                                        Notas
                                    </small>
                                    <p className="mb-0">
                                        {mostrarValor(cliente.notas)}
                                    </p>
                                </div>

                                <div className="col-md-6 mb-3">
                                    <small className="text-muted d-block">
                                        Fecha de creación
                                    </small>
                                    <strong>
                                        {formatearFecha(cliente.fechaCreacion)}
                                    </strong>
                                </div>

                                <div className="col-md-6 mb-3">
                                    <small className="text-muted d-block">
                                        Última actualización
                                    </small>
                                    <strong>
                                        {formatearFecha(cliente.fechaActualizacion)}
                                    </strong>
                                </div>

                            </div>

                        </div>

                        {/* Botones */}
                        <div className="modal-footer">

                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={onCerrar}
                            >
                                Cerrar
                            </button>

                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={() => onEditar(cliente)}
                            >
                                Editar cliente
                            </button>

                        </div>

                    </div>

                </div>
            </div>
        </>
    )
}

export default ClienteDetalle
