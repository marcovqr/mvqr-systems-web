
import { NavLink } from 'react-router'

function Sidebar() {

    // Opciones principales del menú.
    const opcionesMenu = [
        {
            titulo: 'Dashboard',
            ruta: '/dashboard',
            icono: '▦'
        },
        {
            titulo: 'Clientes',
            ruta: '/clientes',
            icono: '♙'
        },
        {
            titulo: 'Categorías de productos',
            ruta: '/categorias-productos',
            icono: '▤'
        },
        {
            titulo: 'Productos y servicios',
            ruta: '/productos',
            icono: '▧'
        },
        {
            titulo: 'Cotizaciones',
            ruta: '/cotizaciones',
            icono: '▣'
        },
        {
            titulo: 'Proyectos',
            ruta: '/proyectos',
            icono: '▧'
        },
        {
            titulo: 'Reportes',
            ruta: '/reportes',
            icono: '▥'
        }
    ]

    return (
        <aside className="sidebar">

            {/* Identidad de la aplicación */}
            <div className="sidebar-brand">

                <img
                    src="/images/vq-construction-logo.png"
                    alt="Logo de la empresa"
                />

                <span>MVQR Systems</span>

            </div>

            {/* Menú principal */}
            <div className="sidebar-section">

                <span className="sidebar-title">
                    MENÚ PRINCIPAL
                </span>

                <nav className="sidebar-menu">

                    {opcionesMenu.map(opcion => (

                        <NavLink
                            key={opcion.ruta}
                            to={opcion.ruta}
                            className={({ isActive }) =>
                                `menu-item ${isActive ? 'active' : ''}`
                            }
                        >

                            <span>{opcion.icono}</span>

                            {opcion.titulo}

                        </NavLink>

                    ))}

                </nav>

            </div>

            {/* Pie del menú */}
            <div className="sidebar-footer">

                <span>Powered by</span>

                <strong>MVQR Systems</strong>

            </div>

        </aside>
    )
}

export default Sidebar
