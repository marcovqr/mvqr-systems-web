
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import type { ClienteRespuestaDto } from "../../models/Cliente";
import type {
    CotizacionCrearDto,
    CotizacionDetalleCrearDto,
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
// Página para crear una nueva cotización
// ============================================================

function CotizacionNuevaPage() {

    const navigate = useNavigate();

    //#region Estados del formulario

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

    const [busquedas, setBusquedas] =
        useState<Record<number, string>>({});

    const [cargandoDatos, setCargandoDatos] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState("");

    //#endregion

    //#region Cargar clientes y productos

    useEffect(() => {

        const cargarDatos = async () => {

            try {

                setCargandoDatos(true);
                setError("");

                const token = localStorage.getItem("mvqr_token");

                if (!token) {
                    throw new Error(
                        "No existe una sesión activa. Inicie sesión nuevamente."
                    );
                }

                const [respuestaClientes, respuestaProductos] =
                    await Promise.all([
                        clientesService.listar(token),
                        productosService.listar()
                    ]);

                setClientes(
                    respuestaClientes.filter(cliente => cliente.estado)
                );

                setProductos(
                    respuestaProductos.filter(producto => producto.estado)
                );

            } catch (error) {

                setError(
                    error instanceof Error
                        ? error.message
                        : "No fue posible cargar la información del formulario."
                );

            } finally {

                setCargandoDatos(false);

            }
        };

        cargarDatos();

    }, []);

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

        setBusquedas(actuales => {

            const nuevasBusquedas: Record<number, string> = {};

            Object.entries(actuales).forEach(([clave, valor]) => {

                const posicion = Number(clave);

                if (posicion < indice) {
                    nuevasBusquedas[posicion] = valor;
                } else if (posicion > indice) {
                    nuevasBusquedas[posicion - 1] = valor;
                }

            });

            return nuevasBusquedas;
        });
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
            precioUnitario: 0,
            impuestoId: null,
            descuentoPorcentaje: 0
        });

        setBusquedas(actuales => ({
            ...actuales,
            [indice]: ""
        }));
    };

    const buscarCatalogo = (
        indice: number,
        texto: string
    ) => {

        setBusquedas(actuales => ({
            ...actuales,
            [indice]: texto
        }));

        actualizarDetalle(indice, {
            productoId: null,
            codigo: null,
            descripcion: texto,
            unidadMedida: "Unidad",
            precioUnitario: 0
        });
    };

    const obtenerResultados = (texto: string) => {

        const termino = texto.trim().toLowerCase();

        if (!termino) return [];

        return productos
            .filter(producto =>
                producto.codigo.toLowerCase().includes(termino) ||
                producto.nombre.toLowerCase().includes(termino) ||
                (producto.descripcion ?? "").toLowerCase().includes(termino) ||
                producto.nombreCategoria.toLowerCase().includes(termino)
            )
            .slice(0, 10);
    };

    const seleccionarProducto = (
        indice: number,
        producto: ProductoRespuestaDto
    ) => {

        actualizarDetalle(indice, {
            productoId: producto.id,
            codigo: producto.codigo,
            descripcion: producto.nombre,
            unidadMedida: producto.unidadMedida,
            precioUnitario: producto.precioVenta,
            impuestoId: null,
            descuentoPorcentaje: 0
        });

        setBusquedas(actuales => ({
            ...actuales,
            [indice]: `${producto.codigo} - ${producto.nombre}`
        }));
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

        if (detalles.length === 0) {
            setError("Agregue al menos una actividad, producto o servicio.");
            return false;
        }

        const detalleInvalido = detalles.some(detalle =>
            !detalle.descripcion.trim() ||
            (
                modalidad === "Desglosada" &&
                (detalle.cantidad <= 0 || detalle.precioUnitario < 0)
            )
        );

        if (detalleInvalido) {

            setError(
                modalidad === "Global"
                    ? "Todos los detalles deben tener una descripción."
                    : "Revise los detalles. La descripción es obligatoria y la cantidad debe ser mayor que cero."
            );

            return false;
        }

        setError("");
        return true;
    };

    //#endregion

    //#region Guardar cotización

    const manejarGuardar = async (event: FormEvent<HTMLFormElement>) => {

        event.preventDefault();

        if (!validarFormulario()) return;

        try {

            setGuardando(true);
            setError("");

            const datosCotizacion: CotizacionCrearDto = {

                clienteId: Number(clienteId),

                tituloTrabajo: tituloTrabajo.trim(),

                duracionEstimada: duracionEstimada.trim() || null,

                fechaVencimiento: fechaVencimiento || null,

                modalidad,

                precioGlobal: modalidad === "Global"
                    ? Number(precioGlobal)
                    : null,

                descuento: 0,

                observaciones: observaciones.trim() || null,

                condiciones: condiciones.trim() || null,

                notas: notas.trim() || null,

                detalles: detalles.map(detalle => ({

                    ...detalle,

                    productoId: detalle.productoId ?? null,

                    impuestoId: null,

                    // El backend exige una cantidad mayor que cero.
                    cantidad: modalidad === "Global"
                        ? 1
                        : detalle.cantidad,

                    // El precio de los detalles globales no se utiliza.
                    precioUnitario: modalidad === "Global"
                        ? 0
                        : detalle.precioUnitario,

                    descuentoPorcentaje: 0,

                    notas: detalle.notas || null

                }))
            };

            const respuesta = await cotizacionesService.crear(
                datosCotizacion
            );

            navigate(`/cotizaciones/${respuesta.id}`);

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "No fue posible guardar la cotización."
            );

        } finally {

            setGuardando(false);

        }
    };

    //#endregion

    //#region Renderizado

    return (

        <div className="cotizaciones-page">

            {/* Encabezado */}

            <div className="cotizaciones-heading">

                <div>
                    <h2>Nueva cotización</h2>
                    <p>Registra la información y los conceptos del trabajo.</p>
                </div>

                <button
                    type="button"
                    className="btn-cotizacion-secundario"
                    onClick={() => navigate("/cotizaciones")}
                    disabled={guardando}
                >
                    Volver
                </button>

            </div>

            {/* Error */}

            {error && (
                <div className="alert alert-danger" role="alert">
                    {error}
                </div>
            )}

            {cargandoDatos ? (

                <div className="cotizacion-cargando">
                    Cargando información...
                </div>

            ) : (

                <form onSubmit={manejarGuardar}>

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

                                {clientes.length === 0 && (
                                    <small>No existen clientes activos registrados.</small>
                                )}
                            </div>

                            <div className="cotizacion-field">
                                <label>Título del trabajo *</label>

                                <input
                                    type="text"
                                    value={tituloTrabajo}
                                    onChange={e => setTituloTrabajo(e.target.value)}
                                    placeholder="Ej. Remodelación de cocina"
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
                                    onChange={() => setModalidad("Global")}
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
                                    onChange={() => setModalidad("Desglosada")}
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
                                        placeholder="0.00"
                                        required
                                    />
                                </div>
                            </div>

                        )}

                    </section>

                    {/* Detalles: disponibles en ambas modalidades */}

                    <section className="cotizacion-form-card">

                        <div className="cotizacion-section-heading cotizacion-detalles-heading">

                            <div>
                                <h3>Detalle de la cotización</h3>
                                <p>
                                    Agrega las actividades, productos o servicios.
                                    {modalidad === "Global" &&
                                        " Los valores económicos de los detalles se enviarán en cero."
                                    }
                                </p>
                            </div>

                            <button
                                type="button"
                                className="btn-cotizacion-agregar"
                                onClick={agregarDetalle}
                            >
                                + Agregar detalle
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

                                {detalles.map((detalle, indice) => {

                                    const resultados = obtenerResultados(
                                        busquedas[indice] ?? ""
                                    );

                                    const mostrarBusqueda =
                                        detalle.tipoDetalle === "Producto" ||
                                        detalle.tipoDetalle === "Servicio";

                                    return (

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
                                                    aria-label={`Eliminar detalle ${indice + 1}`}
                                                >
                                                    Eliminar
                                                </button>

                                            </div>

                                            <div className="cotizacion-form-grid">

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

                                                {mostrarBusqueda && (

                                                    <div className="cotizacion-field cotizacion-field-full">

                                                        <label>
                                                            Buscar {detalle.tipoDetalle.toLowerCase()} en el catálogo
                                                        </label>

                                                        <input
                                                            type="text"
                                                            value={busquedas[indice] ?? ""}
                                                            onChange={e =>
                                                                buscarCatalogo(indice, e.target.value)
                                                            }
                                                            placeholder="Escribe el nombre o código..."
                                                            autoComplete="off"
                                                        />

                                                        {busquedas[indice]?.trim() &&
                                                            resultados.length > 0 &&
                                                            !detalle.productoId && (

                                                                <div className="list-group mt-2">

                                                                    {resultados.map(producto => (

                                                                        <button
                                                                            type="button"
                                                                            key={producto.id}
                                                                            className="list-group-item list-group-item-action text-start"
                                                                            onClick={() =>
                                                                                seleccionarProducto(indice, producto)
                                                                            }
                                                                        >

                                                                            <strong>
                                                                                {producto.codigo} - {producto.nombre}
                                                                            </strong>

                                                                            <small className="d-block text-muted">
                                                                                {producto.nombreCategoria} · {producto.unidadMedida} · {producto.descripcion || "Sin descripción"}
                                                                            </small>

                                                                        </button>

                                                                    ))}

                                                                </div>

                                                            )}

                                                        {busquedas[indice]?.trim() &&
                                                            resultados.length === 0 &&
                                                            !detalle.productoId && (

                                                                <small className="text-muted d-block mt-2">
                                                                    No se encontraron coincidencias en el catálogo.
                                                                    Puedes registrar la descripción manualmente.
                                                                </small>

                                                            )}

                                                        {detalle.productoId && (
                                                            <small className="text-success d-block mt-2">
                                                                Registro seleccionado del catálogo.
                                                            </small>
                                                        )}

                                                    </div>

                                                )}

                                                <div className="cotizacion-field cotizacion-field-full">
                                                    <label>Descripción *</label>

                                                    <input
                                                        type="text"
                                                        value={detalle.descripcion}
                                                        onChange={e => {
                                                            actualizarDetalle(indice, {
                                                                descripcion: e.target.value,
                                                                productoId: null,
                                                                codigo: null
                                                            });

                                                            setBusquedas(actuales => ({
                                                                ...actuales,
                                                                [indice]: ""
                                                            }));
                                                        }}
                                                        placeholder="Descripción del concepto"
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
                                                        placeholder="Ej. Unidad, m², hora"
                                                        maxLength={50}
                                                    />
                                                </div>

                                                <div className="cotizacion-field">
                                                    <label>Cantidad *</label>

                                                    <input
                                                        type="number"
                                                        min="0.01"
                                                        step="0.01"
                                                        value={modalidad === "Global" ? 1 : detalle.cantidad}
                                                        disabled={modalidad === "Global"}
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
                                                            value={modalidad === "Global" ? 0 : detalle.precioUnitario}
                                                            disabled={modalidad === "Global"}
                                                            onChange={e =>
                                                                actualizarDetalle(indice, {
                                                                    precioUnitario: Number(e.target.value)
                                                                })
                                                            }
                                                            required
                                                        />
                                                    </div>
                                                </div>

                                            </div>

                                        </div>
                                    );
                                })}

                            </div>

                        )}

                    </section>

                    {/* Información adicional */}

                    <section className="cotizacion-form-card">

                        <div className="cotizacion-section-heading">
                            <div>
                                <h3>Información adicional</h3>
                                <p>Agrega observaciones y condiciones para el cliente.</p>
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
                                    placeholder="Observaciones de la cotización..."
                                />
                            </div>

                            <div className="cotizacion-field cotizacion-field-full">
                                <label>Condiciones</label>

                                <textarea
                                    value={condiciones}
                                    onChange={e => setCondiciones(e.target.value)}
                                    rows={3}
                                    maxLength={1000}
                                    placeholder="Condiciones del trabajo..."
                                />
                            </div>

                            <div className="cotizacion-field cotizacion-field-full">
                                <label>Notas internas</label>

                                <textarea
                                    value={notas}
                                    onChange={e => setNotas(e.target.value)}
                                    rows={2}
                                    maxLength={1000}
                                    placeholder="Notas internas..."
                                />
                            </div>

                        </div>

                    </section>

                    {/* Acciones */}

                    <div className="cotizacion-form-actions">

                        <button
                            type="button"
                            className="btn-cotizacion-secundario"
                            onClick={() => navigate("/cotizaciones")}
                            disabled={guardando}
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            className="btn-cotizacion-guardar"
                            disabled={guardando || cargandoDatos}
                        >
                            {guardando
                                ? "Guardando..."
                                : "Guardar cotización"}
                        </button>

                    </div>

                </form>

            )}

        </div>
    );

    //#endregion
}

export default CotizacionNuevaPage;
