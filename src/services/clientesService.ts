
import type {
    ClienteCrearDto,
    ClienteActualizarDto,
    ClienteRespuestaDto
} from '../models/Cliente'

// Dirección base de la API.
const API_URL = import.meta.env.VITE_API_URL

// Encabezados para las solicitudes protegidas.
function obtenerEncabezados(token: string) {
    return {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
    }
}

// Procesa las respuestas de la API.
async function manejarRespuesta<T>(respuesta: Response): Promise<T> {

    if (!respuesta.ok) {

        let mensaje = 'Ocurrió un error al procesar la solicitud.'

        try {
            const error = await respuesta.json()
            mensaje = error.mensaje || error.message || error.title || mensaje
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

// Servicio para administrar clientes.
export const clientesService = {

    // Obtener todos los clientes.
    async listar(token: string): Promise<ClienteRespuestaDto[]> {

        const respuesta = await fetch(
            `${API_URL}/api/Clientes`,
            {
                method: 'GET',
                headers: obtenerEncabezados(token)
            }
        )

        return manejarRespuesta<ClienteRespuestaDto[]>(respuesta)
    },

    // Obtener un cliente por su identificador.
    async obtenerPorId(
        id: number,
        token: string
    ): Promise<ClienteRespuestaDto> {

        const respuesta = await fetch(
            `${API_URL}/api/Clientes/${id}`,
            {
                method: 'GET',
                headers: obtenerEncabezados(token)
            }
        )

        return manejarRespuesta<ClienteRespuestaDto>(respuesta)
    },

    // Crear un nuevo cliente.
    async crear(
        cliente: ClienteCrearDto,
        token: string
    ): Promise<ClienteRespuestaDto> {

        const respuesta = await fetch(
            `${API_URL}/api/Clientes`,
            {
                method: 'POST',
                headers: obtenerEncabezados(token),
                body: JSON.stringify(cliente)
            }
        )

        return manejarRespuesta<ClienteRespuestaDto>(respuesta)
    },

    // Actualizar un cliente existente.
    async actualizar(
        id: number,
        cliente: ClienteActualizarDto,
        token: string
    ): Promise<ClienteRespuestaDto> {

        const respuesta = await fetch(
            `${API_URL}/api/Clientes/${id}`,
            {
                method: 'PUT',
                headers: obtenerEncabezados(token),
                body: JSON.stringify(cliente)
            }
        )

        return manejarRespuesta<ClienteRespuestaDto>(respuesta)
    },

    // Cambiar el estado de un cliente.
    async cambiarEstado(
        id: number,
        estado: boolean,
        token: string
    ): Promise<void> {

        const respuesta = await fetch(
            `${API_URL}/api/Clientes/${id}/estado`,
            {
                method: 'PATCH',
                headers: obtenerEncabezados(token),
                body: JSON.stringify(estado)
            }
        )

        return manejarRespuesta<void>(respuesta)
    }
}
