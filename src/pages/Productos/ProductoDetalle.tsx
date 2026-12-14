
import type { ProductoRespuestaDto } from '../../models/Producto'

interface Props {
    producto: ProductoRespuestaDto
    onCerrar: () => void
    onEditar: () => void
}

export default function ProductoDetalle({
    producto,
    onCerrar,
    onEditar
}: Props) {

    const formatoFecha = (fecha: string | null) => {
        if (!fecha) return '—'

        return new Date(fecha).toLocaleString('es-EC')
    }

    const formatoMoneda = (valor: number) => {
        return new Intl.NumberFormat('es-EC', {
            style: 'currency',
            currency: 'USD'
        }).format(valor)
    }

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h5 className="mb-1">{producto.nombre}</h5>
                    <span className="text-muted">
                        Código: {producto.codigo}
                    </span>
                </div>

                <span className={`badge ${producto.estado ? 'bg-success' : 'bg-secondary'}`}>
                    {producto.estado ? 'Activo' : 'Inactivo'}
                </span>
            </div>

            <div className="row g-3">

                <div className="col-md-6">
                    <label className="text-muted small">Categoría</label>
                    <p className="fw-semibold">
                        {producto.nombreCategoria || '—'}
                    </p>
                </div>

                <div className="col-md-6">
                    <label className="text-muted small">Unidad de medida</label>
                    <p className="fw-semibold">
                        {producto.unidadMedida || '—'}
                    </p>
                </div>

                <div className="col-md-6">
                    <label className="text-muted small">Precio de venta</label>
                    <p className="fw-semibold">
                        {formatoMoneda(producto.precioVenta)}
                    </p>
                </div>

                <div className="col-md-6">
                    <label className="text-muted small">Costo referencial</label>
                    <p className="fw-semibold">
                        {formatoMoneda(producto.costoReferencial)}
                    </p>
                </div>

                <div className="col-md-12">
                    <label className="text-muted small">Descripción</label>
                    <p>{producto.descripcion || '—'}</p>
                </div>

                <div className="col-md-12">
                    <label className="text-muted small">URL de imagen</label>
                    <p className="text-break">
                        {producto.imagenUrl || '—'}
                    </p>
                </div>

                <div className="col-md-12">
                    <label className="text-muted small">Notas</label>
                    <p>{producto.notas || '—'}</p>
                </div>

                <div className="col-md-6">
                    <label className="text-muted small">Fecha de creación</label>
                    <p>{formatoFecha(producto.fechaCreacion)}</p>
                </div>

                <div className="col-md-6">
                    <label className="text-muted small">Última actualización</label>
                    <p>{formatoFecha(producto.fechaActualizacion)}</p>
                </div>

            </div>

            <div className="d-flex justify-content-end gap-2 mt-4">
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
                    onClick={onEditar}
                >
                    Editar producto
                </button>
            </div>
        </div>
    )
}
