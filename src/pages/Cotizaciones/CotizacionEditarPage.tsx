
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router";
import type { ClienteRespuestaDto } from "../../models/Cliente";
import type {
    CotizacionActualizarDto,
    CotizacionDetalleCrearDto,
    CotizacionRespuestaDto,
    ModalidadCotizacion,
    TipoDetalleCotizacion
} from "../../models/Cotizacion";
import type { ProductoRespuestaDto } from "../../models/Producto";
import { clientesService } from "../../services/clientesService";
import { productosService } from "../../services/productosService";
import { cotizacionesService } from "../../services/cotizacionesService";
import "./cotizaciones.css";

// ============================================================
// MVQR SYSTEMS
// Página para editar una cotización existente
// ============================================================

function CotizacionEditarPage() {

    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();

    //#region Estados

    const [cotizacion, setCotizacion] =
        useState<CotizacionRespuestaDto | null>(null);

    const [clientes, setClientes] = useState<ClienteRespuestaDto[]>([]);
    const [productos, setProductos] = useState<ProductoRespuestaDto[]>([]);

    const [clienteId, setClienteId] = useState("");
    const [tituloTrabajo, setTituloTrabajo] = useState("");
    const [duracionEstimada, setDuracionEstimada] = useState("");
    const [fechaVencimiento, setFechaVencimiento] = useState("");

    const [modalidad, setModalidad] =
        useState<ModalidadCotizacion>("Desglosada");

    const [precioGlobal, setPrecioGlobal] = useState("");

    const [observaciones, setObservaciones] = useState("");
    const [condiciones, setCondiciones] = useState("");
    const [notas, setNotas] = useState("");

    const [detalles, setDetalles] =
        useState<CotizacionDetalleCrearDto[]>([]);

    const [cargandoDatos, setCargandoDatos] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState("");

    //#endregion

    //#region Cargar información

    useEffect(() => {

        const cargarInformacion = async () => {

            try {

                setCargandoDatos(true);
                setError("");

                if (!id || isNaN(Number(id))) {
                    throw new Error("El identificador de la cotización no es válido.");
                }

                const token = localStorage.getItem("mvqr_token");

                if (!token) {
                    throw new Error(
                        "No existe una sesión activa. Inicie sesión nuevamente."
                    );
                }

                const [
                    respuestaCotizacion,
                    respuestaClientes,
                    respuestaProductos
                ] = await Promise.all([
                    cotizacionesService.obtenerPorId(Number(id)),
                    clientesService.listar(token),
                    productosService.listar()
                ]);

                if (respuestaCotizacion.estado?.toLowerCase() !== "borrador") {
                    navigate(`/cotizaciones/${id}`, { replace: true });
                    return;
                }

                setCotizacion(respuestaCotizacion);

                setClientes(
                    respuestaClientes.filter(cliente => cliente.estado)
                );

                setProductos(
                    respuestaProductos.filter(producto => producto.estado)
                );

                // Cargar información general.
                setClienteId(String(respuestaCotizacion.clienteId));
                setTituloTrabajo(respuestaCotizacion.tituloTrabajo ?? "");
                setDuracionEstimada(respuestaCotizacion.duracionEstimada ?? "");
                setFechaVencimiento(
                    respuestaCotizacion.fechaVencimiento
                        ? respuestaCotizacion.fechaVencimiento.substring(0, 10)
                        : ""
                );

                setModalidad(respuestaCotizacion.modalidad);

                setPrecioGlobal(
                    respuestaCotizacion.precioGlobal !== null
                        ? String(respuestaCotizacion.precioGlobal)
                        : ""
                );

                setObservaciones(respuestaCotizacion.observaciones ?? "");
                setCondiciones(respuestaCotizacion.condiciones ?? "");
                setNotas(respuestaCotizacion.notas ?? "");

                // Convertir los detalles de respuesta al formato de edición.
                setDetalles(
                    respuestaCotizacion.detalles.map(detalle => ({
                        tipoDetalle: detalle.tipoDetalle,
                        productoId: detalle.productoId,
                        impuestoId: null,
                        codigo: detalle.codigo,
                        descripcion: detalle.descripcion,
                        unidadMedida: detalle.unidadMedida,
                        cantidad: detalle.cantidad,
                        precioUnitario: detalle.precioUnitario,
                        descuentoPorcentaje: 0,
                        notas: detalle.notas
                    }))
                );

            } catch (error) {

                console.error("Error al cargar cotización para edición:", error);

                setError(
                    error instanceof Error
                        ? error.message
                        : "No fue posible cargar la cotización."
                );

            } finally {

                setCargandoDatos(false);

            }
        };

        void cargarInformacion();

    }, [id, navigate]);

    //#endregion

    //#region Manejo de detalles

    const agregarDetalle = () => {

        const nuevoDetalle: CotizacionDetalleCrearDto = {
            tipoDetalle: "Actividad",
            productoId: null,
            impuestoId: null,
            codigo: null,
            descripcion: "",
            unidadMedida: "Unidad",
            cantidad: 1,
            precioUnitario: 0,
            descuentoPorcentaje: 0,
            notas: null
        };

        setDetalles(actuales => [...actuales, nuevoDetalle]);
    };

    const actualizarDetalle = (
        indice: number,
        cambios: Partial<CotizacionDetalleCrearDto>
    ) => {

        setDetalles(actuales =>
            actuales.map((detalle, posicion) =>
                posicion === indice
                    ? { ...detalle, ...cambios }
                    : detalle
            )
        );
    };

    const eliminarDetalle = (indice: number) => {

        setDetalles(actuales =>
            actuales.filter((_, posicion) => posicion !== indice)
        );
    };

    const cambiarTipoDetalle = (
        indice: number,
        tipo: TipoDetalleCotizacion
    ) => {

        actualizarDetalle(indice, {
            tipoDetalle: tipo,
            productoId: null,
            codigo: null,
            descripcion: "",
            unidadMedida: "Unidad",
            precioUnitario: 0
        });
    };

    const seleccionarProducto = (
        indice: number,
        productoIdSeleccionado: string
    ) => {

        const producto = productos.find(
            item => item.id === Number(productoIdSeleccionado)
        );

        if (!producto) {
            actualizarDetalle(indice, {
                productoId: null,
                codigo: null,
                descripcion: "",
                unidadMedida: "Unidad",
                precioUnitario: 0
            });

            return;
        }

        actualizarDetalle(indice, {
            productoId: producto.id,
            codigo: producto.codigo,
            descripcion: producto.nombre,
            unidadMedida: producto.unidadMedida,
            precioUnitario: producto.precioVenta,
            impuestoId: null,
            descuentoPorcentaje: 0
        });
    };

    //#endregion

    //#region Validaciones

    const validarFormulario = (): boolean => {

        if (!clienteId) {
            setError("Seleccione un cliente para la cotización.");
            return false;
        }

        if (!tituloTrabajo.trim()) {
            setError("Ingrese el título del trabajo.");
            return false;
        }

        if (modalidad === "Global") {

            if (!precioGlobal || Number(precioGlobal) <= 0) {
                setError("Ingrese un precio global mayor que cero.");
                return false;
            }

        }

        // Ambas modalidades deben conservar al menos una actividad o detalle.
        if (detalles.length === 0) {
            setError("Agregue al menos una actividad a la cotización.");
            return false;
        }

        const detalleInvalido = detalles.some(detalle =>
            !detalle.descripcion.trim() ||
            detalle.cantidad <= 0 ||
            detalle.precioUnitario < 0
        );

        if (detalleInvalido) {
            setError(
                "Revise los detalles. La descripción es obligatoria y la cantidad debe ser mayor que cero."
            );
            return false;
        }

        if (modalidad === "Desglosada") {
            const productoInvalido = detalles.some(detalle =>
                detalle.tipoDetalle === "Producto" &&
                !detalle.productoId
            );

            if (productoInvalido) {
                setError("Seleccione un producto para cada detalle de tipo Producto.");
                return false;
            }
        }

        setError("");
        return true;
    };

    //#endregion

    //#region Actualizar cotización

    const manejarActualizar = async (event: FormEvent<HTMLFormElement>) => {

        event.preventDefault();

        if (!validarFormulario() || !cotizacion) {
            return;
        }

        try {

            setGuardando(true);
            setError("");

            const datosCotizacion: CotizacionActualizarDto = {

                clienteId: Number(clienteId),

                tituloTrabajo: tituloTrabajo.trim(),

                duracionEstimada: duracionEstimada.trim() || null,

                fechaVencimiento: fechaVencimiento || null,

                modalidad,

                precioGlobal: modalidad === "Global"
                    ? Number(precioGlobal)
                    : null,

                // Se conserva el campo para compatibilidad futura.
                descuento: 0,

                observaciones: observaciones.trim() || null,

                condiciones: condiciones.trim() || null,

                notas: notas.trim() || null,

                // Siempre enviamos los detalles para no perder las actividades.
                detalles: detalles.map(detalle => ({
                    ...detalle,
                    tipoDetalle: modalidad === "Global"
                        ? "Actividad"
                        : detalle.tipoDetalle,
                    productoId: modalidad === "Global"
                        ? null
                        : detalle.productoId ?? null,
                    impuestoId: null,
                    cantidad: detalle.cantidad > 0 ? detalle.cantidad : 1,
                    precioUnitario: modalidad === "Global" ||
                        detalle.tipoDetalle === "Actividad"
                        ? 0
                        : detalle.precioUnitario,
                    descuentoPorcentaje: 0,
                    notas: detalle.notas || null
                }))
            };

            await cotizacionesService.actualizar(
                cotizacion.id,
                datosCotizacion
            );

            navigate(`/cotizaciones/${cotizacion.id}`);

        } catch (error) {

            console.error("Error al actualizar cotización:", error);

            setError(
                error instanceof Error
                    ? error.message
                    : "No fue posible actualizar la cotización."
            );

        } finally {

            setGuardando(false);

        }
    };

    //#endregion

    //#region Renderizado

    if (cargandoDatos) {

        return (
            <div className="cotizacion-cargando">
                Cargando información de la cotización...
            </div>
        );
    }

    if (error && !cotizacion) {

        return (
            <div className="container-fluid py-4">

                <div className="alert alert-danger" role="alert">
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    {error}
                </div>

                <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => navigate("/cotizaciones")}
                >
                    <i className="bi bi-arrow-left me-2"></i>
                    Volver a cotizaciones
                </button>

            </div>
        );
    }

    return (

        <div className="cotizaciones-page">

            {/* Encabezado */}

            <div className="cotizaciones-heading">

                <div>
                    <h2>Editar cotización</h2>
                    <p>
                        Modifica la información de la cotización {cotizacion?.numero}.
                    </p>
                </div>

                <button
                    type="button"
                    className="btn-cotizacion-secundario"
                    onClick={() => navigate(`/cotizaciones/${cotizacion?.id}`)}
                    disabled={guardando}
                >
                    <i className="bi bi-arrow-left me-2"></i>
                    Volver al detalle
                </button>

            </div>

            {/* Error */}

            {error && (
                <div className="alert alert-danger" role="alert">
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    {error}
                </div>
            )}

            <form onSubmit={manejarActualizar}>

                {/* Información general */}

                <section className="cotizacion-form-card">

                    <div className="cotizacion-section-heading">
                        <div>
                            <h3>Información general</h3>
                            <p>Datos principales de la cotización.</p>
                        </div>
                    </div>

                    <div className="cotizacion-form-grid">

                        <div className="cotizacion-field">
                            <label>Cliente *</label>

                            <select
                                value={clienteId}
                                onChange={e => setClienteId(e.target.value)}
                                required
                            >
                                <option value="">Seleccione un cliente</option>

                                {clientes.map(cliente => {

                                    const nombre = cliente.tipoCliente === "PersonaJuridica"
                                        ? cliente.razonSocial
                                        : `${cliente.nombres ?? ""} ${cliente.apellidos ?? ""}`.trim();

                                    return (
                                        <option
                                            key={cliente.id}
                                            value={cliente.id}
                                        >
                                            {nombre} - {cliente.identificacion}
                                        </option>
                                    );
                                })}

                            </select>
                        </div>

                        <div className="cotizacion-field">
                            <label>Título del trabajo *</label>

                            <input
                                type="text"
                                value={tituloTrabajo}
                                onChange={e => setTituloTrabajo(e.target.value)}
                                maxLength={200}
                                required
                            />
                        </div>

                        <div className="cotizacion-field">
                            <label>Duración estimada</label>

                            <input
                                type="text"
                                value={duracionEstimada}
                                onChange={e => setDuracionEstimada(e.target.value)}
                                placeholder="Ej. 15 días laborables"
                                maxLength={100}
                            />
                        </div>

                        <div className="cotizacion-field">
                            <label>Fecha de vencimiento</label>

                            <input
                                type="date"
                                value={fechaVencimiento}
                                onChange={e => setFechaVencimiento(e.target.value)}
                            />
                        </div>

                    </div>

                </section>

                {/* Modalidad */}

                <section className="cotizacion-form-card">

                    <div className="cotizacion-section-heading">
                        <div>
                            <h3>Modalidad de cotización</h3>
                            <p>Selecciona cómo deseas presentar el precio.</p>
                        </div>
                    </div>

                    <div className="cotizacion-modalidad-options">

                        <label className={
                            modalidad === "Global"
                                ? "cotizacion-modalidad-option selected"
                                : "cotizacion-modalidad-option"
                        }>

                            <input
                                type="radio"
                                name="modalidad"
                                value="Global"
                                checked={modalidad === "Global"}
                                onChange={() => {
                                    setModalidad("Global");
                                    setDetalles(actuales =>
                                        actuales.map(detalle => ({
                                            ...detalle,
                                            tipoDetalle: "Actividad",
                                            productoId: null,
                                            impuestoId: null,
                                            precioUnitario: 0,
                                            descuentoPorcentaje: 0,
                                            cantidad: detalle.cantidad > 0 ? detalle.cantidad : 1
                                        }))
                                    );
                                }}
                            />

                            <span>
                                <strong>Precio global</strong>
                                <small>Un único valor para todo el trabajo.</small>
                            </span>

                        </label>

                        <label className={
                            modalidad === "Desglosada"
                                ? "cotizacion-modalidad-option selected"
                                : "cotizacion-modalidad-option"
                        }>

                            <input
                                type="radio"
                                name="modalidad"
                                value="Desglosada"
                                checked={modalidad === "Desglosada"}
                                onChange={() => {
                                    setModalidad("Desglosada");
                                    setPrecioGlobal("");
                                }}
                            />

                            <span>
                                <strong>Precio desglosado</strong>
                                <small>Detalla actividades, productos y servicios.</small>
                            </span>

                        </label>

                    </div>

                    {modalidad === "Global" && (

                        <div className="cotizacion-field cotizacion-precio-global">
                            <label>Precio global *</label>

                            <div className="cotizacion-input-money">
                                <span>$</span>

                                <input
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    value={precioGlobal}
                                    onChange={e => setPrecioGlobal(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                    )}

                </section>

                {/* Detalles */}

                <section className="cotizacion-form-card">

                    <div className="cotizacion-section-heading cotizacion-detalles-heading">

                        <div>
                            <h3>Detalle de la cotización</h3>
                            <p>
                                {modalidad === "Global"
                                    ? "Registra las actividades incluidas en el precio global."
                                    : "Agrega o modifica actividades, productos y servicios."}
                            </p>
                        </div>

                        <button
                            type="button"
                            className="btn-cotizacion-agregar"
                            onClick={agregarDetalle}
                        >
                            <i className="bi bi-plus-lg me-1"></i>
                            Agregar detalle
                        </button>

                    </div>

                    {detalles.length === 0 ? (

                        <div className="cotizacion-detalles-vacio">
                            <strong>No hay detalles agregados</strong>
                            <span>
                                Utiliza el botón para agregar el primer concepto.
                            </span>
                        </div>

                    ) : (

                        <div className="cotizacion-detalles-lista">

                            {detalles.map((detalle, indice) => (

                                <div
                                    className="cotizacion-detalle-item"
                                    key={indice}
                                >

                                    <div className="cotizacion-detalle-top">

                                        <strong>Detalle {indice + 1}</strong>

                                        <button
                                            type="button"
                                            className="btn-cotizacion-eliminar"
                                            onClick={() => eliminarDetalle(indice)}
                                        >
                                            <i className="bi bi-trash me-1"></i>
                                            Eliminar
                                        </button>

                                    </div>

                                    <div className="cotizacion-form-grid">

                                        {modalidad === "Global" ? (
                                            <div className="cotizacion-field">
                                                <label>Tipo de detalle</label>
                                                <input type="text" value="Actividad" readOnly />
                                            </div>
                                        ) : (
                                            <div className="cotizacion-field">
                                                <label>Tipo de detalle *</label>

                                                <select
                                                    value={detalle.tipoDetalle}
                                                    onChange={e =>
                                                        cambiarTipoDetalle(
                                                            indice,
                                                            e.target.value as TipoDetalleCotizacion
                                                        )
                                                    }
                                                >
                                                    <option value="Actividad">Actividad</option>
                                                    <option value="Producto">Producto</option>
                                                    <option value="Servicio">Servicio</option>
                                                </select>
                                            </div>
                                        )}

                                        {modalidad === "Desglosada" &&
                                            detalle.tipoDetalle === "Producto" && (

                                                <div className="cotizacion-field">
                                                    <label>Producto *</label>

                                                    <select
                                                        value={detalle.productoId ?? ""}
                                                        onChange={e =>
                                                            seleccionarProducto(indice, e.target.value)
                                                        }
                                                        required
                                                    >
                                                        <option value="">
                                                            Seleccione un producto
                                                        </option>

                                                        {detalle.productoId !== null &&
                                                            !productos.some(p => p.id === detalle.productoId) && (
                                                                <option value={detalle.productoId}>
                                                                    {detalle.codigo ?? "Producto registrado"}
                                                                    {" - "}
                                                                    {detalle.descripcion}
                                                                </option>
                                                            )}

                                                        {productos.map(producto => (
                                                            <option
                                                                key={producto.id}
                                                                value={producto.id}
                                                            >
                                                                {producto.codigo} - {producto.nombre}
                                                            </option>
                                                        ))}

                                                    </select>
                                                </div>

                                            )}

                                        <div className="cotizacion-field cotizacion-field-full">
                                            <label>Descripción *</label>

                                            <input
                                                type="text"
                                                value={detalle.descripcion}
                                                onChange={e =>
                                                    actualizarDetalle(indice, {
                                                        descripcion: e.target.value
                                                    })
                                                }
                                                maxLength={500}
                                                required
                                            />
                                        </div>

                                        <div className="cotizacion-field">
                                            <label>Unidad de medida</label>

                                            <input
                                                type="text"
                                                value={detalle.unidadMedida ?? ""}
                                                onChange={e =>
                                                    actualizarDetalle(indice, {
                                                        unidadMedida: e.target.value
                                                    })
                                                }
                                                maxLength={50}
                                            />
                                        </div>

                                        {modalidad === "Desglosada" && (
                                            <>
                                                <div className="cotizacion-field">
                                                    <label>Cantidad *</label>

                                                    <input
                                                        type="number"
                                                        min="0.01"
                                                        step="0.01"
                                                        value={detalle.cantidad}
                                                        onChange={e =>
                                                            actualizarDetalle(indice, {
                                                                cantidad: Number(e.target.value)
                                                            })
                                                        }
                                                        required
                                                    />
                                                </div>

                                                <div className="cotizacion-field">
                                                    <label>Precio unitario *</label>

                                                    <div className="cotizacion-input-money">
                                                        <span>$</span>

                                                        <input
                                                            type="number"
                                                            min="0"
                                                            step="0.01"
                                                            value={detalle.precioUnitario}
                                                            onChange={e =>
                                                                actualizarDetalle(indice, {
                                                                    precioUnitario: Number(e.target.value)
                                                                })
                                                            }
                                                            required
                                                        />
                                                    </div>
                                                </div>
                                            </>
                                        )}

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </section>

                {/* Información adicional */}

                <section className="cotizacion-form-card">

                    <div className="cotizacion-section-heading">
                        <div>
                            <h3>Información adicional</h3>
                            <p>Observaciones y condiciones de la cotización.</p>
                        </div>
                    </div>

                    <div className="cotizacion-form-grid">

                        <div className="cotizacion-field cotizacion-field-full">
                            <label>Observaciones</label>

                            <textarea
                                value={observaciones}
                                onChange={e => setObservaciones(e.target.value)}
                                rows={3}
                                maxLength={1000}
                            />
                        </div>

                        <div className="cotizacion-field cotizacion-field-full">
                            <label>Condiciones</label>

                            <textarea
                                value={condiciones}
                                onChange={e => setCondiciones(e.target.value)}
                                rows={3}
                                maxLength={1000}
                            />
                        </div>

                        <div className="cotizacion-field cotizacion-field-full">
                            <label>Notas internas</label>

                            <textarea
                                value={notas}
                                onChange={e => setNotas(e.target.value)}
                                rows={2}
                                maxLength={1000}
                            />
                        </div>

                    </div>

                </section>

                {/* Acciones */}

                <div className="cotizacion-form-actions">

                    <button
                        type="button"
                        className="btn-cotizacion-secundario"
                        onClick={() => navigate(`/cotizaciones/${cotizacion?.id}`)}
                        disabled={guardando}
                    >
                        Cancelar
                    </button>

                    <button
                        type="submit"
                        className="btn-cotizacion-guardar"
                        disabled={guardando}
                    >
                        {guardando ? (
                            <>
                                <span className="spinner-border spinner-border-sm me-2"></span>
                                Actualizando...
                            </>
                        ) : (
                            <>
                                <i className="bi bi-check-lg me-2"></i>
                                Actualizar cotización
                            </>
                        )}
                    </button>

                </div>

            </form>

        </div>
    );

    //#endregion
}

export default CotizacionEditarPage;
