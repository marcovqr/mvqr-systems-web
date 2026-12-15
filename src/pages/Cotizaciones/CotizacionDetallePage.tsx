
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import type { CotizacionRespuestaDto } from "../../models/Cotizacion";
import { cotizacionesService } from "../../services/cotizacionesService";
import "./cotizaciones.css";

export default function CotizacionDetallePage() {

    //#region Estados y navegación

    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [cotizacion, setCotizacion] =
        useState<CotizacionRespuestaDto | null>(null);

    const [cargando, setCargando] = useState(true);
    const [descargandoPdf, setDescargandoPdf] = useState(false);
    const [error, setError] = useState("");

    //#endregion

    //#region Cargar cotización

    useEffect(() => {

        const cargarCotizacion = async () => {

            try {

                setCargando(true);
                setError("");

                if (!id || isNaN(Number(id))) {
                    throw new Error("El identificador de la cotización no es válido.");
                }

                const respuesta = await cotizacionesService.obtenerPorId(
                    Number(id)
                );

                setCotizacion(respuesta);

            } catch (error) {

                console.error("Error al cargar la cotización:", error);

                setError(
                    error instanceof Error
                        ? error.message
                        : "No fue posible cargar la cotización."
                );

            } finally {

                setCargando(false);

            }
        };

        cargarCotizacion();

    }, [id]);

    //#endregion

    //#region Funciones auxiliares

    const formatearFecha = (fecha: string | null) => {

        if (!fecha) return "No especificada";

        const fechaLocal = new Date(fecha);

        if (isNaN(fechaLocal.getTime())) return "No disponible";

        return fechaLocal.toLocaleDateString("es-EC", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });
    };

    const formatearMoneda = (valor: number | null) => {

        return new Intl.NumberFormat("es-EC", {
            style: "currency",
            currency: cotizacion?.codigoMoneda || "USD",
            minimumFractionDigits: 2
        }).format(valor ?? 0);
    };

    const obtenerNombreCliente = () => {

        return cotizacion?.clienteNombre || "Cliente no disponible";

    };

    const obtenerClaseEstado = (estado: string) => {

        switch (estado.toLowerCase()) {

            case "borrador":
                return "bg-secondary";

            case "enviada":
                return "bg-primary";

            case "aceptada":
                return "bg-success";

            case "rechazada":
                return "bg-danger";

            case "anulada":
                return "bg-dark";

            case "convertida":
                return "bg-info text-dark";

            default:
                return "bg-secondary";
        }
    };

    //#endregion

    //#region Acciones

    const volverListado = () => {
        navigate("/cotizaciones");
    };

    // --------------------------------------------------------
    // Descargar PDF generado por QuestPDF en el backend
    // --------------------------------------------------------

    const descargarPdf = async () => {

        if (!cotizacion || descargandoPdf) return;

        try {

            setDescargandoPdf(true);

            const archivoPdf = await cotizacionesService.descargarPdf(
                cotizacion.id
            );

            // Creamos una URL temporal para descargar el archivo.
            const url = window.URL.createObjectURL(archivoPdf);

            const enlace = document.createElement("a");

            enlace.href = url;
            enlace.download = `Cotizacion_${cotizacion.id}.pdf`;

            document.body.appendChild(enlace);
            enlace.click();

            document.body.removeChild(enlace);

            // Liberamos la URL temporal.
            window.URL.revokeObjectURL(url);

        } catch (error) {

            console.error("Error al descargar el PDF:", error);

            alert(
                error instanceof Error
                    ? error.message
                    : "No fue posible descargar el PDF."
            );

        } finally {

            setDescargandoPdf(false);

        }
    };

    const editarCotizacion = () => {

        if (!cotizacion) return;

        navigate(`/cotizaciones/${cotizacion.id}/editar`);

    };

    //#endregion

    //#region Pantallas de estado

    if (cargando) {

        return (
            <div className="container-fluid py-5 text-center">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Cargando...</span>
                </div>

                <p className="mt-3 text-muted">
                    Cargando información de la cotización...
                </p>
            </div>
        );
    }

    if (error || !cotizacion) {

        return (
            <div className="container-fluid py-4">

                <div className="alert alert-danger">
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    {error || "No se encontró la cotización."}
                </div>

                <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={volverListado}
                >
                    <i className="bi bi-arrow-left me-2"></i>
                    Volver a cotizaciones
                </button>

            </div>
        );
    }

    //#endregion

    //#region Renderizado principal

    return (

        <div className="container-fluid py-4 cotizacion-detalle">

            {/* Encabezado */}

            <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">

                <div>

                    <button
                        type="button"
                        className="btn btn-link text-decoration-none p-0 mb-2"
                        onClick={volverListado}
                    >
                        <i className="bi bi-arrow-left me-2"></i>
                        Volver a cotizaciones
                    </button>

                    <h3 className="fw-bold mb-1">
                        Cotización {cotizacion.numero}
                    </h3>

                    <span className="text-muted">
                        Información y detalle de la cotización
                    </span>

                </div>

                <div className="d-flex flex-wrap gap-2">

                    {/* Descargar PDF */}

                    <button
                        type="button"
                        className="btn btn-outline-danger"
                        onClick={descargarPdf}
                        disabled={descargandoPdf}
                    >
                        {descargandoPdf ? (
                            <>
                                <span className="spinner-border spinner-border-sm me-2"></span>
                                Generando PDF...
                            </>
                        ) : (
                            <>
                                <i className="bi bi-file-pdf me-2"></i>
                                Descargar PDF
                            </>
                        )}
                    </button>

                    {cotizacion.estado.toLowerCase() === "borrador" && (

                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={editarCotizacion}
                        >
                            <i className="bi bi-pencil me-2"></i>
                            Editar
                        </button>

                    )}

                </div>

            </div>

            {/* Estado y fechas */}

            <div className="card shadow-sm border-0 mb-4">

                <div className="card-body">

                    <div className="row align-items-center g-3">

                        <div className="col-md-4">

                            <small className="text-muted d-block">
                                Estado
                            </small>

                            <span className={`badge ${obtenerClaseEstado(cotizacion.estado)} fs-6 mt-1`}>
                                {cotizacion.estado}
                            </span>

                        </div>

                        <div className="col-md-4">

                            <small className="text-muted d-block">
                                Fecha de emisión
                            </small>

                            <strong>
                                {formatearFecha(cotizacion.fechaEmision)}
                            </strong>

                        </div>

                        <div className="col-md-4">

                            <small className="text-muted d-block">
                                Fecha de vencimiento
                            </small>

                            <strong>
                                {formatearFecha(cotizacion.fechaVencimiento)}
                            </strong>

                        </div>

                    </div>

                </div>

            </div>

            <div className="row g-4">

                {/* Información de la empresa */}

                <div className="col-lg-6">

                    <div className="card shadow-sm border-0 h-100">

                        <div className="card-header bg-white py-3">
                            <h5 className="mb-0 fw-bold">
                                <i className="bi bi-building me-2 text-primary"></i>
                                Información de la empresa
                            </h5>
                        </div>

                        <div className="card-body">

                            {cotizacion.empresaLogotipoUrl && (

                                <div className="mb-3">
                                    <img
                                        src={cotizacion.empresaLogotipoUrl}
                                        alt="Logotipo de la empresa"
                                        style={{
                                            maxWidth: "160px",
                                            maxHeight: "80px",
                                            objectFit: "contain"
                                        }}
                                    />
                                </div>

                            )}

                            <h5 className="fw-bold">
                                {cotizacion.empresaNombre}
                            </h5>

                            <p className="mb-2">
                                <strong>RUC:</strong>{" "}
                                {cotizacion.empresaRuc || "No registrado"}
                            </p>

                            <p className="mb-2">
                                <strong>Dirección:</strong>{" "}
                                {cotizacion.empresaDireccion || "No registrada"}
                            </p>

                            <p className="mb-2">
                                <strong>Teléfono:</strong>{" "}
                                {cotizacion.empresaTelefono || "No registrado"}
                            </p>

                            <p className="mb-0">
                                <strong>Correo:</strong>{" "}
                                {cotizacion.empresaCorreo || "No registrado"}
                            </p>

                        </div>

                    </div>

                </div>

                {/* Información del cliente */}

                <div className="col-lg-6">

                    <div className="card shadow-sm border-0 h-100">

                        <div className="card-header bg-white py-3">
                            <h5 className="mb-0 fw-bold">
                                <i className="bi bi-person me-2 text-primary"></i>
                                Información del cliente
                            </h5>
                        </div>

                        <div className="card-body">

                            <h5 className="fw-bold">
                                {obtenerNombreCliente()}
                            </h5>

                            <p className="mb-2">
                                <strong>Identificación:</strong>{" "}
                                {cotizacion.clienteIdentificacion || "No registrada"}
                            </p>

                            <p className="mb-2">
                                <strong>Dirección:</strong>{" "}
                                {cotizacion.clienteDireccion || "No registrada"}
                            </p>

                            <p className="mb-2">
                                <strong>Teléfono:</strong>{" "}
                                {cotizacion.clienteTelefono || "No registrado"}
                            </p>

                            <p className="mb-0">
                                <strong>Correo:</strong>{" "}
                                {cotizacion.clienteCorreo || "No registrado"}
                            </p>

                        </div>

                    </div>

                </div>

                {/* Información del trabajo */}

                <div className="col-12">

                    <div className="card shadow-sm border-0">

                        <div className="card-header bg-white py-3">
                            <h5 className="mb-0 fw-bold">
                                <i className="bi bi-hammer me-2 text-primary"></i>
                                Información del trabajo
                            </h5>
                        </div>

                        <div className="card-body">

                            <div className="row g-3">

                                <div className="col-md-6">

                                    <small className="text-muted d-block">
                                        Título del trabajo
                                    </small>

                                    <strong>
                                        {cotizacion.tituloTrabajo || "No especificado"}
                                    </strong>

                                </div>

                                <div className="col-md-6">

                                    <small className="text-muted d-block">
                                        Duración estimada
                                    </small>

                                    <strong>
                                        {cotizacion.duracionEstimada || "No especificada"}
                                    </strong>

                                </div>

                                <div className="col-md-6">

                                    <small className="text-muted d-block">
                                        Modalidad de cotización
                                    </small>

                                    <strong>
                                        {cotizacion.modalidad}
                                    </strong>

                                </div>

                                {cotizacion.modalidad === "Global" && (

                                    <div className="col-md-6">

                                        <small className="text-muted d-block">
                                            Precio global
                                        </small>

                                        <strong>
                                            {formatearMoneda(cotizacion.precioGlobal)}
                                        </strong>

                                    </div>

                                )}

                            </div>

                        </div>

                    </div>

                </div>

                {/* Detalles de la cotización */}

                {cotizacion.detalles.length > 0 && (

                    <div className="col-12">

                        <div className="card shadow-sm border-0">

                            <div className="card-header bg-white py-3">

                                <h5 className="mb-0 fw-bold">
                                    <i className="bi bi-list-ul me-2 text-primary"></i>
                                    Detalle de la cotización
                                </h5>

                            </div>

                            <div className="card-body">

                                <div className="table-responsive">

                                    <table className="table table-hover align-middle">

                                        <thead className="table-light">

                                            <tr>
                                                <th>Tipo</th>
                                                {cotizacion.modalidad === "Desglosada" && <th>Código</th>}
                                                <th>Descripción</th>
                                                {cotizacion.modalidad === "Desglosada" && (
                                                    <>
                                                        <th>Unidad</th>
                                                        <th className="text-end">Cantidad</th>
                                                    </>
                                                )}
                                                {cotizacion.modalidad === "Desglosada" && (
                                                    <>
                                                        <th className="text-end">Precio unitario</th>
                                                        <th className="text-end">Subtotal</th>
                                                        <th className="text-end">Impuesto</th>
                                                        <th className="text-end">Total</th>
                                                    </>
                                                )}
                                            </tr>

                                        </thead>

                                        <tbody>

                                            {cotizacion.detalles.map((detalle) => (

                                                <tr key={detalle.id}>

                                                    <td>
                                                        <span className="badge bg-light text-dark">
                                                            {detalle.tipoDetalle}
                                                        </span>
                                                    </td>

                                                    {cotizacion.modalidad === "Desglosada" && (
                                                        <td>{detalle.codigo || "-"}</td>
                                                    )}

                                                    <td>
                                                        <strong>
                                                            {detalle.descripcion}
                                                        </strong>

                                                        {detalle.notas && (
                                                            <small className="d-block text-muted">
                                                                {detalle.notas}
                                                            </small>
                                                        )}
                                                    </td>

                                                    {cotizacion.modalidad === "Desglosada" && (
                                                        <>
                                                            <td>
                                                                {detalle.unidadMedida || "-"}
                                                            </td>
                                                            <td className="text-end">
                                                                {detalle.cantidad}
                                                            </td>
                                                        </>
                                                    )}

                                                    {cotizacion.modalidad === "Desglosada" && (
                                                        <>
                                                            <td className="text-end">
                                                                {formatearMoneda(detalle.precioUnitario)}
                                                            </td>
                                                            <td className="text-end">
                                                                {formatearMoneda(detalle.subtotal)}
                                                            </td>
                                                            <td className="text-end">
                                                                {formatearMoneda(detalle.valorImpuesto)}
                                                            </td>
                                                            <td className="text-end fw-bold">
                                                                {formatearMoneda(detalle.total)}
                                                            </td>
                                                        </>
                                                    )}

                                                </tr>

                                            ))}

                                            {cotizacion.detalles.length === 0 && (

                                                <tr>
                                                    <td colSpan={cotizacion.modalidad === "Desglosada" ? 9 : 2} className="text-center text-muted py-4">
                                                        No existen detalles registrados.
                                                    </td>
                                                </tr>

                                            )}

                                        </tbody>

                                    </table>

                                </div>

                            </div>

                        </div>

                    </div>

                )}

                {/* Resumen económico */}

                <div className="col-12">

                    <div className="d-flex justify-content-end">

                        <div className="card shadow-sm border-0"
                            style={{ width: "100%", maxWidth: "400px" }}>

                            <div className="card-header bg-white py-3">
                                <h5 className="mb-0 fw-bold">
                                    Resumen económico
                                </h5>
                            </div>

                            <div className="card-body">

                                <div className="d-flex justify-content-between mb-3">
                                    <span className="text-muted">Subtotal</span>
                                    <strong>{formatearMoneda(cotizacion.subtotal)}</strong>
                                </div>

                                {cotizacion.descuento > 0 && (

                                    <div className="d-flex justify-content-between mb-3">
                                        <span className="text-muted">Descuento</span>
                                        <strong>{formatearMoneda(cotizacion.descuento)}</strong>
                                    </div>

                                )}

                                <div className="d-flex justify-content-between mb-3">
                                    <span className="text-muted">Impuestos</span>
                                    <strong>{formatearMoneda(cotizacion.impuesto)}</strong>
                                </div>

                                <hr />

                                <div className="d-flex justify-content-between align-items-center">
                                    <span className="fw-bold fs-5">TOTAL</span>
                                    <span className="fw-bold fs-4 text-primary">
                                        {formatearMoneda(cotizacion.total)}
                                    </span>
                                </div>

                            </div>

                        </div>

                    </div>

                </div>

                {/* Observaciones y condiciones */}

                <div className="col-12">

                    <div className="card shadow-sm border-0">

                        <div className="card-header bg-white py-3">
                            <h5 className="mb-0 fw-bold">
                                <i className="bi bi-card-text me-2 text-primary"></i>
                                Información adicional
                            </h5>
                        </div>

                        <div className="card-body">

                            <div className="mb-3">
                                <strong>Observaciones</strong>
                                <p className="text-muted mb-0 mt-1">
                                    {cotizacion.observaciones || "Sin observaciones."}
                                </p>
                            </div>

                            <hr />

                            <div className="mb-3">
                                <strong>Condiciones</strong>
                                <p className="text-muted mb-0 mt-1">
                                    {cotizacion.condiciones || "Sin condiciones registradas."}
                                </p>
                            </div>

                            <hr />

                            <div>
                                <strong>Notas internas</strong>
                                <p className="text-muted mb-0 mt-1">
                                    {cotizacion.notas || "Sin notas."}
                                </p>
                            </div>

                        </div>

                    </div>

                </div>

                {/* Información de auditoría */}

                <div className="col-12">

                    <div className="text-muted small text-end">

                        <span>
                            Fecha de creación: {formatearFecha(cotizacion.fechaCreacion)}
                        </span>

                        {cotizacion.fechaActualizacion && (
                            <span className="ms-3">
                                Última actualización: {formatearFecha(cotizacion.fechaActualizacion)}
                            </span>
                        )}

                    </div>

                </div>

            </div>

        </div>

    );

    //#endregion
}
