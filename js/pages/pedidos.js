// style-mix-panel/js/pages/pedidos.js
import { panelService } from "../services/panel.service.js";
import { openPanelModal, closePanelModal } from "../components/modalDetalle.js";

function escapeHtml(text) {
    return String(text ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function renderStatusBadge(estado) {
    const clean = String(estado || "pendiente").toLowerCase().replace(/\s+/g, "_");
    return `<span class="status-badge status-badge--${clean}">${escapeHtml(estado || "pendiente")}</span>`;
}

export const init = async () => {
    const tbody = document.getElementById("pedidos-admin-tbody");
    const filtroEstado = document.getElementById("filtro-estado-pedido");
    let pedidos = [];

    const render = () => {
        const estadoSel = filtroEstado?.value || "";
        const lista = pedidos.filter((p) => !estadoSel || p.estado === estadoSel);

        tbody.innerHTML = lista.length
            ? lista.map((p) => {
                const ubicacionCorta = [p.direccionTexto, p.distrito].filter(Boolean).join(" · ");
                const estadoPagoActual = p.estadoPago || "pendiente";
                return `
                    <tr>
                        <td><span class="order-code-pill">${escapeHtml(p.codigo)}</span></td>
                        <td>
                            <div class="fw-semibold">${escapeHtml(p.nombreContacto)}</div>
                            <small class="text-muted d-block">${escapeHtml(p.dniCliente || "")}</small>
                            ${ubicacionCorta
                                ? `<small class="d-block mt-1" style="color: var(--color--hover);"><i class="bi bi-geo-alt-fill me-1"></i>${escapeHtml(ubicacionCorta)}</small>`
                                : `<small class="text-muted d-block mt-1"><i class="bi bi-geo-alt me-1"></i>Sin dirección</small>`}
                        </td>
                        <td class="order-amount">S/ ${Number(p.total || 0).toFixed(2)}</td>
                        <td>
                            <select class="form-select form-select-sm sel-estado-pedido" data-id="${p.idPedido}">
                                ${["pendiente", "confirmado", "enviado", "entregado", "cancelado"]
                                    .map((st) => `<option value="${st}" ${p.estado === st ? "selected" : ""}>${st}</option>`)
                                    .join("")}
                            </select>
                        </td>
                        <td>
                            <select class="form-select form-select-sm sel-estado-pago" data-id="${p.idPedido}">
                                ${["pendiente", "pagado", "fallido", "reembolsado"]
                                    .map((st) => `<option value="${st}" ${estadoPagoActual === st ? "selected" : ""}>${st}</option>`)
                                    .join("")}
                            </select>
                        </td>
                        <td>${renderStatusBadge(p.estadoEntrega || "programada")}</td>
                        <td class="text-end">
                            <button type="button" class="btn btn-outline-dark btn-sm rounded-pill px-3 btn-ver-pedido" data-id="${p.idPedido}">
                                <i class="bi bi-box-seam me-1"></i>Detalle / Entrega
                            </button>
                        </td>
                    </tr>
                `;
            }).join("")
            : `<tr><td colspan="7" class="text-muted text-center py-4">No hay pedidos para mostrar.</td></tr>`;
    };

    const cargar = async () => {
        const data = await panelService.getPedidosAdmin();
        pedidos = data.pedidos || [];
        render();
    };

    filtroEstado?.addEventListener("change", render);

    tbody?.addEventListener("change", async (e) => {
        const selPedido = e.target.closest(".sel-estado-pedido");
        if (selPedido) {
            await panelService.actualizarEstadoPedido(selPedido.dataset.id, selPedido.value);
            await cargar();
            return;
        }

        const selPago = e.target.closest(".sel-estado-pago");
        if (selPago) {
            await panelService.verificarPago(selPago.dataset.id, { estado: selPago.value });
            await cargar();
        }
    });

    tbody?.addEventListener("click", async (e) => {
        const btn = e.target.closest(".btn-ver-pedido");
        if (!btn) return;
        const det = await panelService.getPedidoDetalle(btn.dataset.id);
        const ped = det.pedido;

        const itemsHtml = (det.items || []).map((i) => `
            <li class="list-group-item d-flex justify-content-between align-items-center small py-2">
                <div>
                    <div class="fw-semibold">${escapeHtml(i.productoNombre)}</div>
                    <small class="text-muted">${escapeHtml(i.varianteNombre || "Base")} × ${Number(i.cantidad)}</small>
                </div>
                <span class="order-amount">S/ ${(Number(i.precioUnitario) * Number(i.cantidad)).toFixed(2)}</span>
            </li>
        `).join("");

        const direccionCompleta = ped.direccionTexto
            ? `${escapeHtml(ped.direccionTexto)}${ped.distrito ? ` — <strong>${escapeHtml(ped.distrito)}</strong>` : ""}${ped.referencia ? `<div class="text-muted small mt-1">Referencia: ${escapeHtml(ped.referencia)}</div>` : ""}`
            : `<span class="text-muted">No se registró dirección de envío.</span>`;

        const { bodyEl } = openPanelModal(`Pedido ${escapeHtml(ped.codigo)}`, `
            <div class="order-modal-box mb-3 small">
                <div class="row g-2">
                    <div class="col-12 col-sm-6">
                        <div class="text-muted">Cliente y contacto</div>
                        <div class="fw-bold">${escapeHtml(ped.nombreContacto)}</div>
                        <div class="text-muted">${escapeHtml(ped.correoContacto || "")}</div>
                    </div>
                    <div class="col-12 col-sm-6">
                        <div class="text-muted"><i class="bi bi-geo-alt-fill me-1"></i>Ubicación de entrega</div>
                        <div>${direccionCompleta}</div>
                    </div>
                </div>
            </div>

            <h6 class="small fw-bold text-uppercase mb-2" style="color: var(--color--primary);">Detalle de productos</h6>
            <ul class="list-group border rounded overflow-hidden mb-3">${itemsHtml}</ul>

            <div class="p-3 rounded border bg-light">
                <h6 class="small fw-bold text-uppercase mb-2" style="color: var(--color--primary);">
                    <i class="bi bi-truck me-1"></i>Programar / Actualizar Entrega
                </h6>
                <form id="form-entrega-pedido" class="row g-2">
                    <div class="col-12 col-sm-6">
                        <input type="text" id="ent-repartidor" class="form-control form-control-sm"
                            placeholder="Repartidor o agencia (ej. Olva / Motorizado)"
                            value="${escapeHtml(det.entrega?.repartidor || "")}">
                    </div>
                    <div class="col-12 col-sm-6">
                        <select id="ent-estado" class="form-select form-select-sm">
                            ${["programada", "en_ruta", "entregada", "incidencia"]
                                .map((es) => `<option value="${es}" ${det.entrega?.estado === es ? "selected" : ""}>${es}</option>`)
                                .join("")}
                        </select>
                    </div>
                    <div class="col-12">
                        <button type="submit" class="btn btn-dark btn-sm fw-bold px-3">Guardar Entrega</button>
                    </div>
                </form>
            </div>
        `);

        bodyEl?.querySelector("#form-entrega-pedido")?.addEventListener("submit", async (ev) => {
            ev.preventDefault();
            await panelService.guardarEntrega(ped.idPedido, {
                repartidor: bodyEl.querySelector("#ent-repartidor").value.trim() || null,
                estado: bodyEl.querySelector("#ent-estado").value
            });
            closePanelModal();
            await cargar();
        });
    });

    await cargar();
};