import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import type { ClienteRespuestaDto } from "../../models/Cliente";
import type {
    CotizacionCrearDto,
    CotizacionDetalleCrearDto,
    ModalidadCotizacion,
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
// Página para crear una nueva cotización
// ============================================================

function CotizacionNuevaPage() {

    const navigate = useNavigate();

    //#region Estados del formulario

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

    const [cargandoDatos, setCargandoDatos] = useState(true);
    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState("");

    //#region Estados para crear elementos del catálogo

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

    //#endregion

    //#endregion

    //#region Funciones generales

    // Normaliza el texto para buscar sin distinguir mayúsculas ni tildes.
    const normalizarTexto = (valor: string): string => {
        return valor
            .toLocaleLowerCase("es")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .trim();
    };

    //#endregion

    //#region Buscador de clientes

    // Obtiene el nombre que se mostrará para cada cliente.
    const obtenerNombreCliente = (cliente: ClienteRespuestaDto): string => {
        return cliente.tipoCliente === "PersonaJuridica"
            ? (cliente.razonSocial ?? "")
            : `${cliente.nombres ?? ""} ${cliente.apellidos ?? ""}`.trim();
    };

    // Filtra por nombre, apellido o identificación.
    const clientesFiltrados = clientes.filter(cliente => {
        const textoCliente = normalizarTexto(
            `${obtenerNombreCliente(cliente)} ${cliente.identificacion ?? ""}`
        );

        return textoCliente.includes(normalizarTexto(busquedaCliente));
    });

    // Guarda el ID real del cliente seleccionado.
    const seleccionarCliente = (cliente: ClienteRespuestaDto) => {
        setClienteId(String(cliente.id));

        setBusquedaCliente(
            `${obtenerNombreCliente(cliente)} - ${cliente.identificacion}`
        );

        setMostrarClientes(false);
    };

    //#endregion

    //#region Buscador del catálogo por categoría

    // Obtiene los registros activos de una categoría.
    const obtenerProductosPorCategoria = (
        categoria: "Materiales" | "Servicios" | "Actividades"
    ): ProductoRespuestaDto[] => {

        const categoriaBuscada = normalizarTexto(categoria);

        return productos.filter(producto =>
            normalizarTexto(producto.nombreCategoria ?? "") === categoriaBuscada
        );
    };

    // Busca por código, nombre o descripción dentro de una categoría.
    const obtenerProductosFiltrados = (
        categoria: "Materiales" | "Servicios" | "Actividades",
        busqueda: string
    ): ProductoRespuestaDto[] => {

        const texto = normalizarTexto(busqueda);

        return obtenerProductosPorCategoria(categoria)
            .filter(producto => {

                const datosProducto = normalizarTexto(
                    `${producto.codigo} ${producto.nombre} ${producto.descripcion ?? ""}`
                );

                return datosProducto.includes(texto);
            })
            .slice(0, 10);
    };

    // Relaciona cada tipo de detalle con su categoría.
    const obtenerCategoriaDetalle = (
        tipo: "Actividad" | "Producto" | "Servicio"
    ): "Materiales" | "Servicios" | "Actividades" => {

        if (tipo === "Producto") return "Materiales";
        if (tipo === "Servicio") return "Servicios";

        return "Actividades";
    };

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

    // Agrega un detalle según el botón utilizado.
    const agregarDetalle = (
        tipo: "Actividad" | "Producto" | "Servicio"
    ) => {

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

        setBusquedasCatalogo(actuales => ({
            ...actuales,
            [nuevoIndice]: ""
        }));

        setMostrarCatalogo(actuales => ({
            ...actuales,
            [nuevoIndice]: false
        }));

        setDetalles(actuales => [...actuales, nuevoDetalle]);
    };

    // Actualiza los datos de un detalle.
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

    // Actualiza el texto del buscador y permite conceptos manuales.
    const actualizarBusquedaCatalogo = (
        indice: number,
        valor: string
    ) => {

        setBusquedasCatalogo(actuales => ({
            ...actuales,
            [indice]: valor
        }));

        setMostrarCatalogo(actuales => ({
            ...actuales,
            [indice]: true
        }));

        // Al modificar la búsqueda se elimina la selección anterior.
        actualizarDetalle(indice, {
            productoId: null,
            codigo: null,
            descripcion: valor,
            unidadMedida: "Unidad",
            cantidad: 1,
            precioUnitario: 0
        });
    };

    // Selecciona un registro del catálogo y completa el detalle.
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

        setMostrarCatalogo(actuales => ({
            ...actuales,
            [indice]: false
        }));
    };

    // Elimina un detalle y reorganiza los índices de los buscadores.
    const eliminarDetalle = (indice: number) => {

        setDetalles(actuales =>
            actuales.filter((_, posicion) => posicion !== indice)
        );

        setBusquedasCatalogo(actuales => {

            const nuevas: Record<number, string> = {};

            Object.entries(actuales).forEach(([clave, valor]) => {

                const posicion = Number(clave);

                if (posicion < indice) {
                    nuevas[posicion] = valor;
                }

                if (posicion > indice) {
                    nuevas[posicion - 1] = valor;
                }
            });

            return nuevas;
        });

        setMostrarCatalogo(actuales => {

            const nuevos: Record<number, boolean> = {};

            Object.entries(actuales).forEach(([clave, valor]) => {

                const posicion = Number(clave);

                if (posicion < indice) {
                    nuevos[posicion] = valor;
                }

                if (posicion > indice) {
                    nuevos[posicion - 1] = valor;
                }
            });

            return nuevos;
        });
    };

    //#endregion

    //#region Crear elementos desde la cotización

    // Abre el formulario y determina la categoría según el tipo de detalle.
    const abrirModalCatalogo = async (indice: number) => {

        try {

            setErrorCatalogo("");

            const detalle = detalles[indice];

            if (!detalle) return;

            // Obtiene las categorías disponibles en la empresa.
            const categorias = await productosService.listarCategorias();

            setCategoriasCatalogo(categorias.filter(categoria => categoria.estado));

            // Relaciona el tipo de detalle con su categoría correspondiente.
            const nombreCategoria = obtenerCategoriaDetalle(detalle.tipoDetalle);

            const categoria = categorias.find(categoria =>
                categoria.estado &&
                normalizarTexto(categoria.nombre) === normalizarTexto(nombreCategoria)
            );

            if (!categoria) {
                setError("No se encontró la categoría " + nombreCategoria + ".");
                return;
            }

            setIndiceDetalleCatalogo(indice);
            setCategoriaCatalogoId(categoria.id);

            // Aprovecha los datos que el usuario ya escribió en el detalle.
            setNombreCatalogo(detalle.descripcion.trim());
            setDescripcionCatalogo("");
            setUnidadCatalogo(detalle.unidadMedida || "Unidad");
            setPrecioCatalogo(String(detalle.precioUnitario ?? 0));
            setCostoCatalogo("0");

            setMostrarModalCatalogo(true);

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "No fue posible cargar las categorías del catálogo."
            );

        }
    };

    // Registra el elemento y lo selecciona automáticamente en la cotización.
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

            // El backend genera el código y devuelve el registro creado.
            const nuevoProducto = await productosService.crear(datos);

            // Incorpora el nuevo registro al catálogo local.
            setProductos(actuales => [...actuales, nuevoProducto]);

            // Selecciona el nuevo elemento en el detalle correspondiente.
            seleccionarProductoCatalogo(indiceDetalleCatalogo, nuevoProducto);

            // Limpia y cierra el formulario.
            setMostrarModalCatalogo(false);
            setIndiceDetalleCatalogo(null);
            setNombreCatalogo("");
            setDescripcionCatalogo("");
            setUnidadCatalogo("Unidad");
            setPrecioCatalogo("0");
            setCostoCatalogo("0");

        } catch (error) {

            setErrorCatalogo(
                error instanceof Error
                    ? error.message
                    : "No fue posible guardar el elemento en el catálogo."
            );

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

            if (detalles.length === 0) {
                setError(
                    "Agregue al menos una actividad a la cotización global."
                );
                return false;
            }

            const actividadInvalida = detalles.some(detalle =>
                !detalle.descripcion.trim()
            );

            if (actividadInvalida) {
                setError("Ingrese la descripción de todas las actividades.");
                return false;
            }

        } else {

            if (detalles.length === 0) {
                setError("Agregue al menos un detalle a la cotización.");
                return false;
            }

            const detalleInvalido = detalles.some(detalle =>
                !detalle.descripcion.trim() ||
                !(detalle.unidadMedida ?? "").trim() ||
                detalle.cantidad <= 0 ||
                detalle.precioUnitario < 0 ||
                (detalle.tipoDetalle === "Producto" && !detalle.productoId)
            );

            if (detalleInvalido) {
                setError(
                    "Revise los detalles: cada concepto debe tener descripción, unidad de medida, cantidad válida y precio no negativo. Los materiales deben seleccionarse del catálogo."
                );
                return false;
            }
        }

        setError("");
        return true;
    };

    //#endregion

    //#region Guardar cotización

    const manejarGuardar = async (
        event: FormEvent<HTMLFormElement>
    ) => {

        event.preventDefault();

        if (!validarFormulario()) {
            return;
        }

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

                // Se conserva el campo para compatibilidad futura.
                descuento: 0,

                observaciones: observaciones.trim() || null,

                condiciones: condiciones.trim() || null,

                notas: notas.trim() || null,

                detalles: detalles.map(detalle => ({

                    ...detalle,

                    tipoDetalle: modalidad === "Global"
                        ? "Actividad"
                        : detalle.tipoDetalle,

                    productoId: modalidad === "Global"
                        ? null
                        : detalle.productoId ?? null,

                    impuestoId: null,

                    codigo: modalidad === "Global"
                        ? null
                        : detalle.codigo ?? null,

                    // El backend exige cantidad mayor que cero.
                    cantidad: modalidad === "Global"
                        ? 1
                        : detalle.cantidad,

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

            {/* Estilos de los buscadores. */}
            <style>{`

                .cotizacion-cliente-buscador,
                .cotizacion-catalogo-buscador {
                    position: relative;
                }

                .cotizacion-clientes-resultados,
                .cotizacion-catalogo-resultados {
                    position: absolute;
                    top: 100%;
                    left: 0;
                    right: 0;
                    z-index: 1000;
                    max-height: 280px;
                    overflow-y: auto;
                    background: #ffffff;
                    border: 1px solid #dee2e6;
                    border-radius: 8px;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
                    margin-top: 4px;
                }

                .cotizacion-cliente-resultado,
                .cotizacion-catalogo-resultado {
                    display: flex;
                    flex-direction: column;
                    width: 100%;
                    padding: 10px 14px;
                    border: none;
                    border-bottom: 1px solid #eeeeee;
                    background: #ffffff;
                    text-align: left;
                    cursor: pointer;
                }

                .cotizacion-cliente-resultado:hover,
                .cotizacion-catalogo-resultado:hover {
                    background: #f3f6fa;
                }

                .cotizacion-cliente-resultado strong,
                .cotizacion-catalogo-resultado strong {
                    color: #263445;
                    font-size: 14px;
                }

                .cotizacion-cliente-resultado small,
                .cotizacion-catalogo-resultado small {
                    color: #6c757d;
                    font-size: 12px;
                }

                .cotizacion-clientes-sin-resultados,
                .cotizacion-catalogo-sin-resultados {
                    padding: 12px;
                    color: #6c757d;
                    font-size: 13px;
                }

            `}</style>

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

            {/* Mensaje de error */}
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

                            {/* Buscador de clientes */}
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
                                    onBlur={() => {
                                        window.setTimeout(
                                            () => setMostrarClientes(false),
                                            150
                                        );
                                    }}
                                    placeholder="Escriba el nombre, apellido o identificación..."
                                    autoComplete="off"
                                    required
                                />

                                {mostrarClientes &&
                                    busquedaCliente.trim().length > 0 && (

                                        <div className="cotizacion-clientes-resultados">

                                            {clientesFiltrados.length > 0 ? (

                                                clientesFiltrados
                                                    .slice(0, 10)
                                                    .map(cliente => (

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

                                {clientes.length === 0 && (
                                    <small>
                                        No existen clientes activos registrados.
                                    </small>
                                )}

                            </div>

                            {/* Título del trabajo */}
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

                            {/* Duración */}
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

                            {/* Fecha de vencimiento */}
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

                            {/* Modalidad Global */}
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
                                                codigo: null,
                                                cantidad: 1,
                                                precioUnitario: 0,
                                                descuentoPorcentaje: 0
                                            }))
                                        );

                                        setBusquedasCatalogo({});
                                        setMostrarCatalogo({});
                                    }}
                                />

                                <span>
                                    <strong>Precio global</strong>
                                    <small>
                                        Un único valor para todo el trabajo.
                                    </small>
                                </span>

                            </label>

                            {/* Modalidad Desglosada */}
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
                                    <small>
                                        Detalla actividades, materiales y servicios.
                                    </small>
                                </span>

                            </label>

                        </div>

                        {/* Precio global */}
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

                    {/* Detalles de la cotización */}
                    <section className="cotizacion-form-card">

                        <div className="cotizacion-section-heading cotizacion-detalles-heading">

                            <div>
                                <h3>Detalle de la cotización</h3>

                                <p>
                                    {modalidad === "Global"
                                        ? "Registra las actividades descriptivas incluidas en el precio global."
                                        : "Agrega actividades, materiales y servicios desde el catálogo o manualmente."}
                                </p>
                            </div>

                            <div className="d-flex flex-wrap gap-2">

                                {/* Agregar actividad */}
                                <button
                                    type="button"
                                    className="btn-cotizacion-agregar"
                                    onClick={() => agregarDetalle("Actividad")}
                                >
                                    + Agregar actividad
                                </button>

                                {modalidad === "Desglosada" && (
                                    <>

                                        {/* Agregar material */}
                                        <button
                                            type="button"
                                            className="btn-cotizacion-agregar"
                                            onClick={() => agregarDetalle("Producto")}
                                        >
                                            + Agregar material
                                        </button>

                                        {/* Agregar servicio */}
                                        <button
                                            type="button"
                                            className="btn-cotizacion-agregar"
                                            onClick={() => agregarDetalle("Servicio")}
                                        >
                                            + Agregar servicio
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

                                            <strong>
                                                Detalle {indice + 1}
                                            </strong>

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

                                            {/* Tipo de detalle */}
                                            <div className="cotizacion-field">

                                                <label>Tipo</label>

                                                <input
                                                    type="text"
                                                    value={detalle.tipoDetalle}
                                                    readOnly
                                                />

                                            </div>

                                            {/* Buscador de catálogo */}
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
                                                        onChange={e =>
                                                            actualizarBusquedaCatalogo(
                                                                indice,
                                                                e.target.value
                                                            )
                                                        }
                                                        onFocus={() => {
                                                            setMostrarCatalogo(actuales => ({
                                                                ...actuales,
                                                                [indice]: true
                                                            }));
                                                        }}
                                                        onBlur={() => {
                                                            window.setTimeout(() => {
                                                                setMostrarCatalogo(actuales => ({
                                                                    ...actuales,
                                                                    [indice]: false
                                                                }));
                                                            }, 150);
                                                        }}
                                                        placeholder={
                                                            detalle.tipoDetalle === "Producto"
                                                                ? "Escriba el código o nombre del material..."
                                                                : detalle.tipoDetalle === "Servicio"
                                                                    ? "Escriba el código o nombre del servicio..."
                                                                    : "Busque una actividad o escriba una descripción manual..."
                                                        }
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

                                                    {mostrarCatalogo[indice] &&
                                                        (busquedasCatalogo[indice] ?? "").trim().length > 0 && (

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
                                                                            onClick={() =>
                                                                                seleccionarProductoCatalogo(
                                                                                    indice,
                                                                                    producto
                                                                                )
                                                                            }
                                                                        >

                                                                            <strong>
                                                                                {producto.codigo} - {producto.nombre}
                                                                            </strong>

                                                                            <small>
                                                                                {producto.unidadMedida}
                                                                                {" · "}
                                                                                ${producto.precioVenta.toFixed(2)}
                                                                            </small>

                                                                        </button>

                                                                    ))

                                                                ) : (

                                                                    <div className="cotizacion-catalogo-sin-resultados">
                                                                        No se encontraron registros en la categoría{" "}
                                                                        {obtenerCategoriaDetalle(detalle.tipoDetalle)}.
                                                                    </div>

                                                                )}

                                                            </div>
                                                        )}

                                                    {detalle.tipoDetalle === "Actividad" && (
                                                        <small>
                                                            Puede seleccionar una actividad del catálogo o escribir una descripción manual.
                                                        </small>
                                                    )}

                                                </div>
                                            )}

                                            {/* Descripción */}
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
                                                    placeholder="Descripción del concepto"
                                                    maxLength={500}
                                                    required
                                                />

                                            </div>

                                            {/* Unidad de medida */}
                                            {modalidad === "Desglosada" && (

                                                <div className="cotizacion-field">

                                                    <label>Unidad de medida *</label>

                                                    <input
                                                        type="text"
                                                        value={detalle.unidadMedida ?? ""}
                                                        onChange={e =>
                                                            actualizarDetalle(indice, {
                                                                unidadMedida: e.target.value
                                                            })
                                                        }
                                                        placeholder="Ej. Unidad, m², hora"
                                                        maxLength={30}
                                                        required
                                                    />

                                                </div>
                                            )}

                                            {/* Cantidad */}
                                            {modalidad === "Desglosada" && (

                                                <div className="cotizacion-field">

                                                    <label>Cantidad *</label>

                                                    <input
                                                        type="number"
                                                        min="0.0001"
                                                        step="0.0001"
                                                        value={detalle.cantidad}
                                                        onChange={e =>
                                                            actualizarDetalle(indice, {
                                                                cantidad: Number(e.target.value)
                                                            })
                                                        }
                                                        required
                                                    />

                                                </div>
                                            )}

                                            {/* Precio unitario */}
                                            {modalidad === "Desglosada" && (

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
                                <p>
                                    Agrega observaciones y condiciones para el cliente.
                                </p>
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

            {/* Modal para crear un elemento directamente en el catálogo */}
            {mostrarModalCatalogo && (

                <div
                    className="modal d-block"
                    tabIndex={-1}
                    role="dialog"
                    aria-modal="true"
                    style={{ backgroundColor: "rgba(0, 0, 0, 0.5)" }}
                >

                    <div className="modal-dialog modal-dialog-centered">

                        <div className="modal-content">

                            <div className="modal-header">
                                <h5 className="modal-title">Crear elemento en catálogo</h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    aria-label="Cerrar"
                                    disabled={guardandoCatalogo}
                                    onClick={() => setMostrarModalCatalogo(false)}
                                />
                            </div>

                            <div className="modal-body">

                                {errorCatalogo && (
                                    <div className="alert alert-danger" role="alert">
                                        {errorCatalogo}
                                    </div>
                                )}

                                <div className="mb-3">
                                    <label className="form-label">Categoría</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value={categoriasCatalogo.find(
                                            categoria => categoria.id === categoriaCatalogoId
                                        )?.nombre ?? ""}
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
                                        autoFocus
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

                                <small className="text-muted">
                                    El código del elemento será generado automáticamente.
                                </small>

                            </div>

                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    disabled={guardandoCatalogo}
                                    onClick={() => setMostrarModalCatalogo(false)}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    disabled={guardandoCatalogo}
                                    onClick={guardarElementoCatalogo}
                                >
                                    {guardandoCatalogo
                                        ? "Guardando..."
                                        : "Guardar en catálogo"}
                                </button>
                            </div>

                        </div>
                    </div>
                </div>
            )}

        </div>
    );

    //#endregion
}

export default CotizacionNuevaPage;