
import { useEffect, useState } from 'react'
import type { CategoriaProductoRespuestaDto } from '../../models/CategoriaProducto'
import { categoriasProductosService } from '../../services/categoriasProductosService'
import CategoriaFormulario from './CategoriaFormulario'
import CategoriaDetalle from './CategoriaDetalle'
import './CategoriasProductos.css'

function CategoriasProductos() {

    // Almacenar las categorías.
    const [categorias, setCategorias] = useState<CategoriaProductoRespuestaDto[]>([])

    // Controlar la búsqueda.
    const [busqueda, setBusqueda] = useState('')

    // Controlar la apertura de ventanas.
    const [mostrarFormulario, setMostrarFormulario] = useState(false)
    const [mostrarDetalle, setMostrarDetalle] = useState(false)

    // Categoría seleccionada.
    const [categoriaSeleccionada, setCategoriaSeleccionada] =
        useState<CategoriaProductoRespuestaDto | null>(null)

    // Estados de la pantalla.
    const [cargando, setCargando] = useState(true)
    const [clienteProcesando, setClienteProcesando] = useState<number | null>(null)

    // Mensajes.
    const [error, setError] = useState('')
    const [mensajeExito, setMensajeExito] = useState('')

    // Consultar las categorías.
    const cargarCategorias = async () => {

        try {

            setCargando(true)
            setError('')

            const token = localStorage.getItem('mvqr_token')

            if (!token) {
                throw new Error('No existe una sesión activa. Inicie sesión nuevamente.')
            }

            const respuesta = await categoriasProductosService.listar(token)

            setCategorias(respuesta)

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : 'No fue posible consultar las categorías.'
            )

        } finally {
            setCargando(false)
        }
    }

    // Consultar al abrir el módulo.
    useEffect(() => {
        cargarCategorias()
    }, [])

    // Procesar el registro o actualización.
    const manejarCategoriaGuardada = async (
        operacion: 'creado' | 'actualizado'
    ) => {

        setMensajeExito(
            operacion === 'creado'
                ? '¡Categoría registrada correctamente!'
                : '¡Categoría actualizada correctamente!'
        )

        setError('')

        await cargarCategorias()
    }

    // Abrir el formulario de registro.
    const abrirNuevaCategoria = () => {
        setCategoriaSeleccionada(null)
        setMostrarDetalle(false)
        setMensajeExito('')
        setMostrarFormulario(true)
    }

    // Abrir el formulario de edición.
    const abrirEditarCategoria = (categoria: CategoriaProductoRespuestaDto) => {
        setCategoriaSeleccionada(categoria)
        setMostrarDetalle(false)
        setMensajeExito('')
        setMostrarFormulario(true)
    }

    // Abrir el detalle.
    const abrirDetalleCategoria = (categoria: CategoriaProductoRespuestaDto) => {
        setCategoriaSeleccionada(categoria)
        setMostrarDetalle(true)
        setMensajeExito('')
    }

    // Cerrar el formulario.
    const cerrarFormulario = () => {
        setMostrarFormulario(false)
        setCategoriaSeleccionada(null)
    }

    // Cerrar el detalle.
    const cerrarDetalle = () => {
        setMostrarDetalle(false)
        setCategoriaSeleccionada(null)
    }

    // Obtener el nombre de la categoría.
    const obtenerNombreCategoria = (categoria: CategoriaProductoRespuestaDto) => {
        return categoria.nombre || 'Sin nombre'
    }

    // Activar o desactivar una categoría.
    const manejarCambioEstado = async (
        categoria: CategoriaProductoRespuestaDto
    ) => {

        const nuevoEstado = !categoria.estado

        const confirmacion = nuevoEstado
            ? `¿Está seguro de activar la categoría ${categoria.nombre}?`
            : `¿Está seguro de desactivar la categoría ${categoria.nombre}?`

        if (!window.confirm(confirmacion)) {
            return
        }

        try {

            setClienteProcesando(categoria.id)
            setError('')
            setMensajeExito('')

            const token = localStorage.getItem('mvqr_token')

            if (!token) {
                throw new Error('No existe una sesión activa. Inicie sesión nuevamente.')
            }

            await categoriasProductosService.cambiarEstado(
                categoria.id,
                nuevoEstado,
                token
            )

            setMensajeExito(
                nuevoEstado
                    ? '¡Categoría activada correctamente!'
                    : '¡Categoría desactivada correctamente!'
            )

            await cargarCategorias()

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : 'No fue posible cambiar el estado de la categoría.'
            )

        } finally {
            setClienteProcesando(null)
        }
    }

    // Filtrar categorías.
    const categoriasFiltradas = categorias.filter(categoria => {

        const textoBusqueda = busqueda.toLowerCase()

        return (
            (categoria.codigo ?? '').toLowerCase().includes(textoBusqueda) ||
            (categoria.nombre ?? '').toLowerCase().includes(textoBusqueda) ||
            (categoria.descripcion ?? '').toLowerCase().includes(textoBusqueda)
        )
    })

    return (
        <div className="categorias-page">

            {/* Encabezado */}
            <div className="categorias-heading">

                <div>
                    <h2>Categorías de productos</h2>
                    <p>Administra las categorías de tus productos y servicios.</p>
                </div>

                <button
                    type="button"
                    className="btn-nueva-categoria"
                    onClick={abrirNuevaCategoria}
                >
                    + Nueva categoría
                </button>

            </div>

            {/* Búsqueda */}
            <div className="categorias-toolbar">

                <div className="categorias-search">

                    <span>⌕</span>

                    <input
                        type="text"
                        placeholder="Buscar por código, nombre o descripción..."
                        value={busqueda}
                        onChange={e => setBusqueda(e.target.value)}
                    />

                </div>

            </div>

            {/* Mensaje de éxito */}
            {mensajeExito && (
                <div className="alert alert-success alert-dismissible fade show" role="alert">

                    <strong>¡Operación exitosa!</strong> {mensajeExito}

                    <button
                        type="button"
                        className="btn-close"
                        onClick={() => setMensajeExito('')}
                        aria-label="Cerrar"
                    />

                </div>
            )}

            {/* Mensaje de error */}
            {error && (
                <div className="alert alert-danger" role="alert">

                    {error}

                    <button
                        type="button"
                        className="btn btn-sm btn-outline-danger ms-3"
                        onClick={cargarCategorias}
                    >
                        Reintentar
                    </button>

                </div>
            )}

            {/* Tabla */}
            <div className="categorias-table-container">

                <table className="categorias-table">

                    <thead>
                        <tr>
                            <th>Código</th>
                            <th>Nombre</th>
                            <th>Descripción</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>

                    <tbody>

                        {cargando ? (

                            <tr>
                                <td colSpan={5} className="categorias-empty">
                                    Cargando categorías...
                                </td>
                            </tr>

                        ) : categoriasFiltradas.length === 0 ? (

                            <tr>
                                <td colSpan={5} className="categorias-empty">

                                    <div className="categorias-empty-icon">
                                        ▤
                                    </div>

                                    <strong>
                                        {busqueda
                                            ? 'No se encontraron categorías'
                                            : 'No hay categorías registradas'}
                                    </strong>

                                    <span>
                                        {busqueda
                                            ? 'Intenta con otro criterio de búsqueda.'
                                            : 'Registra tu primera categoría para comenzar.'}
                                    </span>

                                </td>
                            </tr>

                        ) : (

                            categoriasFiltradas.map(categoria => (

                                <tr key={categoria.id}>

                                    <td>{categoria.codigo}</td>

                                    <td>{obtenerNombreCategoria(categoria)}</td>

                                    <td>
                                        {categoria.descripcion || '—'}
                                    </td>

                                    <td>
                                        <span className={
                                            categoria.estado
                                                ? 'badge bg-success'
                                                : 'badge bg-secondary'
                                        }>
                                            {categoria.estado ? 'Activa' : 'Inactiva'}
                                        </span>
                                    </td>

                                    <td>
                                        <div className="d-flex gap-2">

                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-secondary"
                                                onClick={() => abrirDetalleCategoria(categoria)}
                                            >
                                                Ver
                                            </button>

                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-primary"
                                                onClick={() => abrirEditarCategoria(categoria)}
                                            >
                                                Editar
                                            </button>

                                            <button
                                                type="button"
                                                className={`btn btn-sm ${categoria.estado
                                                        ? 'btn-outline-danger'
                                                        : 'btn-outline-success'
                                                    }`}
                                                disabled={clienteProcesando === categoria.id}
                                                onClick={() => manejarCambioEstado(categoria)}
                                            >
                                                {clienteProcesando === categoria.id
                                                    ? 'Procesando...'
                                                    : categoria.estado
                                                        ? 'Desactivar'
                                                        : 'Activar'}
                                            </button>

                                        </div>
                                    </td>

                                </tr>

                            ))

                        )}

                    </tbody>

                </table>

            </div>

            {/* Detalle */}
            {mostrarDetalle && categoriaSeleccionada && (
                <CategoriaDetalle
                    categoria={categoriaSeleccionada}
                    onCerrar={cerrarDetalle}
                    onEditar={abrirEditarCategoria}
                />
            )}

            {/* Formulario */}
            {mostrarFormulario && (
                <CategoriaFormulario
                    key={categoriaSeleccionada?.id ?? 'nueva'}
                    categoria={categoriaSeleccionada}
                    onCerrar={cerrarFormulario}
                    onGuardado={manejarCategoriaGuardada}
                />
            )}

        </div>
    )
}

export default CategoriasProductos
