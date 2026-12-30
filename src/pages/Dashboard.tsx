
import { useEffect, useState } from 'react';
import { Link } from 'react-router';

import { dashboardService } from '../services/dashboardService';
import type { DashboardResumenDto } from '../models/Dashboard';

import './Dashboard.css';

// ============================================================
// MVQR SYSTEMS
// DASHBOARD PRINCIPAL
// ============================================================

function Dashboard() {

    // ========================================================
    // ESTADOS
    // ========================================================

    const [resumen, setResumen] = useState<DashboardResumenDto | null>(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    // ========================================================
    // CARGAR INFORMACIÓN DEL DASHBOARD
    // ========================================================

    useEffect(() => {

        const cargarResumen = async () => {

            try {
                setCargando(true);
                setError('');

                const datos = await dashboardService.obtenerResumen();

                setResumen(datos);

            } catch (error) {

                setError(
                    error instanceof Error
                        ? error.message
                        : 'No fue posible cargar el Dashboard.'
                );

            } finally {
                setCargando(false);
            }
        };

        void cargarResumen();

    }, []);

    // ========================================================
    // PRESENTACIÓN
    // ========================================================

    return (
        <div className="dashboard-content">

            {/* ENCABEZADO */}

            <div className="content-heading">
                <div>
                    <h2>Resumen general</h2>
                    <p>Conoce el estado actual de tu negocio.</p>
                </div>

                <span className="dashboard-date">
                    Panel de control
                </span>
            </div>

            {/* MENSAJE DE ERROR */}

            {error && (
                <div className="alert alert-danger" role="alert">
                    {error}
                </div>
            )}

            {/* INDICADORES PRINCIPALES */}

            <section className="dashboard-cards">

                {/* CLIENTES */}

                <div className="dashboard-card">
                    <div className="card-icon blue">♙</div>

                    <span>Clientes registrados</span>

                    <strong>
                        {cargando
                            ? '...'
                            : resumen?.totalClientes ?? '--'}
                    </strong>

                    <small>Clientes activos en el sistema</small>
                </div>

                {/* COTIZACIONES */}

                <div className="dashboard-card">
                    <div className="card-icon orange">▤</div>

                    <span>Cotizaciones realizadas</span>

                    <strong>
                        {cargando
                            ? '...'
                            : resumen?.totalCotizaciones ?? '--'}
                    </strong>

                    <small>
                        Cotizaciones registradas, excepto anuladas
                    </small>
                </div>

                {/* PROYECTOS */}

                <div className="dashboard-card">
                    <div className="card-icon green">▧</div>

                    <span>Proyectos activos</span>

                    <strong>--</strong>

                    <small>Módulo próximamente</small>
                </div>

                {/* PRODUCTOS Y SERVICIOS */}

                <div className="dashboard-card">
                    <div className="card-icon purple">▣</div>

                    <span>Productos y servicios</span>

                    <strong>
                        {cargando
                            ? '...'
                            : resumen?.totalProductos ?? '--'}
                    </strong>

                    <small>Elementos activos en el catálogo</small>
                </div>

            </section>

            {/* ACCESOS RÁPIDOS */}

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

            {/* ACTIVIDAD RECIENTE */}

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

                    <strong>
                        No hay actividades registradas
                    </strong>

                    <span>
                        Aquí podrás consultar los últimos movimientos
                        realizados en MVQR Systems.
                    </span>

                </div>

            </section>

        </div>
    );
}

export default Dashboard;
