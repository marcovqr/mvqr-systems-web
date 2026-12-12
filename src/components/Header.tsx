
import { useLocation } from 'react-router'

function Header() {

    // Obtener la ruta actual
    const location = useLocation()

    // Títulos según el módulo seleccionado
    const titulos: Record<string, string> = {
        '/dashboard': 'Panel principal',
        '/clientes': 'Clientes',
        '/productos': 'Productos y servicios',
        '/cotizaciones': 'Cotizaciones',
        '/proyectos': 'Proyectos',
        '/reportes': 'Reportes'
    }

    // Identificar el título de la pantalla actual
    const tituloActual =
        titulos[location.pathname] || 'MVQR Systems'

    return (
        <header className="dashboard-header">

            {/* Información de la sección */}
            <div className="header-title">

                <h1>{tituloActual}</h1>

                <p>
                    Bienvenido a tu espacio de trabajo.
                </p>

            </div>

            {/* Información del usuario */}
            <div className="dashboard-user">

                <div className="user-avatar">
                    A
                </div>

                <div className="user-information">

                    <strong>Administrador</strong>

                    <span>Usuario del sistema</span>

                </div>

            </div>

        </header>
    )
}

export default Header
