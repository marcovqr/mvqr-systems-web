
// ============================================================
// MVQR SYSTEMS
// Modelos y DTOs del módulo de Cotizaciones
// ============================================================

// ------------------------------------------------------------
// Modalidad de cotización
// ------------------------------------------------------------

export type ModalidadCotizacion = "Global" | "Desglosada";

// ------------------------------------------------------------
// Tipo de detalle de cotización
// ------------------------------------------------------------

export type TipoDetalleCotizacion = "Actividad" | "Producto" | "Servicio";

// ------------------------------------------------------------
// DTO para crear un detalle de cotización
// ------------------------------------------------------------

export interface CotizacionDetalleCrearDto {
    tipoDetalle: TipoDetalleCotizacion;
    productoId?: number | null;
    impuestoId?: number | null;
    codigo?: string | null;
    descripcion: string;
    unidadMedida?: string | null;
    cantidad: number;
    precioUnitario: number;
    descuentoPorcentaje: number;
    notas?: string | null;
}

// ------------------------------------------------------------
// DTO para responder un detalle de cotización
// ------------------------------------------------------------

export interface CotizacionDetalleRespuestaDto {
    id: number;
    productoId: number | null;
    impuestoId: number | null;
    tipoDetalle: TipoDetalleCotizacion;
    codigo: string | null;
    descripcion: string;
    unidadMedida: string | null;
    cantidad: number;
    precioUnitario: number;
    descuentoPorcentaje: number;
    descuentoValor: number;
    porcentajeImpuesto: number;
    valorImpuesto: number;
    subtotal: number;
    total: number;
    notas: string | null;
}

// ------------------------------------------------------------
// DTO para crear una cotización
// ------------------------------------------------------------

export interface CotizacionCrearDto {
    clienteId: number;
    tituloTrabajo?: string | null;
    duracionEstimada?: string | null;
    fechaVencimiento?: string | null;
    modalidad: ModalidadCotizacion;
    precioGlobal?: number | null;
    descuento: number;
    observaciones?: string | null;
    condiciones?: string | null;
    notas?: string | null;
    detalles: CotizacionDetalleCrearDto[];
}

// ------------------------------------------------------------
// DTO para actualizar una cotización
// ------------------------------------------------------------

export interface CotizacionActualizarDto {
    clienteId: number;
    tituloTrabajo?: string | null;
    duracionEstimada?: string | null;
    fechaVencimiento?: string | null;
    modalidad: ModalidadCotizacion;
    precioGlobal?: number | null;
    descuento: number;
    observaciones?: string | null;
    condiciones?: string | null;
    notas?: string | null;
    detalles: CotizacionDetalleCrearDto[];
}

// ------------------------------------------------------------
// DTO para responder una cotización
// ------------------------------------------------------------

export interface CotizacionRespuestaDto {
    id: number;
    numero: string;
    estado: string;

    // Datos de la empresa
    empresaNombre: string;
    empresaRuc: string | null;
    empresaDireccion: string | null;
    empresaTelefono: string | null;
    empresaCorreo: string | null;
    empresaLogotipoUrl: string | null;

    // Datos del cliente
    clienteId: number;
    clienteNombre: string;
    clienteIdentificacion: string | null;
    clienteDireccion: string | null;
    clienteTelefono: string | null;
    clienteCorreo: string | null;

    // Información de la cotización
    tituloTrabajo: string | null;
    duracionEstimada: string | null;
    fechaEmision: string;
    fechaVencimiento: string | null;
    codigoMoneda: string;
    modalidad: ModalidadCotizacion;
    precioGlobal: number | null;

    // Valores económicos
    subtotal: number;
    descuento: number;
    impuesto: number;
    total: number;

    // Información adicional
    observaciones: string | null;
    condiciones: string | null;
    notas: string | null;

    // Anulación
    motivoAnulacion: string | null;
    fechaAnulacion: string | null;
    usuarioAnulacionId: number | null;

    // Auditoría
    fechaCreacion: string;
    fechaActualizacion: string | null;

    // Detalles
    detalles: CotizacionDetalleRespuestaDto[];
}

// ------------------------------------------------------------
// DTO para anular una cotización
// ------------------------------------------------------------

export interface CotizacionAnularDto {
    motivo: string;
}
