
// Datos que se envían al iniciar sesión.
export interface LoginRequest {
    identificador: string
    password: string
}

// Datos que devuelve el backend al iniciar sesión.
export interface LoginResponse {
    accessToken: string
    tokenType: string
    expiresAt: string
    usuarioId: number
    nombre: string
    nombreUsuario: string
    email: string
    empresaId: number
    nombreEmpresa: string
}
