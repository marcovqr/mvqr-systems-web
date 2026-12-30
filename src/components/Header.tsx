
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'

import type { LoginResponse } from '../models/Auth'
import { sessionService } from '../services/sessionService'

// ============================================================
// MVQR SYSTEMS
// ENCABEZADO PRINCIPAL
// ============================================================

function Header() {

    const location = useLocation()
    const navigate = useNavigate()

    // Controlar la apertura del menú del usuario.
    const [menuAbierto, setMenuAbierto] = useState(false)

    // ========================================================
    // OBTENER INFORMACIÓN DEL USUARIO CONECTADO
    // ========================================================

    const obtenerUsuario = (): LoginResponse | null => {

        const datos = localStorage.getItem('mvqr_usuario')

        if (!datos) {
            return null
        }

        try {
            return JSON.parse(datos) as LoginResponse
        } catch {
            return null
        }
    }

    const usuario = obtenerUsuario()

    const nombreUsuario = usuario?.nombre || 'Usuario'
    const nombreAcceso = usuario?.nombreUsuario || ''
    const correoUsuario = usuario?.email || ''

    // Inicial del nombre para el avatar.
    const inicialUsuario = nombreUsuario.charAt(0).toUpperCase()

    // ========================================================
    // TÍTULOS SEGÚN EL MÓDULO SELECCIONADO
    // ========================================================

    const titulos: Record<string, string> = {
        '/dashboard': 'Panel principal',
        '/clientes': 'Clientes',
        '/productos': 'Productos y servicios',
        '/cotizaciones': 'Cotizaciones',
        '/proyectos': 'Proyectos',
        '/reportes': 'Reportes'
    }

    const tituloActual =
        titulos[location.pathname] || 'MVQR Systems'

    // ========================================================
    // CERRAR SESIÓN
    // ========================================================

    const cerrarSesion = () => {

        setMenuAbierto(false)

        // Eliminar el token y los datos del usuario.
        sessionService.cerrarSesion()

        navigate('/', { replace: true })
    }

    // ========================================================
    // INTERFAZ
    // ========================================================

    return (
        <header className="dashboard-header">

            {/* Información de la sección */}
            <div className="header-title">

                <h1>{tituloActual}</h1>

                <p>
                    Bienvenido a tu espacio de trabajo.
                </p>

            </div>

            {/* Información y menú del usuario */}
            <div className="dashboard-user position-relative">

                <button
                    type="button"
                    className="user-profile-button"
                    onClick={() => setMenuAbierto(!menuAbierto)}
                    aria-expanded={menuAbierto}
                    aria-haspopup="true"
                    aria-label="Abrir menú de usuario"
                >

                    <div className="user-avatar">
                        {inicialUsuario}
                    </div>

                    <div className="user-information">

                        <strong>{nombreUsuario}</strong>

                        <span>
                            {correoUsuario || nombreAcceso}
                        </span>

                    </div>

                    <i
                        className={`bi ${menuAbierto
                                ? 'bi-chevron-up'
                                : 'bi-chevron-down'
                            }`}
                    ></i>

                </button>

                {/* Menú desplegable */}
                {menuAbierto && (

                    <div className="user-dropdown-menu">

                        <div className="user-dropdown-header">

                            <strong>{nombreUsuario}</strong>

                            <span>{correoUsuario}</span>

                            {nombreAcceso && (
                                <span>
                                    Usuario: {nombreAcceso}
                                </span>
                            )}

                        </div>

                        <div className="user-dropdown-divider"></div>

                        <button
                            type="button"
                            className="user-logout-button"
                            onClick={cerrarSesion}
                        >

                            <i className="bi bi-box-arrow-right"></i>

                            <span>Cerrar sesión</span>

                        </button>

                    </div>

                )}

            </div>

        </header>
    )
}

export default Header
