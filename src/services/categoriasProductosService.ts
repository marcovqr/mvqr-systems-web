
import type {
    CategoriaProductoCrearDto,
    CategoriaProductoActualizarDto,
    CategoriaProductoRespuestaDto
} from '../models/CategoriaProducto'

// Dirección base de la API.
const API_URL = import.meta.env.VITE_API_URL

// Encabezados para las solicitudes protegidas.
function obtenerEncabezados(token: string) {
    return {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
    }
}

// Procesar las respuestas de la API.
async function manejarRespuesta<T>(respuesta: Response): Promise<T> {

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

// Servicio para administrar categorías de productos.
export const categoriasProductosService = {

    // Consultar todas las categorías.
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

    // Consultar una categoría por su identificador.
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

    // Registrar una categoría.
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

    // Actualizar una categoría.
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

    // Activar o desactivar una categoría.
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
