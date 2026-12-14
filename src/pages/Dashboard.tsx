
import { Link } from 'react-router'
import './Dashboard.css'

function Dashboard() {

    return (
        <div className="dashboard-content">

            {/* =====================================
                ENCABEZADO DEL RESUMEN
            ===================================== */}

            <div className="content-heading">

                <div>
                    <h2>Resumen general</h2>

                    <p>
                        Conoce el estado actual de tu negocio.
                    </p>
                </div>

                <span className="dashboard-date">
                    Panel de control
                </span>

            </div>

            {/* =====================================
                INDICADORES PRINCIPALES
            ===================================== */}

            <section className="dashboard-cards">

                <div className="dashboard-card">

                    <div className="card-icon blue">♙</div>

                    <span>Clientes registrados</span>

                    <strong>--</strong>

                    <small>Clientes en el sistema</small>

                </div>

                <div className="dashboard-card">

                    <div className="card-icon orange">▤</div>

                    <span>Cotizaciones pendientes</span>

                    <strong>--</strong>

                    <small>Por revisar o aprobar</small>

                </div>

                <div className="dashboard-card">

                    <div className="card-icon green">▧</div>

                    <span>Proyectos activos</span>

                    <strong>--</strong>

                    <small>Proyectos en ejecución</small>

                </div>

                <div className="dashboard-card">

                    <div className="card-icon purple">▣</div>

                    <span>Productos y servicios</span>

                    <strong>--</strong>

                    <small>Elementos registrados</small>

                </div>

            </section>

            {/* =====================================
                ACCESOS RÁPIDOS
            ===================================== */}

            <section className="quick-access">

                <h2>Accesos rápidos</h2>

                <div className="quick-access-grid">

                    <Link
                        to="/cotizaciones"
                        className="quick-access-link"
                    >
                        <span>+</span>
                        Nueva cotización
                    </Link>

                    <Link
                        to="/clientes"
                        className="quick-access-link"
                    >
                        <span>+</span>
                        Registrar cliente
                    </Link>

                    <Link
                        to="/proyectos"
                        className="quick-access-link"
                    >
                        <span>+</span>
                        Crear proyecto
                    </Link>

                </div>

            </section>

            {/* =====================================
                ACTIVIDAD RECIENTE
            ===================================== */}

            <section className="recent-activity">

                <div className="activity-heading">

                    <div>
                        <h2>Actividad reciente</h2>

                        <p>
                            Últimos movimientos registrados en el sistema.
                        </p>
                    </div>

                </div>

                <div className="activity-empty">

                    <div className="activity-empty-icon">
                        ▤
                    </div>

                    <strong>No hay actividades registradas</strong>

                    <span>
                        Aquí podrás consultar los últimos movimientos
                        realizados en MVQR Systems.
                    </span>

                </div>

            </section>

        </div>
    )
}

export default Dashboard
