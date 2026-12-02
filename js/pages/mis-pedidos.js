// style-mix-panel/js/pages/mis-pedidos.js
import { panelService } from "../services/panel.service.js";
import { openPanelModal } from "../components/modalDetalle.js";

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

export const init = async (session) => {
    const idCliente = session.idCliente || session.idUsuario;
    const pedBody = document.getElementById("cliente-pedidos-tbody");
    const dirList = document.getElementById("cliente-direcciones-list");
    const dirFeedback = document.getElementById("cli-dir-feedback");

    let pedidos = [];

    const cargar = async () => {
        const data = await panelService.getPortalCliente(idCliente);
        pedidos = data.pedidos || [];
        const direcciones = data.direcciones || [];

        pedBody.innerHTML = pedidos.length
            ? pedidos.map((p) => `
                <tr>
                    <td><span class="order-code-pill">${escapeHtml(p.codigo)}</span></td>
                    <td class="small text-muted">${escapeHtml(String(p.fechaCreacion || "").slice(0, 10))}</td>
                    <td class="order-amount">S/ ${Number(p.total || 0).toFixed(2)}</td>
                    <td>${renderStatusBadge(p.estado)}</td>
                    <td>${renderStatusBadge(p.estadoEntrega || "programada")}</td>
                    <td class="text-end">
                        <button type="button" class="btn btn-outline-dark btn-sm rounded-pill px-3 btn-ver-mi-pedido" data-id="${p.idPedido}">
                            <i class="bi bi-eye me-1"></i>Ver
                        </button>
                    </td>
                </tr>
            `).join("")
            : `<tr><td colspan="6" class="text-muted text-center py-4">Aún no tienes pedidos registrados.</td></tr>`;

        dirList.innerHTML = direcciones.length
            ? direcciones.map((d) => `
                <div class="address-card ${d.esPrincipal ? "address-card--principal" : ""}">
                    <div class="d-flex align-items-start gap-2">
                        <span class="address-icon-badge">
                            <i class="bi bi-geo-alt-fill"></i>
                        </span>
                        <div class="flex-grow-1 small">
                            <div class="d-flex justify-content-between align-items-center gap-2 mb-1">
                                <span class="fw-bold text-uppercase" style="color: var(--color--primary); font-size: 0.76rem; letter-spacing: 0.6px;">
                                    ${escapeHtml(d.distrito || "Lima")}
                                </span>
                                ${d.esPrincipal
                                    ? '<span class="badge rounded-pill" style="background-color: var(--color--hover);">Principal</span>'
                                    : '<span class="badge rounded-pill bg-light text-muted border">Secundaria</span>'}
                            </div>
                            <div class="fw-medium text-dark">${escapeHtml(d.direccion)}</div>
                            ${d.referencia
                                ? `<div class="text-muted mt-1"><i class="bi bi-signpost-2 me-1"></i>Ref: ${escapeHtml(d.referencia)}</div>`
                                : ""}
                        </div>
                    </div>
                </div>
            `).join("")
            : `
                <div class="text-center py-4 px-2 border rounded bg-light small text-muted">
                    <i class="bi bi-geo-alt fs-4 d-block mb-1" style="color: var(--color--hover);"></i>
                    Sin ubicaciones guardadas aún. Agrega una abajo.
                </div>
            `;
    };

    pedBody?.addEventListener("click", (e) => {
        const btn = e.target.closest(".btn-ver-mi-pedido");
        if (!btn) return;
        const ped = pedidos.find((item) => String(item.idPedido) === String(btn.dataset.id));
        if (!ped) return;

        const itemsHtml = (ped.items || []).map((it) => `
            <li class="list-group-item d-flex justify-content-between align-items-center small py-2">
                <div>
                    <div class="fw-semibold">${escapeHtml(it.productoNombre)}</div>
                    <small class="text-muted">${escapeHtml(it.varianteNombre || "Presentación estándar")} × ${Number(it.cantidad)}</small>
                </div>
                <span class="order-amount">S/ ${(Number(it.precioUnitario) * Number(it.cantidad)).toFixed(2)}</span>
            </li>
        `).join("");

        openPanelModal(`Pedido ${escapeHtml(ped.codigo)}`, `
            <div class="order-modal-box mb-3 d-flex flex-wrap justify-content-between align-items-center gap-2 small">
                <div>
                    <span class="text-muted d-block">Estado del pedido</span>
                    ${renderStatusBadge(ped.estado)}
                </div>
                <div>
                    <span class="text-muted d-block">Entrega</span>
                    ${renderStatusBadge(ped.estadoEntrega || "programada")}
                </div>
                <div class="text-end">
                    <span class="text-muted d-block">Total</span>
                    <span class="fs-6 order-amount">S/ ${Number(ped.total || 0).toFixed(2)}</span>
                </div>
            </div>
            <h6 class="small fw-bold text-uppercase mb-2" style="color: var(--color--primary);">Productos incluidos</h6>
            <ul class="list-group list-group-flush border rounded overflow-hidden">${itemsHtml}</ul>
        `);
    });

    document.getElementById("form-cliente-direccion")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        try {
            await panelService.guardarDireccionCliente(idCliente, {
                distrito: document.getElementById("cli-dir-distrito").value.trim(),
                direccion: document.getElementById("cli-dir-texto").value.trim(),
                referencia: document.getElementById("cli-dir-ref").value.trim() || null
            });
            e.target.reset();
            if (dirFeedback) {
                dirFeedback.className = "d-block mt-2 small text-success fw-semibold";
                dirFeedback.textContent = "Ubicación guardada correctamente.";
            }
            await cargar();
        } catch (err) {
            if (dirFeedback) {
                dirFeedback.className = "d-block mt-2 small text-danger";
                dirFeedback.textContent = err.message;
            }
        }
    });

    await cargar();
};