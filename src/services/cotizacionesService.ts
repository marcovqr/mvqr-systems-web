
import type {
    CotizacionCrearDto,
    CotizacionActualizarDto,
    CotizacionRespuestaDto,
    CotizacionAnularDto
} from "../models/Cotizacion";

// ============================================================
// MVQR SYSTEMS
// Servicio de Cotizaciones
// ============================================================

const API_URL = import.meta.env.VITE_API_URL;

// ------------------------------------------------------------
// Obtener token de autenticación
// ------------------------------------------------------------

const obtenerToken = (): string => {
    const token = localStorage.getItem("mvqr_token");

    if (!token) {
        throw new Error("No existe una sesión activa. Inicie sesión nuevamente.");
    }

    return token;
};

// ------------------------------------------------------------
// Configurar encabezados HTTP
// ------------------------------------------------------------

const obtenerHeaders = (): HeadersInit => ({
    "Content-Type": "application/json",
    "Authorization": `Bearer ${obtenerToken()}`
});

// ------------------------------------------------------------
// Procesar respuestas y errores de la API
// ------------------------------------------------------------

const procesarRespuesta = async <T>(respuesta: Response): Promise<T> => {

    if (respuesta.status === 204) {
        return undefined as T;
    }

    const contenido = await respuesta.text();

    let datos: any = null;

    if (contenido) {
        try {
            datos = JSON.parse(contenido);
        } catch {
            datos = contenido;
        }
    }

    if (!respuesta.ok) {
        const mensaje =
            datos?.mensaje ||
            datos?.message ||
            datos?.title ||
            (typeof datos === "string" ? datos : null) ||
            `Error al procesar la solicitud. Código: ${respuesta.status}`;

        throw new Error(mensaje);
    }

    return datos as T;
};

// ------------------------------------------------------------
// Servicio de Cotizaciones
// ------------------------------------------------------------

export const cotizacionesService = {

    // ========================================================
    // Listar todas las cotizaciones
    // ========================================================

    listar: async (): Promise<CotizacionRespuestaDto[]> => {

        const respuesta = await fetch(`${API_URL}/api/Cotizaciones`, {
            method: "GET",
            headers: obtenerHeaders()
        });

        return procesarRespuesta<CotizacionRespuestaDto[]>(respuesta);
    },

    // ========================================================
    // Obtener una cotización por ID
    // ========================================================

    obtenerPorId: async (id: number): Promise<CotizacionRespuestaDto> => {

        const respuesta = await fetch(`${API_URL}/api/Cotizaciones/${id}`, {
            method: "GET",
            headers: obtenerHeaders()
        });

        return procesarRespuesta<CotizacionRespuestaDto>(respuesta);
    },

    // ========================================================
    // Crear una nueva cotización
    // ========================================================

    crear: async (
        datos: CotizacionCrearDto
    ): Promise<CotizacionRespuestaDto> => {

        const respuesta = await fetch(`${API_URL}/api/Cotizaciones`, {
            method: "POST",
            headers: obtenerHeaders(),
            body: JSON.stringify(datos)
        });

        return procesarRespuesta<CotizacionRespuestaDto>(respuesta);
    },

    // ========================================================
    // Actualizar una cotización existente
    // ========================================================

    actualizar: async (
        id: number,
        datos: CotizacionActualizarDto
    ): Promise<CotizacionRespuestaDto> => {

        const respuesta = await fetch(`${API_URL}/api/Cotizaciones/${id}`, {
            method: "PUT",
            headers: obtenerHeaders(),
            body: JSON.stringify(datos)
        });

        return procesarRespuesta<CotizacionRespuestaDto>(respuesta);
    },

    // ========================================================
    // Anular una cotización
    // ========================================================

    anular: async (
        id: number,
        datos: CotizacionAnularDto
    ): Promise<void> => {

        const respuesta = await fetch(
            `${API_URL}/api/Cotizaciones/${id}/anular`,
            {
                method: "PUT",
                headers: obtenerHeaders(),
                body: JSON.stringify(datos)
            }
        );

        await procesarRespuesta<void>(respuesta);
    },

    // ========================================================
    // Descargar PDF de una cotización
    // ========================================================

    descargarPdf: async (id: number): Promise<Blob> => {

        const respuesta = await fetch(
            `${API_URL}/api/Documentos/cotizaciones/${id}/pdf`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${obtenerToken()}`
                }
            }
        );

        if (!respuesta.ok) {

            await procesarRespuesta<void>(respuesta);

            throw new Error("No fue posible generar el PDF.");
        }

        return await respuesta.blob();
    }

};
