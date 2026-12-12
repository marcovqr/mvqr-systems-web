
import { useState, type FormEvent } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router'

import './App.css'

import MainLayout from './layouts/MainLayout'

// =============================================
// PANTALLA DE LOGIN
// =============================================

function LoginPage() {

    const navigate = useNavigate()

    const [mostrarPassword, setMostrarPassword] = useState(false)

    // Procesar el ingreso al sistema.
    const manejarIngreso = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        // Navegación provisional hasta conectar el Login con el Backend.
        navigate('/dashboard')
    }

    return (
        <main className="login-page">

            <section className="login-container">

                {/* Panel corporativo */}
                <div className="login-brand">

                    <div className="brand-content">

                        <img
                            src="/images/vq-construction-logo.png"
                            alt="VQ-Construction"
                            className="brand-logo"
                        />

                        <div className="brand-message">

                            <span className="brand-label">
                                VQ-CONSTRUCTION
                            </span>

                            <h1>Building your vision.</h1>

                            <p>
                                Construction, Remodeling & Maintenance
                            </p>

                        </div>

                        <div className="brand-footer">
                            PROFESSIONAL CONSTRUCTION SERVICES
                        </div>

                    </div>

                </div>

                {/* Panel de acceso */}
                <div className="login-form-panel">

                    <div className="login-form-content">

                        <div className="login-heading">

                            <span className="welcome-label">
                                WELCOME BACK
                            </span>

                            <h2>Bienvenido</h2>

                            <p>
                                Ingresa tus credenciales para continuar.
                            </p>

                        </div>

                        <form onSubmit={manejarIngreso}>

                            <div className="mb-4">

                                <label htmlFor="usuario" className="form-label">
                                    Usuario o correo electrónico
                                </label>

                                <input
                                    type="text"
                                    className="form-control login-input"
                                    id="usuario"
                                    placeholder="Ingresa tu usuario"
                                    autoComplete="username"
                                    required
                                />

                            </div>

                            <div className="mb-3">

                                <label htmlFor="password" className="form-label">
                                    Contraseña
                                </label>

                                <div className="password-container">

                                    <input
                                        type={mostrarPassword ? 'text' : 'password'}
                                        className="form-control login-input"
                                        id="password"
                                        placeholder="Ingresa tu contraseña"
                                        autoComplete="current-password"
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="password-toggle"
                                        onClick={() =>
                                            setMostrarPassword(!mostrarPassword)
                                        }
                                        aria-label={
                                            mostrarPassword
                                                ? 'Ocultar contraseña'
                                                : 'Mostrar contraseña'
                                        }
                                    >
                                        {mostrarPassword ? 'Ocultar' : 'Mostrar'}
                                    </button>

                                </div>

                            </div>

                            <button type="submit" className="login-button">
                                Iniciar sesión
                                <span className="login-arrow">→</span>
                            </button>

                        </form>

                        <div className="login-bottom">

                            <div className="login-divider"></div>

                            <p>
                                © {new Date().getFullYear()} VQ-Construction
                            </p>

                            <span>
                                Powered by MVQR Systems
                            </span>

                        </div>

                    </div>

                </div>

            </section>

        </main>
    )
}

// =============================================
// DASHBOARD PROVISIONAL
// =============================================

function DashboardInicio() {

    return (
        <section>
            <h2>Resumen general</h2>

            <p>
                Bienvenido al panel principal de MVQR Systems.
            </p>

            <div className="dashboard-cards">

                <div className="dashboard-card">
                    <span>Clientes registrados</span>
                    <strong>--</strong>
                    <small>Información pendiente de conexión</small>
                </div>

                <div className="dashboard-card">
                    <span>Cotizaciones</span>
                    <strong>--</strong>
                    <small>Información pendiente de conexión</small>
                </div>

                <div className="dashboard-card">
                    <span>Proyectos activos</span>
                    <strong>--</strong>
                    <small>Información pendiente de conexión</small>
                </div>

                <div className="dashboard-card">
                    <span>Productos y servicios</span>
                    <strong>--</strong>
                    <small>Información pendiente de conexión</small>
                </div>

            </div>

        </section>
    )
}

// =============================================
// APLICACIÓN PRINCIPAL Y RUTAS
// =============================================

function App() {

    return (
        <Routes>

            {/* Pantalla de acceso */}
            <Route path="/" element={<LoginPage />} />

            {/* Estructura general de la aplicación */}
            <Route element={<MainLayout />}>

                <Route
                    path="/dashboard"
                    element={<DashboardInicio />}
                />

                <Route
                    path="/clientes"
                    element={<h2>Módulo de Clientes</h2>}
                />

                <Route
                    path="/productos"
                    element={<h2>Módulo de Productos y Servicios</h2>}
                />

                <Route
                    path="/cotizaciones"
                    element={<h2>Módulo de Cotizaciones</h2>}
                />

                <Route
                    path="/proyectos"
                    element={<h2>Módulo de Proyectos</h2>}
                />

                <Route
                    path="/reportes"
                    element={<h2>Módulo de Reportes</h2>}
                />

            </Route>

            {/* Redireccionar rutas desconocidas */}
            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />

        </Routes>
    )
}

export default App
