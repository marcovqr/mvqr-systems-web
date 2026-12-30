
import { useNavigate } from 'react-router';
import { sessionService } from '../../services/sessionService';

import './SesionExpirada.css';

// ============================================================
// MVQR SYSTEMS
// PANTALLA DE SESIÓN FINALIZADA
// ============================================================

function SesionExpirada() {

    const navigate = useNavigate();

    // ========================================================
    // VOLVER AL LOGIN
    // ========================================================

    const volverAlLogin = () => {

        // Eliminar los datos de la sesión anterior.
        sessionService.cerrarSesion();

        // Regresar a la pantalla de acceso.
        navigate('/', { replace: true });

    };

    return (
        <main className="sesion-expirada-page">

            <section className="sesion-expirada-card">

                <div className="sesion-expirada-icon">
                    <i className="bi bi-clock-history"></i>
                </div>

                <span className="sesion-expirada-label">
                    MVQR SYSTEMS
                </span>

                <h1>Tu sesión ha finalizado</h1>

                <p>
                    El tiempo máximo de sesión ha terminado por motivos
                    de seguridad.
                </p>

                <p>
                    Para continuar utilizando MVQR Systems,
                    debes iniciar sesión nuevamente.
                </p>

                <button
                    type="button"
                    className="sesion-expirada-button"
                    onClick={volverAlLogin}
                >
                    Volver a iniciar sesión
                    <i className="bi bi-arrow-right"></i>
                </button>

                <div className="sesion-expirada-footer">
                    Tu seguridad es importante para nosotros.
                </div>

            </section>

        </main>
    );
}

export default SesionExpirada;
