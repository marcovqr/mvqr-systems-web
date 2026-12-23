
import { useState, type FormEvent } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router'

import Dashboard from './pages/Dashboard'
import Clientes from './pages/Clientes/Clientes'
import CategoriasProductos from './pages/CategoriasProductos/CategoriasProductos'
import Productos from './pages/Productos/Productos'

import CotizacionesPage from './pages/Cotizaciones/CotizacionesPage'
import CotizacionNuevaPage from './pages/Cotizaciones/CotizacionNuevaPage'
import CotizacionDetallePage from './pages/Cotizaciones/CotizacionDetallePage'
import CotizacionEditarPage from './pages/Cotizaciones/CotizacionEditarPage'

import MainLayout from './layouts/MainLayout'
import { authService } from './services/authService'

import './App.css'

// =============================================
// PANTALLA DE LOGIN
// =============================================

function LoginPage() {

    const navigate = useNavigate()

    const [mostrarPassword, setMostrarPassword] = useState(false)
    const [identificador, setIdentificador] = useState('')
    const [password, setPassword] = useState('')
    const [cargando, setCargando] = useState(false)
    const [error, setError] = useState('')

    // Procesar el ingreso al sistema.
    const manejarIngreso = async (event: FormEvent<HTMLFormElement>) => {

        event.preventDefault()

        setError('')
        setCargando(true)

        try {

            // Enviar las credenciales al backend.
            const respuesta = await authService.login({
                identificador,
                password
            })

            // Guardar el token JWT y los datos del usuario.
            localStorage.setItem('mvqr_token', respuesta.accessToken)
            localStorage.setItem('mvqr_usuario', JSON.stringify(respuesta))

            // Ingresar al Dashboard.
            navigate('/dashboard')

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : 'No fue posible iniciar sesión.'
            )

        } finally {
            setCargando(false)
        }
    }

    return (
        <main className="login-page">

            <section className="login-container">

                {/* Panel corporativo */}
                <div className="login-brand">

                    <div className="brand-content">

                        <img
                            src="/images/Logotipo.png"
                            alt="V & D - Construction"
                            className="brand-logo"
                        />

                        <div className="brand-message">

                            <span className="brand-label">
                                V & D - CONSTRUCTION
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
                                    value={identificador}
                                    onChange={e => setIdentificador(e.target.value)}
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
                                        value={password}
                                        onChange={e => setPassword(e.target.value)}
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="password-toggle"
                                        onClick={() => setMostrarPassword(!mostrarPassword)}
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

                            {/* Mensaje de error */}
                            {error && (
                                <div className="alert alert-danger" role="alert">
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                className="login-button"
                                disabled={cargando}
                            >
                                {cargando ? 'Ingresando...' : 'Iniciar sesión'}

                                {!cargando && (
                                    <span className="login-arrow">→</span>
                                )}
                            </button>

                        </form>

                        <div className="login-bottom">

                            <div className="login-divider"></div>

                            <p>
                                © {new Date().getFullYear()} V & D - Construction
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
// PROTECCIÓN DE RUTAS
// =============================================

function RutaProtegida() {

    const token = localStorage.getItem('mvqr_token')

    if (!token) {
        return <Navigate to="/" replace />
    }

    return <MainLayout />
}

// =============================================
// APLICACIÓN PRINCIPAL Y RUTAS
// =============================================

function App() {

    return (
        <Routes>

            {/* Pantalla de acceso */}
            <Route path="/" element={<LoginPage />} />

            {/* Estructura protegida de la aplicación */}
            <Route element={<RutaProtegida />}>

                <Route
                    path="/dashboard"
                    element={<Dashboard />}
                />

                <Route
                    path="/clientes"
                    element={<Clientes />}
                />

                <Route
                    path="/categorias-productos"
                    element={<CategoriasProductos />}
                />

                <Route
                    path="/productos"
                    element={<Productos />}
                />

                {/* MÓDULO DE COTIZACIONES */}

                <Route
                    path="/cotizaciones"
                    element={<CotizacionesPage />}
                />

                <Route
                    path="/cotizaciones/nueva"
                    element={<CotizacionNuevaPage />}
                />

                <Route
                    path="/cotizaciones/:id"
                    element={<CotizacionDetallePage />}
                />

                <Route
                    path="/cotizaciones/:id/editar"
                    element={<CotizacionEditarPage />}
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
