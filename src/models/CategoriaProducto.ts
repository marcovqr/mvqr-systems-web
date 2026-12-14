
export interface CategoriaProductoCrearDto {
    codigo: string
    nombre: string
    descripcion: string
    notas?: string
}

export interface CategoriaProductoActualizarDto {
    codigo: string
    nombre: string
    descripcion: string
    notas?: string
}

export interface CategoriaProductoRespuestaDto {
    id: number
    codigo: string
    nombre: string
    descripcion: string
    notas?: string | null
    estado: boolean
    fechaCreacion: string
    fechaActualizacion?: string | null
}
