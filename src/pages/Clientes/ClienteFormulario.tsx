
import { useState, type FormEvent } from 'react'
import type {
    ClienteCrearDto,
    ClienteActualizarDto,
    ClienteRespuestaDto
} from '../../models/Cliente'
import { clientesService } from '../../services/clientesService'

interface ClienteFormularioProps {
    cliente: ClienteRespuestaDto | null
    onCerrar: () => void
    onGuardado: (operacion: 'creado' | 'actualizado') => void
}

function ClienteFormulario({
    cliente,
    onCerrar,
    onGuardado
}: ClienteFormularioProps) {

    // Determinar si estamos registrando o editando.
    const esEdicion = cliente !== null

    // Inicializar los campos con los datos del cliente seleccionado.
    const [tipoCliente, setTipoCliente] = useState(
        cliente?.tipoCliente ?? 'PersonaNatural'
    )

    const [tipoIdentificacion, setTipoIdentificacion] = useState(
        cliente?.tipoIdentificacion ?? 'Cedula'
    )

    const [identificacion, setIdentificacion] = useState(
        cliente?.identificacion ?? ''
    )

    const [nombres, setNombres] = useState(cliente?.nombres ?? '')
    const [apellidos, setApellidos] = useState(cliente?.apellidos ?? '')
    const [razonSocial, setRazonSocial] = useState(cliente?.razonSocial ?? '')
    const [telefono, setTelefono] = useState(cliente?.telefono ?? '')
    const [celular, setCelular] = useState(cliente?.celular ?? '')
    const [email, setEmail] = useState(cliente?.email ?? '')
    const [direccion, setDireccion] = useState(cliente?.direccion ?? '')
    const [notas, setNotas] = useState(cliente?.notas ?? '')

    // Controlar el estado del formulario.
    const [guardando, setGuardando] = useState(false)
    const [error, setError] = useState('')

    // Guardar o actualizar el cliente.
    const manejarGuardar = async (event: FormEvent<HTMLFormElement>) => {

        event.preventDefault()
        setError('')

        try {
            setGuardando(true)

            // Recuperar el token JWT.
            const token = localStorage.getItem('mvqr_token')

            if (!token) {
                throw new Error('No existe una sesión activa. Inicie sesión nuevamente.')
            }

            // Preparar los datos del cliente.
            const datosCliente: ClienteCrearDto = {
                tipoCliente,
                tipoIdentificacion,
                identificacion: identificacion.trim(),
                nombres: tipoCliente === 'PersonaNatural'
                    ? nombres.trim()
                    : undefined,
                apellidos: tipoCliente === 'PersonaNatural'
                    ? apellidos.trim()
                    : undefined,
                razonSocial: tipoCliente === 'PersonaJuridica'
                    ? razonSocial.trim()
                    : undefined,
                email: email.trim() || undefined,
                telefono: telefono.trim() || undefined,
                celular: celular.trim() || undefined,
                direccion: direccion.trim() || undefined,
                notas: notas.trim() || undefined
            }

            if (esEdicion && cliente) {

                // Actualizar el cliente existente.
                const datosActualizacion: ClienteActualizarDto = datosCliente

                await clientesService.actualizar(
                    cliente.id,
                    datosActualizacion,
                    token
                )

                onGuardado('actualizado')

            } else {

                // Registrar un nuevo cliente.
                await clientesService.crear(datosCliente, token)

                onGuardado('creado')
            }

            // Cerrar el formulario.
            onCerrar()

        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'No fue posible guardar la información del cliente.'
            )
        } finally {
            setGuardando(false)
        }
    }

    return (
        <div className="cliente-modal-overlay">

            <div className="cliente-modal">

                {/* Encabezado */}
                <div className="cliente-modal-header">

                    <div>
                        <h2>
                            {esEdicion ? 'Editar cliente' : 'Nuevo cliente'}
                        </h2>

                        <p>
                            {esEdicion
                                ? 'Modifica la información del cliente.'
                                : 'Ingresa la información del cliente.'}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onCerrar}
                        className="cliente-modal-close"
                        disabled={guardando}
                    >
                        ×
                    </button>

                </div>

                {/* Formulario */}
                <form className="cliente-form" onSubmit={manejarGuardar}>

                    <div className="cliente-form-grid">

                        <div className="cliente-field">
                            <label>Tipo de cliente *</label>

                            <select
                                value={tipoCliente}
                                onChange={(e) => setTipoCliente(e.target.value)}
                                required
                            >
                                <option value="PersonaNatural">Persona natural</option>
                                <option value="PersonaJuridica">Persona jurídica</option>
                            </select>
                        </div>

                        <div className="cliente-field">
                            <label>Tipo de identificación *</label>

                            <select
                                value={tipoIdentificacion}
                                onChange={(e) => setTipoIdentificacion(e.target.value)}
                                required
                            >
                                <option value="Cedula">Cédula</option>
                                <option value="Ruc">RUC</option>
                                <option value="Pasaporte">Pasaporte</option>
                            </select>
                        </div>

                        <div className="cliente-field">
                            <label>Identificación *</label>

                            <input
                                type="text"
                                value={identificacion}
                                onChange={(e) => setIdentificacion(e.target.value)}
                                required
                                maxLength={20}
                            />
                        </div>

                        {tipoCliente === 'PersonaNatural' ? (
                            <>
                                <div className="cliente-field">
                                    <label>Nombres *</label>

                                    <input
                                        type="text"
                                        value={nombres}
                                        onChange={(e) => setNombres(e.target.value)}
                                        required
                                        maxLength={150}
                                    />
                                </div>

                                <div className="cliente-field">
                                    <label>Apellidos *</label>

                                    <input
                                        type="text"
                                        value={apellidos}
                                        onChange={(e) => setApellidos(e.target.value)}
                                        required
                                        maxLength={150}
                                    />
                                </div>
                            </>
                        ) : (
                            <div className="cliente-field cliente-field-full">
                                <label>Razón social *</label>

                                <input
                                    type="text"
                                    value={razonSocial}
                                    onChange={(e) => setRazonSocial(e.target.value)}
                                    required
                                    maxLength={200}
                                />
                            </div>
                        )}

                        <div className="cliente-field">
                            <label>Teléfono</label>

                            <input
                                type="tel"
                                value={telefono}
                                onChange={(e) => setTelefono(e.target.value)}
                                maxLength={30}
                            />
                        </div>

                        <div className="cliente-field">
                            <label>Celular</label>

                            <input
                                type="tel"
                                value={celular}
                                onChange={(e) => setCelular(e.target.value)}
                                maxLength={30}
                            />
                        </div>

                        <div className="cliente-field">
                            <label>Correo electrónico</label>

                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                maxLength={150}
                            />
                        </div>

                        <div className="cliente-field cliente-field-full">
                            <label>Dirección</label>

                            <input
                                type="text"
                                value={direccion}
                                onChange={(e) => setDireccion(e.target.value)}
                                maxLength={250}
                            />
                        </div>

                        <div className="cliente-field cliente-field-full">
                            <label>Notas</label>

                            <textarea
                                rows={3}
                                value={notas}
                                onChange={(e) => setNotas(e.target.value)}
                                maxLength={1000}
                            />
                        </div>

                    </div>

                    {/* Mensaje de error */}
                    {error && (
                        <div className="alert alert-danger mt-3" role="alert">
                            {error}
                        </div>
                    )}

                    {/* Botones */}
                    <div className="cliente-form-actions">

                        <button
                            type="button"
                            className="cliente-btn-cancelar"
                            onClick={onCerrar}
                            disabled={guardando}
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            className="cliente-btn-guardar"
                            disabled={guardando}
                        >
                            {guardando
                                ? 'Guardando...'
                                : esEdicion
                                    ? 'Actualizar cliente'
                                    : 'Guardar cliente'}
                        </button>

                    </div>

                </form>

            </div>

        </div>
    )
}

export default ClienteFormulario
