
export interface ProductoCrearDto {
    categoriaProductoId: number
    nombre: string
    descripcion: string
    unidadMedida: string
    precioVenta: number
    costoReferencial: number
    imagenUrl: string
    notas?: string
}

export interface ProductoActualizarDto extends ProductoCrearDto { }

export interface ProductoRespuestaDto {
    id: number
    categoriaProductoId: number
    nombreCategoria: string
    codigo: string
    nombre: string
    descripcion: string | null
    unidadMedida: string
    precioVenta: number
    costoReferencial: number
    imagenUrl: string | null
    notas: string | null
    estado: boolean
    fechaCreacion: string
    fechaActualizacion: string | null
}

export interface CategoriaProductoRespuestaDto {
    id: number
    codigo: string
    nombre: string
    descripcion?: string | null
    notas?: string | null
    estado: boolean
    fechaCreacion: string
    fechaActualizacion?: string | null
}
