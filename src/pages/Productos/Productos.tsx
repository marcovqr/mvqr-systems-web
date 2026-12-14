
import { useEffect, useMemo, useState } from 'react'
import type {
    ProductoCrearDto,
    ProductoRespuestaDto,
    CategoriaProductoRespuestaDto
} from '../../models/Producto'
import { productosService } from '../../services/productosService'
import ProductoFormulario from './ProductoFormulario'
import ProductoDetalle from './ProductoDetalle'
import './Productos.css'

type Vista = 'listado' | 'crear' | 'editar' | 'detalle'

export default function Productos() {

    const [productos, setProductos] = useState<ProductoRespuestaDto[]>([])
    const [categorias, setCategorias] =
        useState<CategoriaProductoRespuestaDto[]>([])

    const [productoSeleccionado, setProductoSeleccionado] =
        useState<ProductoRespuestaDto | null>(null)

    const [vista, setVista] = useState<Vista>('listado')
    const [busqueda, setBusqueda] = useState('')
    const [filtroEstado, setFiltroEstado] = useState('todos')

    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')
    const [mensaje, setMensaje] = useState('')

    // Cargar productos y categorías
    useEffect(() => {
        cargarDatos()
    }, [])

    // Consultar información inicial
    const cargarDatos = async () => {
        try {
            setCargando(true)
            setError('')

            const [listaProductos, listaCategorias] = await Promise.all([
                productosService.listar(),
                productosService.listarCategorias()
            ])

            setProductos(listaProductos)
            setCategorias(listaCategorias.filter(categoria => categoria.estado))
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'No fue posible cargar los productos.'
            )
        } finally {
            setCargando(false)
        }
    }

    // Filtrar productos por búsqueda y estado
    const productosFiltrados = useMemo(() => {
        return productos.filter(producto => {
            const texto = busqueda.toLowerCase().trim()

            const coincideBusqueda =
                producto.codigo.toLowerCase().includes(texto) ||
                producto.nombre.toLowerCase().includes(texto) ||
                (producto.nombreCategoria || '').toLowerCase().includes(texto)

            const coincideEstado =
                filtroEstado === 'todos' ||
                (filtroEstado === 'activos' && producto.estado) ||
                (filtroEstado === 'inactivos' && !producto.estado)

            return coincideBusqueda && coincideEstado
        })
    }, [productos, busqueda, filtroEstado])

    // Abrir formulario de creación
    const abrirCrear = () => {
        setProductoSeleccionado(null)
        setMensaje('')
        setVista('crear')
    }

    // Abrir formulario de edición
    const abrirEditar = (producto: ProductoRespuestaDto) => {
        setProductoSeleccionado(producto)
        setMensaje('')
        setVista('editar')
    }

    // Consultar detalle actualizado
    const abrirDetalle = async (producto: ProductoRespuestaDto) => {
        try {
            setError('')

            const detalle = await productosService.obtenerPorId(producto.id)

            setProductoSeleccionado(detalle)
            setVista('detalle')
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'No fue posible consultar el producto.'
            )
        }
    }

    // Guardar producto nuevo o actualizado
    const guardarProducto = async (datos: ProductoCrearDto) => {
        if (vista === 'editar' && productoSeleccionado) {
            await productosService.actualizar(
                productoSeleccionado.id,
                datos
            )

            setMensaje('Producto actualizado correctamente.')
        } else {
            await productosService.crear(datos)

            setMensaje('Producto creado correctamente.')
        }

        setVista('listado')
        setProductoSeleccionado(null)

        await cargarDatos()
    }

    // Activar o desactivar producto
    const cambiarEstado = async (producto: ProductoRespuestaDto) => {
        const nuevoEstado = !producto.estado

        const confirmar = window.confirm(
            `¿Está seguro de ${nuevoEstado ? 'activar' : 'desactivar'} el producto "${producto.nombre}"?`
        )

        if (!confirmar) return

        try {
            setError('')
            setMensaje('')

            await productosService.cambiarEstado(
                producto.id,
                nuevoEstado
            )

            setMensaje(
                nuevoEstado
                    ? 'Producto activado correctamente.'
                    : 'Producto desactivado correctamente.'
            )

            await cargarDatos()
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'No fue posible cambiar el estado del producto.'
            )
        }
    }

    // Volver al listado
    const volverListado = () => {
        setVista('listado')
        setProductoSeleccionado(null)
    }

    const formatoMoneda = (valor: number) => {
        return new Intl.NumberFormat('es-EC', {
            style: 'currency',
            currency: 'USD'
        }).format(valor)
    }

    return (
        <div className="productos-contenedor">

            {vista === 'listado' && (
                <>
                    <div className="productos-encabezado">
                        <div>
                            <h2>Productos y servicios</h2>
                            <p className="text-muted">
                                Administración del catálogo de productos y servicios.
                            </p>
                        </div>

                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={abrirCrear}
                        >
                            + Nuevo producto
                        </button>
                    </div>

                    {mensaje && (
                        <div className="alert alert-success alert-dismissible">
                            {mensaje}
                            <button
                                type="button"
                                className="btn-close"
                                onClick={() => setMensaje('')}
                                aria-label="Cerrar"
                            />
                        </div>
                    )}

                    {error && (
                        <div className="alert alert-danger alert-dismissible">
                            {error}
                            <button
                                type="button"
                                className="btn-close"
                                onClick={() => setError('')}
                                aria-label="Cerrar"
                            />
                        </div>
                    )}

                    <div className="productos-filtros">
                        <div className="row g-3">
                            <div className="col-md-8">
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Buscar por código, nombre o categoría..."
                                    value={busqueda}
                                    onChange={e => setBusqueda(e.target.value)}
                                />
                            </div>

                            <div className="col-md-4">
                                <select
                                    className="form-select"
                                    value={filtroEstado}
                                    onChange={e => setFiltroEstado(e.target.value)}
                                >
                                    <option value="todos">Todos los estados</option>
                                    <option value="activos">Activos</option>
                                    <option value="inactivos">Inactivos</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {cargando ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Cargando...</span>
                            </div>
                            <p className="mt-2">Cargando productos...</p>
                        </div>
                    ) : (
                        <div className="table-responsive productos-tabla-contenedor">
                            <table className="table table-hover align-middle">
                                <thead>
                                    <tr>
                                        <th>Código</th>
                                        <th>Nombre</th>
                                        <th>Categoría</th>
                                        <th>Unidad</th>
                                        <th className="text-end">Precio venta</th>
                                        <th className="text-center">Estado</th>
                                        <th className="text-center">Acciones</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {productosFiltrados.length === 0 ? (
                                        <tr>
                                            <td colSpan={7} className="text-center py-4">
                                                No se encontraron productos.
                                            </td>
                                        </tr>
                                    ) : (
                                        productosFiltrados.map(producto => (
                                            <tr key={producto.id}>
                                                <td>{producto.codigo}</td>
                                                <td className="fw-semibold">
                                                    {producto.nombre}
                                                </td>
                                                <td>
                                                    {producto.nombreCategoria || '—'}
                                                </td>
                                                <td>{producto.unidadMedida}</td>
                                                <td className="text-end">
                                                    {formatoMoneda(producto.precioVenta)}
                                                </td>
                                                <td className="text-center">
                                                    <span
                                                        className={`badge ${producto.estado ? 'bg-success' : 'bg-secondary'}`}
                                                    >
                                                        {producto.estado ? 'Activo' : 'Inactivo'}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className="productos-acciones">
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-info"
                                                            title="Ver detalle"
                                                            onClick={() => abrirDetalle(producto)}
                                                        >
                                                            Ver
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-outline-primary"
                                                            title="Editar"
                                                            onClick={() => abrirEditar(producto)}
                                                        >
                                                            Editar
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className={`btn btn-sm ${producto.estado ? 'btn-outline-danger' : 'btn-outline-success'}`}
                                                            title={producto.estado ? 'Desactivar' : 'Activar'}
                                                            onClick={() => cambiarEstado(producto)}
                                                        >
                                                            {producto.estado ? 'Desactivar' : 'Activar'}
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <div className="productos-total">
                        Total de registros: {productosFiltrados.length}
                    </div>
                </>
            )}

            {(vista === 'crear' || vista === 'editar') && (
                <div className="card shadow-sm">
                    <div className="card-header bg-white">
                        <h4 className="mb-0">
                            {vista === 'crear'
                                ? 'Nuevo producto o servicio'
                                : 'Editar producto o servicio'}
                        </h4>
                    </div>

                    <div className="card-body">
                        {categorias.length === 0 ? (
                            <div className="alert alert-warning">
                                No existen categorías activas. Registre o active
                                una categoría antes de crear un producto.
                            </div>
                        ) : (
                            <ProductoFormulario
                                producto={productoSeleccionado}
                                categorias={categorias}
                                onGuardar={guardarProducto}
                                onCancelar={volverListado}
                            />
                        )}
                    </div>
                </div>
            )}

            {vista === 'detalle' && productoSeleccionado && (
                <div className="card shadow-sm">
                    <div className="card-header bg-white">
                        <h4 className="mb-0">Detalle del producto</h4>
                    </div>

                    <div className="card-body">
                        <ProductoDetalle
                            producto={productoSeleccionado}
                            onCerrar={volverListado}
                            onEditar={() => abrirEditar(productoSeleccionado)}
                        />
                    </div>
                </div>
            )}

        </div>
    )
}
