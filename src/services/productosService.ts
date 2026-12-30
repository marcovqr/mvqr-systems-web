
import type {
    ProductoCrearDto,
    ProductoActualizarDto,
    ProductoRespuestaDto,
    CategoriaProductoRespuestaDto
} from '../models/Producto'

import { sessionService } from './sessionService'

// Dirección base de la API.
const API_URL = import.meta.env.VITE_API_URL

// ============================================================
// SERVICIO PARA ADMINISTRAR PRODUCTOS Y SERVICIOS
// ============================================================

export const productosService = {

    // ========================================================
    // OBTENER ENCABEZADOS DE AUTENTICACIÓN
    // ========================================================

    obtenerHeaders(): HeadersInit {

        const token = localStorage.getItem('mvqr_token')

        return {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
    },

    // ========================================================
    // PROCESAR RESPUESTAS DE LA API
    // ========================================================

    async procesarRespuesta<T>(respuesta: Response): Promise<T> {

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

            let mensaje = `Error ${respuesta.status}: ${respuesta.statusText}`

            try {

                const error = await respuesta.json()

                mensaje =
                    error.message ||
                    error.mensaje ||
                    error.title ||
                    mensaje

            } catch {
                // La respuesta no contiene un JSON de error.
            }

            throw new Error(mensaje)
        }

        if (respuesta.status === 204) {
            return undefined as T
        }

        return await respuesta.json() as T
    },

    // ========================================================
    // LISTAR PRODUCTOS
    // ========================================================

    async listar(): Promise<ProductoRespuestaDto[]> {

        const respuesta = await fetch(`${API_URL}/api/Productos`, {
            method: 'GET',
            headers: this.obtenerHeaders()
        })

        const datos = await this.procesarRespuesta<
            ProductoRespuestaDto[] | ProductoRespuestaDto
        >(respuesta)

        if (Array.isArray(datos)) {
            return datos
        }

        return datos ? [datos] : []
    },

    // ========================================================
    // OBTENER PRODUCTO POR ID
    // ========================================================

    async obtenerPorId(id: number): Promise<ProductoRespuestaDto> {

        const respuesta = await fetch(`${API_URL}/api/Productos/${id}`, {
            method: 'GET',
            headers: this.obtenerHeaders()
        })

        return await this.procesarRespuesta<ProductoRespuestaDto>(respuesta)
    },

    // ========================================================
    // CREAR PRODUCTO
    // ========================================================

    async crear(datos: ProductoCrearDto): Promise<ProductoRespuestaDto> {

        const respuesta = await fetch(`${API_URL}/api/Productos`, {
            method: 'POST',
            headers: this.obtenerHeaders(),
            body: JSON.stringify(datos)
        })

        return await this.procesarRespuesta<ProductoRespuestaDto>(respuesta)
    },

    // ========================================================
    // ACTUALIZAR PRODUCTO
    // ========================================================

    async actualizar(
        id: number,
        datos: ProductoActualizarDto
    ): Promise<void> {

        const respuesta = await fetch(`${API_URL}/api/Productos/${id}`, {
            method: 'PUT',
            headers: this.obtenerHeaders(),
            body: JSON.stringify(datos)
        })

        await this.procesarRespuesta<void>(respuesta)
    },

    // ========================================================
    // CAMBIAR ESTADO DEL PRODUCTO
    // ========================================================

    async cambiarEstado(id: number, estado: boolean): Promise<void> {

        const respuesta = await fetch(
            `${API_URL}/api/Productos/${id}/estado`,
            {
                method: 'PATCH',
                headers: this.obtenerHeaders(),
                body: JSON.stringify(estado)
            }
        )

        await this.procesarRespuesta<void>(respuesta)
    },

    // ========================================================
    // LISTAR CATEGORÍAS ACTIVAS
    // ========================================================

    async listarCategorias(): Promise<CategoriaProductoRespuestaDto[]> {

        const respuesta = await fetch(
            `${API_URL}/api/CategoriasProductos`,
            {
                method: 'GET',
                headers: this.obtenerHeaders()
            }
        )

        const datos = await this.procesarRespuesta<
            CategoriaProductoRespuestaDto[]
        >(respuesta)

        return Array.isArray(datos) ? datos : []
    }
}
