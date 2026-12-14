
import { useState, type FormEvent } from 'react'
import type {
    CategoriaProductoCrearDto,
    CategoriaProductoActualizarDto,
    CategoriaProductoRespuestaDto
} from '../../models/CategoriaProducto'
import { categoriasProductosService } from '../../services/categoriasProductosService'

interface CategoriaFormularioProps {
    categoria: CategoriaProductoRespuestaDto | null
    onCerrar: () => void
    onGuardado: (operacion: 'creado' | 'actualizado') => void
}

function CategoriaFormulario({
    categoria,
    onCerrar,
    onGuardado
}: CategoriaFormularioProps) {

    const esEdicion = categoria !== null

    // Datos del formulario.
    const [codigo, setCodigo] = useState(categoria?.codigo ?? '')
    const [nombre, setNombre] = useState(categoria?.nombre ?? '')
    const [descripcion, setDescripcion] = useState(categoria?.descripcion ?? '')
    const [notas, setNotas] = useState(categoria?.notas ?? '')

    // Controlar el envío y los errores.
    const [cargando, setCargando] = useState(false)
    const [error, setError] = useState('')

    // Guardar la categoría.
    const manejarGuardar = async (event: FormEvent<HTMLFormElement>) => {

        event.preventDefault()

        setError('')
        setCargando(true)

        try {

            const token = localStorage.getItem('mvqr_token')

            if (!token) {
                throw new Error('No existe una sesión activa. Inicie sesión nuevamente.')
            }

            const datos: CategoriaProductoCrearDto = {
                codigo: codigo.trim(),
                nombre: nombre.trim(),
                descripcion: descripcion.trim(),
                notas: notas.trim()
            }

            if (esEdicion) {

                const datosActualizacion: CategoriaProductoActualizarDto = datos

                await categoriasProductosService.actualizar(
                    categoria.id,
                    datosActualizacion,
                    token
                )

                onGuardado('actualizado')

            } else {

                await categoriasProductosService.crear(datos, token)

                onGuardado('creado')
            }

            onCerrar()

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : 'No fue posible guardar la categoría.'
            )

        } finally {
            setCargando(false)
        }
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

                        <form onSubmit={manejarGuardar}>

                            <div className="modal-header">

                                <div>
                                    <h5 className="modal-title">
                                        {esEdicion
                                            ? 'Editar categoría'
                                            : 'Nueva categoría'}
                                    </h5>

                                    <small className="text-muted">
                                        Ingresa la información de la categoría.
                                    </small>
                                </div>

                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={onCerrar}
                                    disabled={cargando}
                                    aria-label="Cerrar"
                                />

                            </div>

                            <div className="modal-body">

                                {error && (
                                    <div className="alert alert-danger">
                                        {error}
                                    </div>
                                )}

                                <div className="row">

                                    <div className="col-md-4 mb-3">
                                        <label className="form-label">
                                            Código *
                                        </label>

                                        <input
                                            type="text"
                                            className="form-control"
                                            value={codigo}
                                            onChange={e => setCodigo(e.target.value)}
                                            maxLength={50}
                                            required
                                        />
                                    </div>

                                    <div className="col-md-8 mb-3">
                                        <label className="form-label">
                                            Nombre *
                                        </label>

                                        <input
                                            type="text"
                                            className="form-control"
                                            value={nombre}
                                            onChange={e => setNombre(e.target.value)}
                                            maxLength={150}
                                            required
                                        />
                                    </div>

                                    <div className="col-12 mb-3">
                                        <label className="form-label">
                                            Descripción
                                        </label>

                                        <textarea
                                            className="form-control"
                                            rows={3}
                                            value={descripcion}
                                            onChange={e => setDescripcion(e.target.value)}
                                            maxLength={500}
                                        />
                                    </div>

                                    <div className="col-12 mb-3">
                                        <label className="form-label">
                                            Notas
                                        </label>

                                        <textarea
                                            className="form-control"
                                            rows={3}
                                            value={notas}
                                            onChange={e => setNotas(e.target.value)}
                                            maxLength={1000}
                                        />
                                    </div>

                                </div>

                                <small className="text-muted">
                                    * Campos obligatorios.
                                </small>

                            </div>

                            <div className="modal-footer">

                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={onCerrar}
                                    disabled={cargando}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={cargando}
                                >
                                    {cargando
                                        ? 'Guardando...'
                                        : esEdicion
                                            ? 'Actualizar categoría'
                                            : 'Guardar categoría'}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>
            </div>
        </>
    )
}

export default CategoriaFormulario
