
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { cotizacionesService } from "../../services/cotizacionesService";
import type { CotizacionRespuestaDto } from "../../models/Cotizacion";
import "./cotizaciones.css";

// ============================================================
// MVQR SYSTEMS
// Página principal de Cotizaciones
// ============================================================

function CotizacionesPage() {

    //#region Estados

    const navigate = useNavigate();

    const [cotizaciones, setCotizaciones] = useState<CotizacionRespuestaDto[]>([]);
    const [busqueda, setBusqueda] = useState("");
    const [filtroEstado, setFiltroEstado] = useState("Todos");
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [descargandoId, setDescargandoId] = useState<number | null>(null);

    //#endregion

    //#region Cargar cotizaciones

    const cargarCotizaciones = async () => {

        try {
            setCargando(true);
            setError("");

            const respuesta = await cotizacionesService.listar();

            setCotizaciones(respuesta);

        } catch (error) {

            console.error("Error al cargar cotizaciones:", error);

            setError(
                error instanceof Error
                    ? error.message
                    : "No fue posible cargar las cotizaciones."
            );

        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        void cargarCotizaciones();
    }, []);

    //#endregion

    //#region Filtros y búsqueda

    const cotizacionesFiltradas = useMemo(() => {

        return cotizaciones.filter((cotizacion) => {

            const texto = busqueda.toLowerCase().trim();

            const coincideBusqueda =
                cotizacion.numero?.toLowerCase().includes(texto) ||
                cotizacion.clienteNombre?.toLowerCase().includes(texto) ||
                cotizacion.tituloTrabajo?.toLowerCase().includes(texto);

            const coincideEstado =
                filtroEstado === "Todos" ||
                cotizacion.estado?.toLowerCase() === filtroEstado.toLowerCase();

            return coincideBusqueda && coincideEstado;
        });

    }, [cotizaciones, busqueda, filtroEstado]);

    const totalCotizaciones = cotizaciones.length;

    const totalBorradores = cotizaciones.filter(
        c => c.estado?.toLowerCase() === "borrador"
    ).length;

    const totalAprobadas = cotizaciones.filter(
        c => c.estado?.toLowerCase() === "aprobada"
    ).length;

    const totalAnuladas = cotizaciones.filter(
        c => c.estado?.toLowerCase() === "anulada"
    ).length;

    //#endregion

    //#region Acciones

    const nuevaCotizacion = () => {
        navigate("/cotizaciones/nueva");
    };

    const verCotizacion = (id: number) => {
        navigate(`/cotizaciones/${id}`);
    };

    const editarCotizacion = (id: number) => {
        navigate(`/cotizaciones/${id}/editar`);
    };

    // --------------------------------------------------------
    // Descargar PDF de una cotización
    // --------------------------------------------------------

    const descargarPdf = async (cotizacion: CotizacionRespuestaDto) => {

        if (descargandoId !== null) return;

        try {

            setDescargandoId(cotizacion.id);

            const archivoPdf = await cotizacionesService.descargarPdf(
                cotizacion.id
            );

            const url = window.URL.createObjectURL(archivoPdf);

            const enlace = document.createElement("a");

            enlace.href = url;
            enlace.download = `Cotizacion_${cotizacion.numero}.pdf`;

            document.body.appendChild(enlace);
            enlace.click();

            document.body.removeChild(enlace);

            window.URL.revokeObjectURL(url);

        } catch (error) {

            console.error("Error al descargar el PDF:", error);

            window.alert(
                error instanceof Error
                    ? error.message
                    : "No fue posible descargar el PDF."
            );

        } finally {

            setDescargandoId(null);

        }
    };

    // --------------------------------------------------------
    // Anular cotización
    // --------------------------------------------------------

    const anularCotizacion = async (id: number) => {

        const motivo = window.prompt(
            "Ingrese el motivo por el cual desea anular la cotización:"
        );

        if (!motivo || !motivo.trim()) {
            return;
        }

        const confirmar = window.confirm(
            "¿Está seguro de anular esta cotización?"
        );

        if (!confirmar) {
            return;
        }

        try {

            await cotizacionesService.anular(id, {
                motivo: motivo.trim()
            });

            await cargarCotizaciones();

            window.alert("Cotización anulada correctamente.");

        } catch (error) {

            console.error("Error al anular la cotización:", error);

            window.alert(
                error instanceof Error
                    ? error.message
                    : "No fue posible anular la cotización."
            );
        }
    };

    //#endregion

    //#region Formato de datos

    const formatoMoneda = (valor: number) => {

        return new Intl.NumberFormat("es-EC", {
            style: "currency",
            currency: "USD"
        }).format(valor || 0);
    };

    const formatoFecha = (fecha: string | null) => {

        if (!fecha) return "-";

        return new Date(fecha).toLocaleDateString("es-EC");
    };

    const obtenerClaseEstado = (estado: string) => {

        switch (estado?.toLowerCase()) {

            case "borrador":
                return "estado-borrador";

            case "aprobada":
                return "estado-aprobada";

            case "anulada":
                return "estado-anulada";

            case "convertida":
                return "estado-convertida";

            default:
                return "estado-default";
        }
    };

    //#endregion

    // ========================================================
    // Renderizado
    // ========================================================

    return (

        <div className="cotizaciones-container">

            {/* Encabezado */}

            <div className="cotizaciones-header">

                <div>
                    <h2>Cotizaciones</h2>
                    <p>Administración y seguimiento de cotizaciones</p>
                </div>

                <button
                    type="button"
                    className="btn-nueva-cotizacion"
                    onClick={nuevaCotizacion}
                >
                    <i className="bi bi-plus-lg me-2"></i>
                    Nueva cotización
                </button>

            </div>

            {/* Indicadores */}

            <div className="cotizaciones-indicadores">

                <div className="indicador-card">
                    <div className="indicador-icono icono-total">
                        <i className="bi bi-file-earmark-text"></i>
                    </div>
                    <div>
                        <span>Total cotizaciones</span>
                        <h3>{totalCotizaciones}</h3>
                    </div>
                </div>

                <div className="indicador-card">
                    <div className="indicador-icono icono-borrador">
                        <i className="bi bi-pencil-square"></i>
                    </div>
                    <div>
                        <span>Borradores</span>
                        <h3>{totalBorradores}</h3>
                    </div>
                </div>

                <div className="indicador-card">
                    <div className="indicador-icono icono-aprobada">
                        <i className="bi bi-check-circle"></i>
                    </div>
                    <div>
                        <span>Aprobadas</span>
                        <h3>{totalAprobadas}</h3>
                    </div>
                </div>

                <div className="indicador-card">
                    <div className="indicador-icono icono-anulada">
                        <i className="bi bi-x-circle"></i>
                    </div>
                    <div>
                        <span>Anuladas</span>
                        <h3>{totalAnuladas}</h3>
                    </div>
                </div>

            </div>

            {/* Panel principal */}

            <div className="cotizaciones-panel">

                <div className="cotizaciones-panel-header">

                    <div>
                        <h4>Listado de cotizaciones</h4>
                        <span>Consulta y administra tus cotizaciones</span>
                    </div>

                    <button
                        type="button"
                        className="btn-recargar"
                        onClick={() => void cargarCotizaciones()}
                        disabled={cargando}
                        title="Actualizar listado"
                    >
                        <i className="bi bi-arrow-clockwise"></i>
                    </button>

                </div>

                {/* Buscador y filtros */}

                <div className="cotizaciones-filtros">

                    <div className="buscador-cotizaciones">
                        <i className="bi bi-search"></i>

                        <input
                            type="text"
                            placeholder="Buscar por número, cliente o trabajo..."
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                        />
                    </div>

                    <select
                        value={filtroEstado}
                        onChange={(e) => setFiltroEstado(e.target.value)}
                    >
                        <option value="Todos">Todos los estados</option>
                        <option value="Borrador">Borrador</option>
                        <option value="Aprobada">Aprobada</option>
                        <option value="Anulada">Anulada</option>
                        <option value="Convertida">Convertida</option>
                    </select>

                </div>

                {/* Mensaje de error */}

                {error && (
                    <div className="alert alert-danger mx-3" role="alert">
                        <i className="bi bi-exclamation-triangle me-2"></i>
                        {error}

                        <button
                            type="button"
                            className="btn btn-sm btn-outline-danger ms-3"
                            onClick={() => void cargarCotizaciones()}
                        >
                            Reintentar
                        </button>
                    </div>
                )}

                {/* Tabla de cotizaciones */}

                <div className="table-responsive">

                    <table className="table tabla-cotizaciones">

                        <thead>
                            <tr>
                                <th>Número</th>
                                <th>Cliente</th>
                                <th>Título del trabajo</th>
                                <th>Fecha emisión</th>
                                <th>Vencimiento</th>
                                <th className="text-end">Total</th>
                                <th>Estado</th>
                                <th className="text-center">Acciones</th>
                            </tr>
                        </thead>

                        <tbody>

                            {cargando ? (

                                <tr>
                                    <td colSpan={8} className="text-center py-5">
                                        <div className="spinner-border text-primary"></div>
                                        <p className="mt-2 mb-0">
                                            Cargando cotizaciones...
                                        </p>
                                    </td>
                                </tr>

                            ) : error ? (

                                <tr>
                                    <td colSpan={8} className="text-center py-4">
                                        No se pudo cargar la información.
                                    </td>
                                </tr>

                            ) : cotizacionesFiltradas.length === 0 ? (

                                <tr>
                                    <td colSpan={8} className="text-center py-5">
                                        <i className="bi bi-inbox fs-2 text-secondary"></i>
                                        <p className="mt-2 mb-0">
                                            No se encontraron cotizaciones.
                                        </p>
                                    </td>
                                </tr>

                            ) : (

                                cotizacionesFiltradas.map((cotizacion) => (

                                    <tr key={cotizacion.id}>

                                        <td>
                                            <strong>{cotizacion.numero}</strong>
                                        </td>

                                        <td>{cotizacion.clienteNombre}</td>

                                        <td>
                                            {cotizacion.tituloTrabajo || "-"}
                                        </td>

                                        <td>
                                            {formatoFecha(cotizacion.fechaEmision)}
                                        </td>

                                        <td>
                                            {formatoFecha(cotizacion.fechaVencimiento)}
                                        </td>

                                        <td className="text-end fw-semibold">
                                            {formatoMoneda(cotizacion.total)}
                                        </td>

                                        <td>
                                            <span className={`estado-cotizacion ${obtenerClaseEstado(cotizacion.estado)}`}>
                                                {cotizacion.estado}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="acciones-cotizacion d-flex flex-wrap justify-content-center gap-2">

                                                {/* Ver */}

                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-primary"
                                                    title="Ver cotización"
                                                    onClick={() => verCotizacion(cotizacion.id)}
                                                >
                                                    <i className="bi bi-eye me-1"></i>
                                                    Ver
                                                </button>

                                                {/* Descargar PDF */}

                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-danger"
                                                    title="Descargar PDF"
                                                    onClick={() => void descargarPdf(cotizacion)}
                                                    disabled={descargandoId !== null}
                                                >
                                                    {descargandoId === cotizacion.id ? (
                                                        <>
                                                            <span className="spinner-border spinner-border-sm me-1"></span>
                                                            PDF...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <i className="bi bi-file-earmark-pdf me-1"></i>
                                                            PDF
                                                        </>
                                                    )}
                                                </button>

                                                {/* Acciones disponibles para borradores */}

                                                {cotizacion.estado?.toLowerCase() === "borrador" && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-warning"
                                                            title="Editar cotización"
                                                            onClick={() => editarCotizacion(cotizacion.id)}
                                                        >
                                                            <i className="bi bi-pencil me-1"></i>
                                                            Editar
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-secondary"
                                                            title="Anular cotización"
                                                            onClick={() => void anularCotizacion(cotizacion.id)}
                                                        >
                                                            <i className="bi bi-ban me-1"></i>
                                                            Anular
                                                        </button>
                                                    </>
                                                )}

                                            </div>
                                        </td>

                                    </tr>

                                ))

                            )}

                        </tbody>

                    </table>

                </div>

                {/* Pie del listado */}

                {!cargando && !error && (
                    <div className="cotizaciones-footer">
                        Mostrando {cotizacionesFiltradas.length} de {totalCotizaciones} cotizaciones
                    </div>
                )}

            </div>

        </div>
    );
}

export default CotizacionesPage;
