
import type { CategoriaProductoRespuestaDto } from '../../models/CategoriaProducto'

interface CategoriaDetalleProps {
    categoria: CategoriaProductoRespuestaDto
    onCerrar: () => void
    onEditar: (categoria: CategoriaProductoRespuestaDto) => void
}

function CategoriaDetalle({
    categoria,
    onCerrar,
    onEditar
}: CategoriaDetalleProps) {

    // Formatear las fechas.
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

    // Mostrar valores vacíos.
    const mostrarValor = (valor?: string | null) => {
        return valor?.trim() || 'No registrado'
    }

    return (
        <>
            <div className="modal-backdrop fade show"></div>

            <div
                className="modal fade show"
                style={{ display: 'block' }}
                role="dialog"
                aria-modal="true"
            >
                <div className="modal-dialog modal-lg modal-dialog-centered">

                    <div className="modal-content">

                        <div className="modal-header">

                            <div>
                                <h5 className="modal-title">
                                    Detalle de la categoría
                                </h5>

                                <small className="text-muted">
                                    Información general de la categoría.
                                </small>
                            </div>

                            <button
                                type="button"
                                className="btn-close"
                                onClick={onCerrar}
                                aria-label="Cerrar"
                            />

                        </div>

                        <div className="modal-body">

                            <div className="d-flex justify-content-between align-items-start mb-4">

                                <div>
                                    <h4 className="mb-1">
                                        {categoria.nombre}
                                    </h4>

                                    <span className="text-muted">
                                        Código: {categoria.codigo}
                                    </span>
                                </div>

                                <span className={
                                    categoria.estado
                                        ? 'badge bg-success'
                                        : 'badge bg-secondary'
                                }>
                                    {categoria.estado ? 'Activa' : 'Inactiva'}
                                </span>

                            </div>

                            <h6 className="border-bottom pb-2 mb-3">
                                Información general
                            </h6>

                            <div className="row mb-4">

                                <div className="col-md-6 mb-3">
                                    <small className="text-muted d-block">
                                        Identificador
                                    </small>
                                    <strong>{categoria.id}</strong>
                                </div>

                                <div className="col-md-6 mb-3">
                                    <small className="text-muted d-block">
                                        Código
                                    </small>
                                    <strong>{categoria.codigo}</strong>
                                </div>

                                <div className="col-12 mb-3">
                                    <small className="text-muted d-block">
                                        Nombre
                                    </small>
                                    <strong>{categoria.nombre}</strong>
                                </div>

                                <div className="col-12 mb-3">
                                    <small className="text-muted d-block">
                                        Descripción
                                    </small>
                                    <p className="mb-0">
                                        {mostrarValor(categoria.descripcion)}
                                    </p>
                                </div>

                            </div>

                            <h6 className="border-bottom pb-2 mb-3">
                                Información adicional
                            </h6>

                            <div className="row">

                                <div className="col-12 mb-3">
                                    <small className="text-muted d-block">
                                        Notas
                                    </small>
                                    <p className="mb-0">
                                        {mostrarValor(categoria.notas)}
                                    </p>
                                </div>

                                <div className="col-md-6 mb-3">
                                    <small className="text-muted d-block">
                                        Fecha de creación
                                    </small>
                                    <strong>
                                        {formatearFecha(categoria.fechaCreacion)}
                                    </strong>
                                </div>

                                <div className="col-md-6 mb-3">
                                    <small className="text-muted d-block">
                                        Última actualización
                                    </small>
                                    <strong>
                                        {formatearFecha(categoria.fechaActualizacion)}
                                    </strong>
                                </div>

                            </div>

                        </div>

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
                                onClick={() => onEditar(categoria)}
                            >
                                Editar categoría
                            </button>

                        </div>

                    </div>

                </div>
            </div>
        </>
    )
}

export default CategoriaDetalle
