
import { clientesService } from './clientesService';
import { cotizacionesService } from './cotizacionesService';
import { productosService } from './productosService';

import type { DashboardResumenDto } from '../models/Dashboard';

// ============================================================
// MVQR SYSTEMS
// SERVICIO DEL DASHBOARD
// ============================================================

export const dashboardService = {

    // ========================================================
    // OBTENER RESUMEN GENERAL
    // ========================================================

    async obtenerResumen(): Promise<DashboardResumenDto> {

        // Obtener token de autenticación
        const token = localStorage.getItem('mvqr_token');

        if (!token) {
            throw new Error(
                'No existe una sesión activa. Inicie sesión nuevamente.'
            );
        }

        // Consultar información de los módulos existentes
        const [clientes, cotizaciones, productos] = await Promise.all([
            clientesService.listar(token),
            cotizacionesService.listar(),
            productosService.listar()
        ]);

        // ====================================================
        // TOTAL DE CLIENTES ACTIVOS
        // ====================================================

        const totalClientes = clientes.filter(
            cliente => cliente.estado === true
        ).length;

        // ====================================================
        // TOTAL DE COTIZACIONES REALIZADAS
        // Se excluyen únicamente las cotizaciones anuladas
        // ====================================================

        const totalCotizaciones = cotizaciones.filter(
            cotizacion =>
                cotizacion.estado?.toLowerCase() !== 'anulada'
        ).length;

        // ====================================================
        // TOTAL DE PRODUCTOS Y SERVICIOS ACTIVOS
        // ====================================================

        const totalProductos = productos.filter(
            producto => producto.estado === true
        ).length;

        // ====================================================
        // RETORNAR RESUMEN DEL DASHBOARD
        // Proyectos queda pendiente de implementar
        // ====================================================

        return {
            totalClientes,
            totalCotizaciones,
            totalProductos,
            proyectosActivos: null
        };
    }
};
