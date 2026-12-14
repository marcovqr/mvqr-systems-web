
import type { LoginRequest, LoginResponse } from '../models/Auth'

// Dirección base de la API.
const API_URL = import.meta.env.VITE_API_URL

// Servicio de autenticación.
export const authService = {

    // Iniciar sesión y obtener el token JWT.
    async login(datos: LoginRequest): Promise<LoginResponse> {

        const respuesta = await fetch(`${API_URL}/api/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(datos)
        })

        if (!respuesta.ok) {
            let mensaje = 'No fue posible iniciar sesión.'

            try {
                const error = await respuesta.json()
                mensaje = error.mensaje || error.message || error.title || mensaje
            } catch {
                mensaje = respuesta.statusText || mensaje
            }

            throw new Error(mensaje)
        }

        return await respuesta.json() as LoginResponse
    }
}
