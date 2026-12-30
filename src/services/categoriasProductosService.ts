
import type {
    CategoriaProductoCrearDto,
    CategoriaProductoActualizarDto,
    CategoriaProductoRespuestaDto
} from '../models/CategoriaProducto'

import { sessionService } from './sessionService'

// Dirección base de la API.
const API_URL = import.meta.env.VITE_API_URL

// ============================================================
// ENCABEZADOS PARA LAS SOLICITUDES PROTEGIDAS
// ============================================================

function obtenerEncabezados(token: string) {
    return {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
    }
}

// ============================================================
// PROCESAR LAS RESPUESTAS DE LA API
// ============================================================

async function manejarRespuesta<T>(respuesta: Response): Promise<T> {

    // Detectar si el backend informa que la sesión no es válida.
    if (respuesta.status === 401) {

        // Eliminar los datos de la sesión anterior.
        sessionService.cerrarSesion()

        // Redirigir a la pantalla de sesión finalizada.
        window.location.replace('/sesion-expirada')

        throw new Error(
            'La sesión ha finalizado. Inicia sesión nuevamente.'
        )
    }

    if (!respuesta.ok) {

        let mensaje = 'Ocurrió un error al procesar la solicitud.'

        try {
            const error = await respuesta.json()

            mensaje =
                error.mensaje ||
                error.message ||
                error.title ||
                mensaje

        } catch {
            mensaje = respuesta.statusText || mensaje
        }

        throw new Error(mensaje)
    }

    if (respuesta.status === 204) {
        return undefined as T
    }

    return await respuesta.json() as T
}

// ============================================================
// SERVICIO PARA ADMINISTRAR CATEGORÍAS DE PRODUCTOS
// ============================================================

export const categoriasProductosService = {

    // ========================================================
    // CONSULTAR TODAS LAS CATEGORÍAS
    // ========================================================

    async listar(token: string): Promise<CategoriaProductoRespuestaDto[]> {

        const respuesta = await fetch(
            `${API_URL}/api/CategoriasProductos`,
            {
                method: 'GET',
                headers: obtenerEncabezados(token)
            }
        )

        return manejarRespuesta<CategoriaProductoRespuestaDto[]>(respuesta)
    },

    // ========================================================
    // CONSULTAR CATEGORÍA POR IDENTIFICADOR
    // ========================================================

    async obtenerPorId(
        id: number,
        token: string
    ): Promise<CategoriaProductoRespuestaDto> {

        const respuesta = await fetch(
            `${API_URL}/api/CategoriasProductos/${id}`,
            {
                method: 'GET',
                headers: obtenerEncabezados(token)
            }
        )

        return manejarRespuesta<CategoriaProductoRespuestaDto>(respuesta)
    },

    // ========================================================
    // REGISTRAR CATEGORÍA
    // ========================================================

    async crear(
        categoria: CategoriaProductoCrearDto,
        token: string
    ): Promise<CategoriaProductoRespuestaDto> {

        const respuesta = await fetch(
            `${API_URL}/api/CategoriasProductos`,
            {
                method: 'POST',
                headers: obtenerEncabezados(token),
                body: JSON.stringify(categoria)
            }
        )

        return manejarRespuesta<CategoriaProductoRespuestaDto>(respuesta)
    },

    // ========================================================
    // ACTUALIZAR CATEGORÍA
    // ========================================================

    async actualizar(
        id: number,
        categoria: CategoriaProductoActualizarDto,
        token: string
    ): Promise<CategoriaProductoRespuestaDto> {

        const respuesta = await fetch(
            `${API_URL}/api/CategoriasProductos/${id}`,
            {
                method: 'PUT',
                headers: obtenerEncabezados(token),
                body: JSON.stringify(categoria)
            }
        )

        return manejarRespuesta<CategoriaProductoRespuestaDto>(respuesta)
    },

    // ========================================================
    // ACTIVAR O DESACTIVAR CATEGORÍA
    // ========================================================

    async cambiarEstado(
        id: number,
        estado: boolean,
        token: string
    ): Promise<void> {

        const respuesta = await fetch(
            `${API_URL}/api/CategoriasProductos/${id}/estado`,
            {
                method: 'PATCH',
                headers: obtenerEncabezados(token),
                body: JSON.stringify(estado)
            }
        )

        return manejarRespuesta<void>(respuesta)
    }
}
