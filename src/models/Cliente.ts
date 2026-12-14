
export interface ClienteCrearDto {
    tipoCliente: string
    tipoIdentificacion: string
    identificacion: string
    nombres?: string
    apellidos?: string
    razonSocial?: string
    nombreComercial?: string
    email?: string
    telefono?: string
    celular?: string
    direccion?: string
    notas?: string
}

export interface ClienteActualizarDto {
    tipoCliente: string
    tipoIdentificacion: string
    identificacion: string
    nombres?: string
    apellidos?: string
    razonSocial?: string
    nombreComercial?: string
    email?: string
    telefono?: string
    celular?: string
    direccion?: string
    notas?: string
}

export interface ClienteRespuestaDto {
    id: number
    tipoCliente: string
    tipoIdentificacion: string
    identificacion: string
    nombres?: string | null
    apellidos?: string | null
    razonSocial?: string | null
    nombreComercial?: string | null
    email?: string | null
    telefono?: string | null
    celular?: string | null
    direccion?: string | null
    notas?: string | null
    estado: boolean
    fechaCreacion: string
    fechaActualizacion?: string | null
}
