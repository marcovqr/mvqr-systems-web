
// ============================================================
// MVQR SYSTEMS
// SERVICIO DE CONTROL DE SESIÓN
// ============================================================

const CLAVE_TOKEN = 'mvqr_token';
const CLAVE_USUARIO = 'mvqr_usuario';

export const sessionService = {

    // ========================================================
    // OBTENER FECHA DE EXPIRACIÓN DEL TOKEN JWT
    // ========================================================

    obtenerFechaExpiracion(): number | null {

        const token = localStorage.getItem(CLAVE_TOKEN);

        if (!token) {
            return null;
        }

        try {

            const partes = token.split('.');

            if (partes.length !== 3) {
                return null;
            }

            // Decodificar el contenido del JWT.
            const contenido = partes[1]
                .replace(/-/g, '+')
                .replace(/_/g, '/');

            const contenidoRellenado = contenido.padEnd(
                Math.ceil(contenido.length / 4) * 4,
                '='
            );

            const payload = JSON.parse(
                atob(contenidoRellenado)
            );

            // El claim exp contiene segundos Unix.
            if (typeof payload.exp !== 'number') {
                return null;
            }

            return payload.exp * 1000;

        } catch {

            return null;

        }
    },

    // ========================================================
    // COMPROBAR SI EL TOKEN ESTÁ VENCIDO
    // ========================================================

    estaVencido(): boolean {

        const expiracion = this.obtenerFechaExpiracion();

        if (expiracion === null) {
            return true;
        }

        return Date.now() >= expiracion;
    },

    // ========================================================
    // CERRAR SESIÓN
    // ========================================================

    cerrarSesion(): void {

        localStorage.removeItem(CLAVE_TOKEN);
        localStorage.removeItem(CLAVE_USUARIO);

    }
};
