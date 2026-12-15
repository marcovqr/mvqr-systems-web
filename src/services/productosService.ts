
import type {
    ProductoCrearDto,
    ProductoActualizarDto,
    ProductoRespuestaDto,
    CategoriaProductoRespuestaDto
} from '../models/Producto'

const API_URL = import.meta.env.VITE_API_URL

// Servicio para administrar productos y servicios.
export const productosService = {



    // Obtener encabezados de autenticación.
    obtenerHeaders(): HeadersInit {
        const token = localStorage.getItem('mvqr_token')

        return {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
    },

    // Procesar respuestas de la API.
    async procesarRespuesta<T>(respuesta: Response): Promise < T > {
    if(!respuesta.ok) {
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

    // Listar productos.
    async listar(): Promise < ProductoRespuestaDto[] > {
    const respuesta = await fetch(`${API_URL}/api/Productos`, {
        method: 'GET',
        headers: this.obtenerHeaders()
    })

        const datos = await this.procesarRespuesta<
        ProductoRespuestaDto[] | ProductoRespuestaDto
    >(respuesta)

        if(Array.isArray(datos)) {
    return datos
}

return datos ? [datos] : []
    },

    // Obtener producto por ID.
    async obtenerPorId(id: number): Promise < ProductoRespuestaDto > {
    const respuesta = await fetch(`${API_URL}/api/Productos/${id}`, {
        method: 'GET',
        headers: this.obtenerHeaders()
    })

        return await this.procesarRespuesta<ProductoRespuestaDto>(respuesta)
},

    // Crear producto y devolver el registro generado por el backend.
    async crear(datos: ProductoCrearDto): Promise < ProductoRespuestaDto > {
        const respuesta = await fetch(`${API_URL}/api/Productos`, {
            method: 'POST',
            headers: this.obtenerHeaders(),
            body: JSON.stringify(datos)
        })

        return await this.procesarRespuesta<ProductoRespuestaDto>(respuesta)
    },

        // Actualizar producto.
        async actualizar(
            id: number,
            datos: ProductoActualizarDto
        ): Promise < void> {
            const respuesta = await fetch(`${API_URL}/api/Productos/${id}`, {
                method: 'PUT',
                headers: this.obtenerHeaders(),
                body: JSON.stringify(datos)
            })

        await this.procesarRespuesta<void>(respuesta)
        },

            // Cambiar estado del producto.
            async cambiarEstado(id: number, estado: boolean): Promise < void> {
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

                // Listar categorías activas para el formulario.
                async listarCategorias(): Promise < CategoriaProductoRespuestaDto[] > {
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
