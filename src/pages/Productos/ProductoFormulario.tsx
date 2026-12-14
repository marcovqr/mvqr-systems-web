
import { useEffect, useState, type FormEvent } from 'react'
import type {
    ProductoCrearDto,
    ProductoRespuestaDto,
    CategoriaProductoRespuestaDto
} from '../../models/Producto'

interface Props {
    producto?: ProductoRespuestaDto | null
    categorias: CategoriaProductoRespuestaDto[]
    onGuardar: (datos: ProductoCrearDto) => Promise<void>
    onCancelar: () => void
}

const formularioInicial: ProductoCrearDto = {
    categoriaProductoId: 0,
    nombre: '',
    descripcion: '',
    unidadMedida: '',
    precioVenta: 0,
    costoReferencial: 0,
    imagenUrl: '',
    notas: ''
}

export default function ProductoFormulario({
    producto,
    categorias,
    onGuardar,
    onCancelar
}: Props) {

    const [formulario, setFormulario] =
        useState<ProductoCrearDto>(formularioInicial)

    const [guardando, setGuardando] = useState(false)
    const [error, setError] = useState('')

    // Cargar los datos cuando se edita un producto.
    useEffect(() => {
        if (producto) {
            setFormulario({
                categoriaProductoId: producto.categoriaProductoId,
                nombre: producto.nombre,
                descripcion: producto.descripcion || '',
                unidadMedida: producto.unidadMedida,
                precioVenta: producto.precioVenta,
                costoReferencial: producto.costoReferencial,
                imagenUrl: producto.imagenUrl || '',
                notas: producto.notas || ''
            })
        } else {
            setFormulario({ ...formularioInicial })
        }

        setError('')
    }, [producto])

    // Actualizar campos del formulario.
    const manejarCambio = (
        campo: keyof ProductoCrearDto,
        valor: string | number
    ) => {
        setFormulario(actual => ({
            ...actual,
            [campo]: valor
        }))
    }

    // Guardar producto.
    const manejarEnvio = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setError('')

        if (formulario.categoriaProductoId <= 0) {
            setError('Seleccione una categoría.')
            return
        }

        if (!formulario.nombre.trim()) {
            setError('Ingrese el nombre del producto.')
            return
        }

        if (!formulario.unidadMedida.trim()) {
            setError('Ingrese la unidad de medida.')
            return
        }

        if (formulario.precioVenta <= 0) {
            setError('El precio de venta debe ser mayor que cero.')
            return
        }

        if (formulario.costoReferencial !== null &&
            formulario.costoReferencial < 0) {
            setError('El costo referencial no puede ser negativo.')
            return
        }

        try {
            setGuardando(true)

            await onGuardar({
                ...formulario,
                nombre: formulario.nombre.trim(),
                descripcion: formulario.descripcion.trim(),
                unidadMedida: formulario.unidadMedida.trim(),
                imagenUrl: formulario.imagenUrl.trim(),
                notas: formulario.notas?.trim() || ''
            })
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'No fue posible guardar el producto.'
            )
        } finally {
            setGuardando(false)
        }
    }

    return (
        <form onSubmit={manejarEnvio}>
            {error && (
                <div className="alert alert-danger" role="alert">
                    {error}
                </div>
            )}

            <div className="row g-3">

                <div className="col-md-6">
                    <label className="form-label">Categoría *</label>
                    <select
                        className="form-select"
                        value={formulario.categoriaProductoId}
                        onChange={e =>
                            manejarCambio(
                                'categoriaProductoId',
                                Number(e.target.value)
                            )
                        }
                        required
                    >
                        <option value={0}>Seleccione una categoría</option>
                        {categorias.map(categoria => (
                            <option key={categoria.id} value={categoria.id}>
                                {categoria.nombre}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="col-md-6">
                    <label className="form-label">Nombre *</label>
                    <input
                        type="text"
                        className="form-control"
                        maxLength={200}
                        value={formulario.nombre}
                        onChange={e =>
                            manejarCambio('nombre', e.target.value)
                        }
                        required
                    />
                </div>

                <div className="col-md-12">
                    <label className="form-label">Descripción</label>
                    <textarea
                        className="form-control"
                        rows={3}
                        maxLength={1000}
                        value={formulario.descripcion}
                        onChange={e =>
                            manejarCambio('descripcion', e.target.value)
                        }
                    />
                </div>

                <div className="col-md-6">
                    <label className="form-label">Unidad de medida *</label>
                    <input
                        type="text"
                        className="form-control"
                        maxLength={30}
                        placeholder="Ej. unidad, metro cuadrado, hora"
                        value={formulario.unidadMedida}
                        onChange={e =>
                            manejarCambio('unidadMedida', e.target.value)
                        }
                        required
                    />
                </div>

                <div className="col-md-6">
                    <label className="form-label">Precio de venta *</label>
                    <input
                        type="number"
                        className="form-control"
                        min="0.01"
                        step="0.01"
                        value={formulario.precioVenta}
                        onChange={e =>
                            manejarCambio(
                                'precioVenta',
                                Number(e.target.value)
                            )
                        }
                        required
                    />
                </div>

                <div className="col-md-6">
                    <label className="form-label">Costo referencial</label>
                    <input
                        type="number"
                        className="form-control"
                        min="0"
                        step="0.01"
                        value={formulario.costoReferencial ?? ''}
                        onChange={e =>
                            manejarCambio(
                                'costoReferencial',
                                e.target.value === ''
                                    ? 0
                                    : Number(e.target.value)
                            )
                        }
                    />
                </div>

                <div className="col-md-6">
                    <label className="form-label">URL de imagen</label>
                    <input
                        type="text"
                        className="form-control"
                        maxLength={500}
                        value={formulario.imagenUrl}
                        onChange={e =>
                            manejarCambio('imagenUrl', e.target.value)
                        }
                    />
                </div>

                <div className="col-md-12">
                    <label className="form-label">Notas</label>
                    <textarea
                        className="form-control"
                        rows={3}
                        maxLength={1000}
                        value={formulario.notas}
                        onChange={e =>
                            manejarCambio('notas', e.target.value)
                        }
                    />
                </div>

            </div>

            <div className="d-flex justify-content-end gap-2 mt-4">
                <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={onCancelar}
                    disabled={guardando}
                >
                    Cancelar
                </button>

                <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={guardando}
                >
                    {guardando
                        ? 'Guardando...'
                        : producto
                            ? 'Actualizar producto'
                            : 'Guardar producto'}
                </button>
            </div>
        </form>
    )
}
