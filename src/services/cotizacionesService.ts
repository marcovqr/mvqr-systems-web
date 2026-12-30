
import type {
    CotizacionCrearDto,
    CotizacionActualizarDto,
    CotizacionRespuestaDto,
    CotizacionAnularDto
} from "../models/Cotizacion";

import { sessionService } from "./sessionService";

// ============================================================
// MVQR SYSTEMS
// SERVICIO DE COTIZACIONES
// ============================================================

const API_URL = import.meta.env.VITE_API_URL;

// ============================================================
// OBTENER TOKEN DE AUTENTICACIÓN
// ============================================================

const obtenerToken = (): string => {

    const token = localStorage.getItem("mvqr_token");

    if (!token) {
        throw new Error("No existe una sesión activa. Inicie sesión nuevamente.");
    }

    return token;
};

// ============================================================
// CONFIGURAR ENCABEZADOS HTTP
// ============================================================

const obtenerHeaders = (): HeadersInit => ({
    "Content-Type": "application/json",
    "Authorization": `Bearer ${obtenerToken()}`
});

// ============================================================
// CONTROLAR SESIÓN NO AUTORIZADA
// ============================================================

const manejarSesionNoAutorizada = (): never => {

    // Eliminar los datos de la sesión anterior.
    sessionService.cerrarSesion();

    // Redirigir a la pantalla de sesión finalizada.
    window.location.replace("/sesion-expirada");

    throw new Error(
        "La sesión ha finalizado. Inicia sesión nuevamente."
    );
};

// ============================================================
// PROCESAR RESPUESTAS Y ERRORES DE LA API
// ============================================================

const procesarRespuesta = async <T>(respuesta: Response): Promise<T> => {

    // Detectar sesión vencida o token no autorizado.
    if (respuesta.status === 401) {
        return manejarSesionNoAutorizada();
    }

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

// ============================================================
// SERVICIO DE COTIZACIONES
// ============================================================

export const cotizacionesService = {

    // ========================================================
    // LISTAR TODAS LAS COTIZACIONES
    // ========================================================

    listar: async (): Promise<CotizacionRespuestaDto[]> => {

        const respuesta = await fetch(`${API_URL}/api/Cotizaciones`, {
            method: "GET",
            headers: obtenerHeaders()
        });

        return procesarRespuesta<CotizacionRespuestaDto[]>(respuesta);
    },

    // ========================================================
    // OBTENER UNA COTIZACIÓN POR ID
    // ========================================================

    obtenerPorId: async (id: number): Promise<CotizacionRespuestaDto> => {

        const respuesta = await fetch(`${API_URL}/api/Cotizaciones/${id}`, {
            method: "GET",
            headers: obtenerHeaders()
        });

        return procesarRespuesta<CotizacionRespuestaDto>(respuesta);
    },

    // ========================================================
    // CREAR UNA NUEVA COTIZACIÓN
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
    // ACTUALIZAR UNA COTIZACIÓN EXISTENTE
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
    // ANULAR UNA COTIZACIÓN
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
    // DESCARGAR PDF DE UNA COTIZACIÓN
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

        // Detectar específicamente una sesión no autorizada.
        if (respuesta.status === 401) {
            return manejarSesionNoAutorizada();
        }

        if (!respuesta.ok) {

            await procesarRespuesta<void>(respuesta);

            throw new Error("No fue posible generar el PDF.");
        }

        return await respuesta.blob();
    }

};
