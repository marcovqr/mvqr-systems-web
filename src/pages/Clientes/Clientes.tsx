
import { useEffect, useState } from 'react'
import type { ClienteRespuestaDto } from '../../models/Cliente'
import { clientesService } from '../../services/clientesService'
import ClienteFormulario from './ClienteFormulario'
import ClienteDetalle from './ClienteDetalle'
import './Clientes.css'

function Clientes() {

    // Almacenar los clientes obtenidos desde la API.
    const [clientes, setClientes] = useState<ClienteRespuestaDto[]>([])

    // Controlar la búsqueda de clientes.
    const [busqueda, setBusqueda] = useState('')

    // Controlar la apertura del formulario.
    const [mostrarFormulario, setMostrarFormulario] = useState(false)

    // Controlar la apertura del detalle.
    const [mostrarDetalle, setMostrarDetalle] = useState(false)

    // Almacenar el cliente seleccionado.
    const [clienteSeleccionado, setClienteSeleccionado] =
        useState<ClienteRespuestaDto | null>(null)

    // Controlar el estado de carga.
    const [cargando, setCargando] = useState(true)

    // Controlar los mensajes.
    const [error, setError] = useState('')
    const [mensajeExito, setMensajeExito] = useState('')

    // Controlar el cliente cuyo estado se está modificando.
    const [clienteProcesando, setClienteProcesando] = useState<number | null>(null)

    // Consultar los clientes registrados.
    const cargarClientes = async () => {

        try {
            setCargando(true)
            setError('')

            const token = localStorage.getItem('mvqr_token')

            if (!token) {
                throw new Error('No existe una sesión activa. Inicie sesión nuevamente.')
            }

            const respuesta = await clientesService.listar(token)

            setClientes(respuesta)

        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'No fue posible consultar los clientes.'
            )
        } finally {
            setCargando(false)
        }
    }

    // Consultar los clientes al abrir el módulo.
    useEffect(() => {
        cargarClientes()
    }, [])

    // Procesar el registro o actualización exitosa.
    const manejarClienteGuardado = (operacion: 'creado' | 'actualizado') => {

        if (operacion === 'creado') {
            setMensajeExito('¡Cliente registrado correctamente!')
        } else {
            setMensajeExito('¡Cliente actualizado correctamente!')
        }

        setError('')
        cargarClientes()
    }

    // Abrir el formulario para registrar un cliente.
    const abrirNuevoCliente = () => {
        setClienteSeleccionado(null)
        setMostrarDetalle(false)
        setMensajeExito('')
        setMostrarFormulario(true)
    }

    // Abrir el formulario para editar un cliente.
    const abrirEditarCliente = (cliente: ClienteRespuestaDto) => {
        setClienteSeleccionado(cliente)
        setMostrarDetalle(false)
        setMensajeExito('')
        setMostrarFormulario(true)
    }

    // Abrir el detalle del cliente.
    const abrirDetalleCliente = (cliente: ClienteRespuestaDto) => {
        setClienteSeleccionado(cliente)
        setMostrarDetalle(true)
        setMensajeExito('')
    }

    // Cerrar el formulario.
    const cerrarFormulario = () => {
        setMostrarFormulario(false)
        setClienteSeleccionado(null)
    }

    // Cerrar el detalle.
    const cerrarDetalle = () => {
        setMostrarDetalle(false)
        setClienteSeleccionado(null)
    }

    // Activar o desactivar un cliente.
    const manejarCambioEstado = async (cliente: ClienteRespuestaDto) => {

        const nuevoEstado = !cliente.estado

        const mensajeConfirmacion = nuevoEstado
            ? `¿Está seguro de activar al cliente ${obtenerNombreCliente(cliente)}?`
            : `¿Está seguro de desactivar al cliente ${obtenerNombreCliente(cliente)}?`

        if (!window.confirm(mensajeConfirmacion)) {
            return
        }

        try {

            setClienteProcesando(cliente.id)
            setError('')
            setMensajeExito('')

            const token = localStorage.getItem('mvqr_token')

            if (!token) {
                throw new Error('No existe una sesión activa. Inicie sesión nuevamente.')
            }

            await clientesService.cambiarEstado(
                cliente.id,
                nuevoEstado,
                token
            )

            setMensajeExito(
                nuevoEstado
                    ? '¡Cliente activado correctamente!'
                    : '¡Cliente desactivado correctamente!'
            )

            // Actualizar el listado con la información del servidor.
            await cargarClientes()

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : 'No fue posible cambiar el estado del cliente.'
            )

        } finally {
            setClienteProcesando(null)
        }
    }

    // Filtrar los clientes según el texto de búsqueda.
    const clientesFiltrados = clientes.filter(cliente => {

        const identificacion = cliente.identificacion ?? ''

        const nombre = [
            cliente.nombres,
            cliente.apellidos,
            cliente.razonSocial
        ].filter(Boolean).join(' ')

        const textoBusqueda = busqueda.toLowerCase()

        return (
            identificacion.toLowerCase().includes(textoBusqueda) ||
            nombre.toLowerCase().includes(textoBusqueda)
        )
    })

    // Obtener el nombre que se mostrará en la tabla.
    const obtenerNombreCliente = (cliente: ClienteRespuestaDto) => {

        if (cliente.tipoCliente === 'PersonaJuridica') {
            return cliente.razonSocial || 'Sin razón social'
        }

        return `${cliente.nombres ?? ''} ${cliente.apellidos ?? ''}`.trim()
            || 'Sin nombre'
    }

    return (
        <div className="clientes-page">

            {/* Encabezado del módulo */}
            <div className="clientes-heading">

                <div>
                    <h2>Listado de clientes</h2>
                    <p>Administra la información de tus clientes.</p>
                </div>

                <button
                    type="button"
                    className="btn-nuevo-cliente"
                    onClick={abrirNuevoCliente}
                >
                    + Nuevo cliente
                </button>

            </div>

            {/* Búsqueda */}
            <div className="clientes-toolbar">

                <div className="clientes-search">

                    <span>⌕</span>

                    <input
                        type="text"
                        placeholder="Buscar por identificación o nombre..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                    />

                </div>

            </div>

            {/* Mensaje de éxito */}
            {mensajeExito && (
                <div
                    className="alert alert-success alert-dismissible fade show"
                    role="alert"
                >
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
                        onClick={cargarClientes}
                    >
                        Reintentar
                    </button>
                </div>
            )}

            {/* Tabla de clientes */}
            <div className="clientes-table-container">

                <table className="clientes-table">

                    <thead>
                        <tr>
                            <th>Identificación</th>
                            <th>Cliente</th>
                            <th>Tipo</th>
                            <th>Teléfono</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>

                    <tbody>

                        {cargando ? (

                            <tr>
                                <td colSpan={6} className="clientes-empty">
                                    Cargando clientes...
                                </td>
                            </tr>

                        ) : clientesFiltrados.length === 0 ? (

                            <tr>
                                <td colSpan={6} className="clientes-empty">

                                    <div className="clientes-empty-icon">
                                        ♙
                                    </div>

                                    <strong>
                                        {busqueda
                                            ? 'No se encontraron clientes'
                                            : 'No hay clientes registrados'}
                                    </strong>

                                    <span>
                                        {busqueda
                                            ? 'Intenta con otro criterio de búsqueda.'
                                            : 'Cuando registres clientes, aparecerán en este listado.'}
                                    </span>

                                </td>
                            </tr>

                        ) : (

                            clientesFiltrados.map(cliente => (

                                <tr key={cliente.id}>

                                    <td>{cliente.identificacion}</td>

                                    <td>{obtenerNombreCliente(cliente)}</td>

                                    <td>{cliente.tipoCliente}</td>

                                    <td>{cliente.telefono || '—'}</td>

                                    <td>
                                        <span className={
                                            cliente.estado
                                                ? 'badge bg-success'
                                                : 'badge bg-secondary'
                                        }>
                                            {cliente.estado ? 'Activo' : 'Inactivo'}
                                        </span>
                                    </td>

                                    <td>
                                        <div className="d-flex gap-2">

                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-secondary"
                                                onClick={() => abrirDetalleCliente(cliente)}
                                            >
                                                Ver
                                            </button>

                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-primary"
                                                onClick={() => abrirEditarCliente(cliente)}
                                            >
                                                Editar
                                            </button>

                                            <button
                                                type="button"
                                                className={`btn btn-sm ${cliente.estado
                                                    ? 'btn-outline-danger'
                                                    : 'btn-outline-success'
                                                    }`}
                                                disabled={clienteProcesando === cliente.id}
                                                onClick={() => manejarCambioEstado(cliente)}
                                            >
                                                {clienteProcesando === cliente.id
                                                    ? 'Procesando...'
                                                    : cliente.estado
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

            {/* Detalle del cliente */}
            {mostrarDetalle && clienteSeleccionado && (
                <ClienteDetalle
                    cliente={clienteSeleccionado}
                    onCerrar={cerrarDetalle}
                    onEditar={abrirEditarCliente}
                />
            )}

            {/* Formulario de registro o edición */}
            {mostrarFormulario && (
                <ClienteFormulario
                    key={clienteSeleccionado?.id ?? 'nuevo'}
                    cliente={clienteSeleccionado}
                    onCerrar={cerrarFormulario}
                    onGuardado={manejarClienteGuardado}
                />
            )}

        </div>
    )
}

export default Clientes
