
import './Dashboard.css'

function Dashboard() {
    return (
        <div className="dashboard-container">

            {/* Menú lateral */}
            <aside className="sidebar">

                <div className="sidebar-brand">
                    <img
                        src="/images/vq-construction-logo.png"
                        alt="VQ Construction"
                    />
                    <span>MVQR Systems</span>
                </div>

                <div className="sidebar-section">
                    <span className="sidebar-title">MENÚ PRINCIPAL</span>

                    <nav className="sidebar-menu">
                        <a href="#" className="menu-item active">
                            <span>▦</span>
                            Inicio
                        </a>

                        <a href="#" className="menu-item">
                            <span>♙</span>
                            Clientes
                        </a>

                        <a href="#" className="menu-item">
                            <span>▤</span>
                            Productos y servicios
                        </a>

                        <a href="#" className="menu-item">
                            <span>▣</span>
                            Cotizaciones
                        </a>

                        <a href="#" className="menu-item">
                            <span>▧</span>
                            Proyectos
                        </a>

                        <a href="#" className="menu-item">
                            <span>▥</span>
                            Reportes
                        </a>
                    </nav>
                </div>

                <div className="sidebar-footer">
                    <span>Powered by</span>
                    <strong>MVQR Systems</strong>
                </div>

            </aside>

            {/* Área principal */}
            <main className="dashboard-main">

                <header className="dashboard-header">
                    <div>
                        <h1>Panel principal</h1>
                        <p>Bienvenido a tu espacio de trabajo.</p>
                    </div>

                    <div className="dashboard-user">
                        <div className="user-avatar">A</div>
                        <div>
                            <strong>Administrador</strong>
                            <span>Usuario del sistema</span>
                        </div>
                    </div>
                </header>


                <section className="dashboard-content">

                    <div className="content-heading">
                        <div>
                            <h2>Resumen general</h2>
                            <p>Conoce el estado actual de tu negocio.</p>
                        </div>

                        <span className="dashboard-date">
                            Panel de control
                        </span>
                    </div>

                    {/* Indicadores principales */}
                    <div className="dashboard-cards">

                        <div className="dashboard-card">
                            <div className="card-icon blue">▤</div>
                            <span>Cotizaciones pendientes</span>
                            <strong>12</strong>
                            <small>Por revisar o aprobar</small>
                        </div>

                        <div className="dashboard-card">
                            <div className="card-icon orange">▣</div>
                            <span>Proyectos en ejecución</span>
                            <strong>8</strong>
                            <small>Proyectos activos</small>
                        </div>

                        <div className="dashboard-card">
                            <div className="card-icon green">♙</div>
                            <span>Clientes registrados</span>
                            <strong>36</strong>
                            <small>Clientes en el sistema</small>
                        </div>

                        <div className="dashboard-card">
                            <div className="card-icon purple">$</div>
                            <span>Ventas del mes</span>
                            <strong>$24,500</strong>
                            <small>Valor ilustrativo</small>
                        </div>

                    </div>

                    {/* Accesos rápidos */}
                    <div className="quick-access">
                        <h2>Accesos rápidos</h2>

                        <div className="quick-access-grid">
                            <button type="button">+ Nueva cotización</button>
                            <button type="button">+ Registrar cliente</button>
                            <button type="button">+ Crear proyecto</button>
                        </div>
                    </div>

                </section>


            </main>

        </div>
    )
}

export default Dashboard
