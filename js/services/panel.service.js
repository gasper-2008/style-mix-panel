// style-mix-panel/js/services/panel.service.js
import { API_CONFIG } from "../config/api.config.js";

async function request(path, options = {}) {
    const resp = await fetch(`${API_CONFIG.BASE_URL}${path}`, {
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        },
        ...options
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
        throw new Error(data.error || `Error HTTP ${resp.status}`);
    }
    return data;
}

export const panelService = {
    checkHealth() {
        return request(API_CONFIG.ENDPOINTS.HEALTH);
    },

    login(credentials) {
        return request(API_CONFIG.ENDPOINTS.PANEL_LOGIN, {
            method: "POST",
            body: JSON.stringify(credentials)
        });
    },

    // 1. Reportes
    getReportes() {
        return request(API_CONFIG.ENDPOINTS.REPORTES);
    },
    generarReporte(payload) {
        return request(API_CONFIG.ENDPOINTS.REPORTES, {
            method: "POST",
            body: JSON.stringify(payload)
        });
    },

    // 2. Catálogo y Stock de Variantes
    getCatalogoAdmin() {
        return request(API_CONFIG.ENDPOINTS.CATALOGO);
    },
    crearProducto(payload) {
        return request(`${API_CONFIG.ENDPOINTS.CATALOGO}/productos`, {
            method: "POST",
            body: JSON.stringify(payload)
        });
    },
    actualizarProducto(idProducto, payload) {
        return request(`${API_CONFIG.ENDPOINTS.CATALOGO}/productos/${idProducto}`, {
            method: "PUT",
            body: JSON.stringify(payload)
        });
    },
    crearVariante(idProducto, payload) {
        return request(`${API_CONFIG.ENDPOINTS.CATALOGO}/productos/${idProducto}/variantes`, {
            method: "POST",
            body: JSON.stringify(payload)
        });
    },
    actualizarVarianteStock(idVariante, payload) {
        return request(`${API_CONFIG.ENDPOINTS.CATALOGO}/variantes/${idVariante}`, {
            method: "PATCH",
            body: JSON.stringify(payload)
        });
    },

    // 3. Pedidos, Pagos y Entregas
    getPedidosAdmin() {
        return request(API_CONFIG.ENDPOINTS.PEDIDOS);
    },
    getPedidoDetalle(idPedido) {
        return request(`${API_CONFIG.ENDPOINTS.PEDIDOS}/${idPedido}`);
    },
    actualizarEstadoPedido(idPedido, estado) {
        return request(`${API_CONFIG.ENDPOINTS.PEDIDOS}/${idPedido}/estado`, {
            method: "PATCH",
            body: JSON.stringify({ estado })
        });
    },
    verificarPago(idPedido, payload) {
        return request(`${API_CONFIG.ENDPOINTS.PEDIDOS}/${idPedido}/pago`, {
            method: "PATCH",
            body: JSON.stringify(payload)
        });
    },
    guardarEntrega(idPedido, payload) {
        return request(`${API_CONFIG.ENDPOINTS.PEDIDOS}/${idPedido}/entrega`, {
            method: "POST",
            body: JSON.stringify(payload)
        });
    },

    // 4. Comprobantes
    getComprobantes() {
        return request(API_CONFIG.ENDPOINTS.COMPROBANTES);
    },
    emitirComprobante(payload) {
        return request(API_CONFIG.ENDPOINTS.COMPROBANTES, {
            method: "POST",
            body: JSON.stringify(payload)
        });
    },
    anularComprobante(idComprobante) {
        return request(`${API_CONFIG.ENDPOINTS.COMPROBANTES}/${idComprobante}/anular`, {
            method: "PATCH"
        });
    },

    // 5. Tarifas y Descuentos
    getPromociones() {
        return request(API_CONFIG.ENDPOINTS.PROMOCIONES);
    },
    guardarTarifa(payload) {
        return request(`${API_CONFIG.ENDPOINTS.PROMOCIONES}/tarifas`, {
            method: "POST",
            body: JSON.stringify(payload)
        });
    },
    crearDescuento(payload) {
        return request(`${API_CONFIG.ENDPOINTS.PROMOCIONES}/descuentos`, {
            method: "POST",
            body: JSON.stringify(payload)
        });
    },
    toggleDescuento(idDescuento, estado) {
        return request(`${API_CONFIG.ENDPOINTS.PROMOCIONES}/descuentos/${idDescuento}`, {
            method: "PATCH",
            body: JSON.stringify({ estado })
        });
    },

    // 6. Valoraciones
    getValoracionesAdmin() {
        return request(API_CONFIG.ENDPOINTS.VALORACIONES);
    },
    moderarValoracion(idValoracion, payload) {
        return request(`${API_CONFIG.ENDPOINTS.VALORACIONES}/${idValoracion}`, {
            method: "PATCH",
            body: JSON.stringify(payload)
        });
    },

    // 7. Portal Cliente
    getPortalCliente(idCliente) {
        return request(`${API_CONFIG.ENDPOINTS.CLIENTE_PORTAL}/${idCliente}`);
    },
    guardarDireccionCliente(idCliente, payload) {
        return request(`${API_CONFIG.ENDPOINTS.CLIENTE_PORTAL}/${idCliente}/direcciones`, {
            method: "POST",
            body: JSON.stringify(payload)
        });
    }
};