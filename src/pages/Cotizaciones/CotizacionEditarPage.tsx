
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router";
import type { ClienteRespuestaDto } from "../../models/Cliente";
import type {
    CotizacionActualizarDto,
    CotizacionDetalleCrearDto,
    CotizacionRespuestaDto,
    ModalidadCotizacion
} from "../../models/Cotizacion";
import type {
    ProductoRespuestaDto,
    ProductoCrearDto,
    CategoriaProductoRespuestaDto
} from "../../models/Producto";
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
    const [busquedaCliente, setBusquedaCliente] = useState("");
    const [mostrarClientes, setMostrarClientes] = useState(false);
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

    // Estados independientes para los buscadores del catálogo.
    const [busquedasCatalogo, setBusquedasCatalogo] =
        useState<Record<number, string>>({});
    const [mostrarCatalogo, setMostrarCatalogo] =
        useState<Record<number, boolean>>({});

    // Estados para crear elementos del catálogo desde la cotización.
    const [mostrarModalCatalogo, setMostrarModalCatalogo] = useState(false);
    const [categoriasCatalogo, setCategoriasCatalogo] =
        useState<CategoriaProductoRespuestaDto[]>([]);
    const [indiceDetalleCatalogo, setIndiceDetalleCatalogo] =
        useState<number | null>(null);
    const [categoriaCatalogoId, setCategoriaCatalogoId] = useState(0);
    const [nombreCatalogo, setNombreCatalogo] = useState("");
    const [descripcionCatalogo, setDescripcionCatalogo] = useState("");
    const [unidadCatalogo, setUnidadCatalogo] = useState("Unidad");
    const [precioCatalogo, setPrecioCatalogo] = useState("0");
    const [costoCatalogo, setCostoCatalogo] = useState("0");
    const [guardandoCatalogo, setGuardandoCatalogo] = useState(false);
    const [errorCatalogo, setErrorCatalogo] = useState("");

    const [cargandoDatos, setCargandoDatos] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState("");

    //#endregion

    //#region Buscador de clientes

    // Normaliza el texto para buscar sin distinguir mayúsculas ni tildes.
    const normalizarTexto = (valor: string): string => {
        return valor
            .toLocaleLowerCase("es")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim();
    };

    // Obtiene el nombre que se mostrará para cada cliente.
    const obtenerNombreCliente = (cliente: ClienteRespuestaDto): string => {
        return cliente.tipoCliente === "PersonaJuridica"
            ? (cliente.razonSocial ?? '')
            : `${cliente.nombres ?? ""} ${cliente.apellidos ?? ""}`.trim();
    };

    // Filtra clientes por nombre, apellido, razón social o identificación.
    const clientesFiltrados = clientes.filter(cliente => {
        const textoCliente = normalizarTexto(
            `${obtenerNombreCliente(cliente)} ${cliente.identificacion ?? ""}`
        );

        return textoCliente.includes(normalizarTexto(busquedaCliente));
    });

    // Selecciona el cliente y conserva su identificador real.
    const seleccionarCliente = (cliente: ClienteRespuestaDto) => {
        setClienteId(String(cliente.id));
        setBusquedaCliente(
            `${obtenerNombreCliente(cliente)} - ${cliente.identificacion}`
        );
        setMostrarClientes(false);
    };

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

                const clienteSeleccionado = respuestaClientes.find(
                    cliente => cliente.id === respuestaCotizacion.clienteId
                );

                if (clienteSeleccionado) {
                    const nombreCliente = clienteSeleccionado.tipoCliente === "PersonaJuridica"
                        ? clienteSeleccionado.razonSocial
                        : `${clienteSeleccionado.nombres ?? ""} ${clienteSeleccionado.apellidos ?? ""}`.trim();

                    setBusquedaCliente(
                        `${nombreCliente} - ${clienteSeleccionado.identificacion}`
                    );
                }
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

                // Inicializa el texto visible de los buscadores con el código y nombre.
                const busquedasIniciales: Record<number, string> = {};
                respuestaCotizacion.detalles.forEach((detalle, indice) => {
                    busquedasIniciales[indice] = detalle.productoId
                        ? `${detalle.codigo ?? ""} - ${detalle.descripcion}`.trim()
                        : detalle.descripcion ?? "";
                });
                setBusquedasCatalogo(busquedasIniciales);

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

    const agregarDetalle = (tipo: "Actividad" | "Producto" | "Servicio") => {

        const nuevoDetalle: CotizacionDetalleCrearDto = {
            tipoDetalle: tipo,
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

        const nuevoIndice = detalles.length;
        setBusquedasCatalogo(actuales => ({ ...actuales, [nuevoIndice]: "" }));
        setMostrarCatalogo(actuales => ({ ...actuales, [nuevoIndice]: false }));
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

        setDetalles(actuales => actuales.filter((_, posicion) => posicion !== indice));

        setBusquedasCatalogo(actuales => {
            const nuevas: Record<number, string> = {};
            Object.entries(actuales).forEach(([clave, valor]) => {
                const posicion = Number(clave);
                if (posicion < indice) nuevas[posicion] = valor;
                if (posicion > indice) nuevas[posicion - 1] = valor;
            });
            return nuevas;
        });

        setMostrarCatalogo(actuales => {
            const nuevos: Record<number, boolean> = {};
            Object.entries(actuales).forEach(([clave, valor]) => {
                const posicion = Number(clave);
                if (posicion < indice) nuevos[posicion] = valor;
                if (posicion > indice) nuevos[posicion - 1] = valor;
            });
            return nuevos;
        });
    };

    const obtenerCategoriaDetalle = (
        tipo: "Actividad" | "Producto" | "Servicio"
    ): "Materiales" | "Servicios" | "Actividades" => {
        if (tipo === "Producto") return "Materiales";
        if (tipo === "Servicio") return "Servicios";
        return "Actividades";
    };

    const obtenerProductosPorCategoria = (
        categoria: "Materiales" | "Servicios" | "Actividades"
    ): ProductoRespuestaDto[] => productos.filter(producto =>
        normalizarTexto(producto.nombreCategoria ?? "") === normalizarTexto(categoria)
    );

    const obtenerProductosFiltrados = (
        categoria: "Materiales" | "Servicios" | "Actividades",
        busqueda: string
    ): ProductoRespuestaDto[] => {
        const texto = normalizarTexto(busqueda);
        return obtenerProductosPorCategoria(categoria)
            .filter(producto => normalizarTexto(
                `${producto.codigo} ${producto.nombre} ${producto.descripcion ?? ""}`
            ).includes(texto))
            .slice(0, 10);
    };

    const actualizarBusquedaCatalogo = (indice: number, valor: string) => {
        setBusquedasCatalogo(actuales => ({ ...actuales, [indice]: valor }));
        setMostrarCatalogo(actuales => ({ ...actuales, [indice]: true }));
        actualizarDetalle(indice, {
            productoId: null,
            codigo: null,
            descripcion: valor,
            unidadMedida: "Unidad",
            cantidad: 1,
            precioUnitario: 0
        });
    };

    const seleccionarProductoCatalogo = (
        indice: number,
        producto: ProductoRespuestaDto
    ) => {
        actualizarDetalle(indice, {
            productoId: producto.id,
            codigo: producto.codigo,
            descripcion: producto.nombre,
            unidadMedida: producto.unidadMedida,
            cantidad: 1,
            precioUnitario: producto.precioVenta,
            impuestoId: null,
            descuentoPorcentaje: 0
        });
        setBusquedasCatalogo(actuales => ({
            ...actuales,
            [indice]: `${producto.codigo} - ${producto.nombre}`
        }));
        setMostrarCatalogo(actuales => ({ ...actuales, [indice]: false }));
    };

    const abrirModalCatalogo = async (indice: number) => {
        try {
            setErrorCatalogo("");
            const detalle = detalles[indice];
            if (!detalle) return;

            const categorias = await productosService.listarCategorias();
            setCategoriasCatalogo(categorias.filter(categoria => categoria.estado));

            const nombreCategoria = obtenerCategoriaDetalle(detalle.tipoDetalle);
            const categoria = categorias.find(categoria =>
                categoria.estado &&
                normalizarTexto(categoria.nombre) === normalizarTexto(nombreCategoria)
            );

            if (!categoria) {
                setError(`No se encontró la categoría ${nombreCategoria}.`);
                return;
            }

            setIndiceDetalleCatalogo(indice);
            setCategoriaCatalogoId(categoria.id);
            setNombreCatalogo(detalle.descripcion.trim());
            setDescripcionCatalogo("");
            setUnidadCatalogo(detalle.unidadMedida || "Unidad");
            setPrecioCatalogo(String(detalle.precioUnitario ?? 0));
            setCostoCatalogo("0");
            setMostrarModalCatalogo(true);
        } catch (error) {
            setError(error instanceof Error
                ? error.message
                : "No fue posible cargar las categorías del catálogo.");
        }
    };

    const guardarElementoCatalogo = async () => {
        if (indiceDetalleCatalogo === null) return;
        if (!nombreCatalogo.trim()) {
            setErrorCatalogo("Ingrese el nombre del elemento.");
            return;
        }
        if (!unidadCatalogo.trim()) {
            setErrorCatalogo("Ingrese la unidad de medida.");
            return;
        }

        const precio = Number(precioCatalogo);
        const costo = Number(costoCatalogo);
        if (!Number.isFinite(precio) || precio < 0) {
            setErrorCatalogo("Ingrese un precio de venta válido.");
            return;
        }
        if (!Number.isFinite(costo) || costo < 0) {
            setErrorCatalogo("Ingrese un costo referencial válido.");
            return;
        }

        try {
            setGuardandoCatalogo(true);
            setErrorCatalogo("");

            const datos: ProductoCrearDto = {
                categoriaProductoId: categoriaCatalogoId,
                nombre: nombreCatalogo.trim(),
                descripcion: descripcionCatalogo.trim(),
                unidadMedida: unidadCatalogo.trim(),
                precioVenta: precio,
                costoReferencial: costo,
                imagenUrl: ""
            };

            const nuevoProducto = await productosService.crear(datos);
            setProductos(actuales => [...actuales, nuevoProducto]);
            seleccionarProductoCatalogo(indiceDetalleCatalogo, nuevoProducto);

            setMostrarModalCatalogo(false);
            setIndiceDetalleCatalogo(null);
            setNombreCatalogo("");
            setDescripcionCatalogo("");
            setUnidadCatalogo("Unidad");
            setPrecioCatalogo("0");
            setCostoCatalogo("0");
        } catch (error) {
            setErrorCatalogo(error instanceof Error
                ? error.message
                : "No fue posible guardar el elemento en el catálogo.");
        } finally {
            setGuardandoCatalogo(false);
        }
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

        const detalleInvalido = detalles.some(detalle => {
            if (!detalle.descripcion.trim()) return true;

            if (modalidad === "Global") {
                return false;
            }

            return !(detalle.unidadMedida ?? "").trim() ||
                detalle.cantidad <= 0 || detalle.precioUnitario < 0;
        });

        if (detalleInvalido) {
            setError(
                "Revise los detalles. La descripción es obligatoria; productos y servicios requieren cantidad mayor que cero y precio no negativo."
            );
            return false;
        }

        if (modalidad === "Desglosada") {
            const productoInvalido = detalles.some(detalle =>
                detalle.tipoDetalle === "Producto" && !detalle.productoId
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
                    cantidad: modalidad === "Global" ? 1 : detalle.cantidad,
                    precioUnitario: modalidad === "Global" ? 0 : detalle.precioUnitario,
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

            <style>{`
                .cotizacion-catalogo-buscador { position: relative; }
                .cotizacion-catalogo-resultados {
                    position: absolute; top: 100%; left: 0; right: 0; z-index: 1000;
                    max-height: 280px; overflow-y: auto; background: #fff;
                    border: 1px solid #dee2e6; border-radius: 8px;
                    box-shadow: 0 4px 12px rgba(0,0,0,.12); margin-top: 4px;
                }
                .cotizacion-catalogo-resultado {
                    display: flex; flex-direction: column; width: 100%; padding: 10px 14px;
                    border: 0; border-bottom: 1px solid #eee; background: #fff;
                    text-align: left; cursor: pointer;
                }
                .cotizacion-catalogo-resultado:hover { background: #f3f6fa; }
                .cotizacion-catalogo-resultado strong { color: #263445; font-size: 14px; }
                .cotizacion-catalogo-resultado small { color: #6c757d; font-size: 12px; }
                .cotizacion-catalogo-sin-resultados { padding: 12px; color: #6c757d; font-size: 13px; }
            `}</style>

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

                        <div className="cotizacion-field cotizacion-cliente-buscador">
                            <label>Cliente *</label>

                            <input
                                type="text"
                                value={busquedaCliente}
                                onChange={e => {
                                    setBusquedaCliente(e.target.value);
                                    setClienteId("");
                                    setMostrarClientes(true);
                                }}
                                onFocus={() => setMostrarClientes(true)}
                                placeholder="Escriba el nombre, apellido o identificación..."
                                autoComplete="off"
                                required
                            />

                            {mostrarClientes && busquedaCliente.trim().length > 0 && (
                                <div className="cotizacion-clientes-resultados">

                                    {clientesFiltrados.length > 0 ? (

                                        clientesFiltrados.slice(0, 10).map(cliente => (

                                            <button
                                                key={cliente.id}
                                                type="button"
                                                className="cotizacion-cliente-resultado"
                                                onMouseDown={e => e.preventDefault()}
                                                onClick={() => seleccionarCliente(cliente)}
                                            >
                                                <strong>
                                                    {obtenerNombreCliente(cliente)}
                                                </strong>

                                                <small>
                                                    {cliente.identificacion}
                                                </small>
                                            </button>

                                        ))

                                    ) : (

                                        <div className="cotizacion-clientes-sin-resultados">
                                            No se encontraron clientes.
                                        </div>

                                    )}

                                </div>
                            )}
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

                        <div className="d-flex flex-wrap gap-2">
                            <button
                                type="button"
                                className="btn-cotizacion-agregar"
                                onClick={() => agregarDetalle("Actividad")}
                            >
                                <i className="bi bi-plus-lg me-1"></i>
                                Agregar actividad
                            </button>

                            {modalidad === "Desglosada" && (
                                <>
                                    <button
                                        type="button"
                                        className="btn-cotizacion-agregar"
                                        onClick={() => agregarDetalle("Producto")}
                                    >
                                        <i className="bi bi-box-seam me-1"></i>
                                        Agregar producto
                                    </button>
                                    <button
                                        type="button"
                                        className="btn-cotizacion-agregar"
                                        onClick={() => agregarDetalle("Servicio")}
                                    >
                                        <i className="bi bi-tools me-1"></i>
                                        Agregar servicio
                                    </button>
                                </>
                            )}
                        </div>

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

                                        <div className="cotizacion-field">
                                            <label>Tipo</label>
                                            <input
                                                type="text"
                                                value={modalidad === "Global" ? "Actividad" : detalle.tipoDetalle}
                                                readOnly
                                            />
                                        </div>

                                        {modalidad === "Desglosada" && (
                                            <div className="cotizacion-field cotizacion-field-full cotizacion-catalogo-buscador">
                                                <label>
                                                    {detalle.tipoDetalle === "Producto"
                                                        ? "Buscar material en el catálogo"
                                                        : detalle.tipoDetalle === "Servicio"
                                                            ? "Buscar servicio en el catálogo"
                                                            : "Buscar actividad en el catálogo (opcional)"}
                                                </label>

                                                <input
                                                    type="text"
                                                    value={busquedasCatalogo[indice] ?? ""}
                                                    onChange={e => actualizarBusquedaCatalogo(indice, e.target.value)}
                                                    onFocus={() => setMostrarCatalogo(actuales => ({ ...actuales, [indice]: true }))}
                                                    onBlur={() => window.setTimeout(() => setMostrarCatalogo(actuales => ({ ...actuales, [indice]: false })), 150)}
                                                    placeholder="Escriba el código o nombre para buscar..."
                                                    autoComplete="off"
                                                />

                                                <div className="mt-2">
                                                    <button
                                                        type="button"
                                                        className="btn btn-outline-primary btn-sm"
                                                        onMouseDown={e => e.preventDefault()}
                                                        onClick={() => abrirModalCatalogo(indice)}
                                                    >
                                                        <i className="bi bi-plus-circle me-1"></i>
                                                        Crear en catálogo
                                                    </button>
                                                </div>

                                                {mostrarCatalogo[indice] && (busquedasCatalogo[indice] ?? "").trim().length > 0 && (
                                                    <div className="cotizacion-catalogo-resultados">
                                                        {obtenerProductosFiltrados(
                                                            obtenerCategoriaDetalle(detalle.tipoDetalle),
                                                            busquedasCatalogo[indice] ?? ""
                                                        ).length > 0 ? (
                                                            obtenerProductosFiltrados(
                                                                obtenerCategoriaDetalle(detalle.tipoDetalle),
                                                                busquedasCatalogo[indice] ?? ""
                                                            ).map(producto => (
                                                                <button
                                                                    key={producto.id}
                                                                    type="button"
                                                                    className="cotizacion-catalogo-resultado"
                                                                    onMouseDown={e => e.preventDefault()}
                                                                    onClick={() => seleccionarProductoCatalogo(indice, producto)}
                                                                >
                                                                    <strong>{producto.codigo} - {producto.nombre}</strong>
                                                                    <small>{producto.unidadMedida} · ${producto.precioVenta.toFixed(2)}</small>
                                                                </button>
                                                            ))
                                                        ) : (
                                                            <div className="cotizacion-catalogo-sin-resultados">
                                                                No se encontraron registros en {obtenerCategoriaDetalle(detalle.tipoDetalle)}.
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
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

                                        {modalidad === "Desglosada" && (
                                            <>
                                                <div className="cotizacion-field">
                                                    <label>Unidad de medida</label>
                                                    <input
                                                        type="text"
                                                        value={detalle.unidadMedida ?? ""}
                                                        onChange={e => actualizarDetalle(indice, { unidadMedida: e.target.value })}
                                                        maxLength={50}
                                                    />
                                                </div>

                                                <div className="cotizacion-field">
                                                    <label>Cantidad *</label>
                                                    <input
                                                        type="number"
                                                        min="0.01"
                                                        step="0.01"
                                                        value={detalle.cantidad}
                                                        onChange={e => actualizarDetalle(indice, { cantidad: Number(e.target.value) })}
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
                                                            onChange={e => actualizarDetalle(indice, { precioUnitario: Number(e.target.value) })}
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

            {/* Modal para crear elementos del catálogo */}
            {mostrarModalCatalogo && (
                <div className="modal d-block" tabIndex={-1} style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">Crear elemento en catálogo</h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    disabled={guardandoCatalogo}
                                    onClick={() => setMostrarModalCatalogo(false)}
                                />
                            </div>
                            <div className="modal-body">
                                {errorCatalogo && <div className="alert alert-danger">{errorCatalogo}</div>}
                                <div className="mb-3">
                                    <label className="form-label">Categoría</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={categoriasCatalogo.find(categoria => categoria.id === categoriaCatalogoId)?.nombre ?? ""}
                                        readOnly
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Nombre *</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={nombreCatalogo}
                                        onChange={e => setNombreCatalogo(e.target.value)}
                                        maxLength={200}
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Descripción</label>
                                    <textarea
                                        className="form-control"
                                        value={descripcionCatalogo}
                                        onChange={e => setDescripcionCatalogo(e.target.value)}
                                        maxLength={1000}
                                        rows={2}
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Unidad de medida *</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={unidadCatalogo}
                                        onChange={e => setUnidadCatalogo(e.target.value)}
                                        maxLength={30}
                                    />
                                </div>
                                <div className="row">
                                    <div className="col-md-6 mb-3">
                                        <label className="form-label">Precio de venta</label>
                                        <input
                                            type="number"
                                            className="form-control"
                                            min="0"
                                            step="0.01"
                                            value={precioCatalogo}
                                            onChange={e => setPrecioCatalogo(e.target.value)}
                                        />
                                    </div>
                                    <div className="col-md-6 mb-3">
                                        <label className="form-label">Costo referencial</label>
                                        <input
                                            type="number"
                                            className="form-control"
                                            min="0"
                                            step="0.01"
                                            value={costoCatalogo}
                                            onChange={e => setCostoCatalogo(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <small className="text-muted">El código será generado automáticamente.</small>
                            </div>
                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    disabled={guardandoCatalogo}
                                    onClick={() => setMostrarModalCatalogo(false)}
                                >Cancelar</button>
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    disabled={guardandoCatalogo}
                                    onClick={guardarElementoCatalogo}
                                >{guardandoCatalogo ? "Guardando..." : "Guardar en catálogo"}</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );

    //#endregion
}

export default CotizacionEditarPage;
