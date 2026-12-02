// style-mix-panel/js/pages/catalogo.js
import { panelService } from "../services/panel.service.js";
import { openPanelModal, closePanelModal } from "../components/modalDetalle.js";

const ESTADOS_VALIDOS = ["publicado", "borrador", "inactivo"];

export const init = async () => {
    const tbody = document.getElementById("catalogo-admin-tbody");
    const searchInput = document.getElementById("filtro-catalogo-admin");
    const feedback = document.getElementById("catalogo-feedback");
    let productos = [];

    const badgeClass = (estado) => {
        if (estado === "publicado") return "bg-success";
        if (estado === "borrador") return "bg-warning text-dark";
        return "bg-secondary";
    };

    const renderRows = () => {
        const q = (searchInput?.value || "").trim().toLowerCase();
        const filtrados = productos.filter((p) => !q || String(p.nombre || "").toLowerCase().includes(q));

        tbody.innerHTML = filtrados.length
            ? filtrados.map((p) => {
                const estadoActual = ESTADOS_VALIDOS.includes(p.estado) ? p.estado : "publicado";
                return `
                    <tr>
                        <td>#${p.idProducto}</td>
                        <td class="fw-semibold">${p.nombre}</td>
                        <td>S/ ${Number(p.precio || 0).toFixed(2)}</td>
                        <td>
                            <span class="badge ${badgeClass(estadoActual)} me-1">${estadoActual}</span>
                            <select class="form-select form-select-sm d-inline-block w-auto select-estado-prod" data-id="${p.idProducto}">
                                <option value="publicado" ${estadoActual === "publicado" ? "selected" : ""}>publicado</option>
                                <option value="borrador" ${estadoActual === "borrador" ? "selected" : ""}>borrador</option>
                                <option value="inactivo" ${estadoActual === "inactivo" ? "selected" : ""}>inactivo</option>
                            </select>
                        </td>
                        <td>${(p.variantes || []).length}</td>
                        <td class="text-end">
                            <button type="button" class="btn btn-outline-dark btn-sm btn-gestionar-var" data-id="${p.idProducto}">
                                Variantes y Stock
                            </button>
                        </td>
                    </tr>
                `;
            }).join("")
            : `<tr><td colspan="6" class="text-muted text-center">Sin productos</td></tr>`;
    };

    const cargar = async () => {
        const data = await panelService.getCatalogoAdmin();
        productos = data.productos || [];
        renderRows();
    };

    searchInput?.addEventListener("input", renderRows);

    document.getElementById("form-nuevo-producto")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        try {
            await panelService.crearProducto({
                nombre: document.getElementById("prod-nombre").value.trim(),
                descripcion: document.getElementById("prod-descripcion").value.trim(),
                precio: Number(document.getElementById("prod-precio").value),
                precioAnterior: document.getElementById("prod-precio-ant").value ? Number(document.getElementById("prod-precio-ant").value) : null,
                etiqueta: document.getElementById("prod-etiqueta").value.trim() || null,
                estado: document.getElementById("prod-estado").value
            });
            e.target.reset();
            if (feedback) {
                feedback.className = "d-block mt-2 small text-success";
                feedback.textContent = "Producto creado correctamente.";
            }
            await cargar();
        } catch (err) {
            if (feedback) {
                feedback.className = "d-block mt-2 small text-danger";
                feedback.textContent = err.message;
            }
        }
    });

    tbody?.addEventListener("change", async (e) => {
        const select = e.target.closest(".select-estado-prod");
        if (!select) return;
        const idProducto = select.dataset.id;
        const nuevoEstado = select.value;
        select.disabled = true;

        try {
            if (typeof panelService.actualizarEstadoProducto === "function") {
                await panelService.actualizarEstadoProducto(idProducto, nuevoEstado);
            } else if (typeof panelService.actualizarProducto === "function") {
                await panelService.actualizarProducto(idProducto, { estado: nuevoEstado });
            } else {
                throw new Error("Define actualizarEstadoProducto en panel.service.js");
            }

            if (feedback) {
                feedback.className = "d-block mt-2 small text-success";
                feedback.textContent = `Estado del producto #${idProducto} actualizado a "${nuevoEstado}".`;
            }
            await cargar();
        } catch (err) {
            if (feedback) {
                feedback.className = "d-block mt-2 small text-danger";
                feedback.textContent = err.message;
            }
            await cargar();
        } finally {
            select.disabled = false;
        }
    });

    tbody?.addEventListener("click", (e) => {
        const btn = e.target.closest(".btn-gestionar-var");
        if (!btn) return;
        const prod = productos.find((item) => String(item.idProducto) === String(btn.dataset.id));
        if (!prod) return;

        const varRows = (prod.variantes || []).map((v) => `
            <div class="d-flex align-items-center justify-content-between border rounded p-2 mb-2 gap-2">
                <div>
                    <strong class="small">${v.nombre}</strong> <span class="text-muted small">(${v.tipo})</span>
                    <div class="small text-muted">S/ ${Number(v.precio || prod.precio).toFixed(2)} · Estado: ${v.estadoStock}</div>
                </div>
                <div class="d-flex align-items-center gap-1">
                    <input type="number" min="0" class="form-control form-control-sm var-stock-input" style="width:75px" data-var-id="${v.idVariante}" value="${v.stock ?? 0}">
                    <button type="button" class="btn btn-sm btn-dark btn-save-var" data-var-id="${v.idVariante}">Guardar</button>
                </div>
            </div>
        `).join("");

        const { bodyEl } = openPanelModal(`Variantes de ${prod.nombre}`, `
            <div class="mb-3">${varRows || "<p class='text-muted small'>Sin variantes aún.</p>"}</div>
            <hr>
            <h6 class="small fw-bold text-uppercase">Agregar Variante</h6>
            <form id="form-nueva-variante" class="row g-2">
                <div class="col-6"><input type="text" id="var-tipo" class="form-control form-control-sm" placeholder="Tipo (tono / tamaño)" value="tono" required></div>
                <div class="col-6"><input type="text" id="var-nombre" class="form-control form-control-sm" placeholder="Nombre variante *" required></div>
                <div class="col-6"><input type="number" step="0.01" id="var-precio" class="form-control form-control-sm" placeholder="Precio S/" value="${prod.precio}"></div>
                <div class="col-6"><input type="number" min="0" id="var-stock" class="form-control form-control-sm" placeholder="Stock inicial" value="10" required></div>
                <div class="col-12"><button type="submit" class="btn btn-primary btn-sm fw-bold">Añadir Variante</button></div>
            </form>
        `);

        bodyEl?.addEventListener("click", async (ev) => {
            const saveBtn = ev.target.closest(".btn-save-var");
            if (!saveBtn) return;
            const varId = saveBtn.dataset.varId;
            const input = bodyEl.querySelector(`.var-stock-input[data-var-id="${varId}"]`);
            await panelService.actualizarVarianteStock(varId, { stock: Number(input?.value || 0) });
            closePanelModal();
            await cargar();
        });

        bodyEl?.querySelector("#form-nueva-variante")?.addEventListener("submit", async (ev) => {
            ev.preventDefault();
            await panelService.crearVariante(prod.idProducto, {
                tipo: bodyEl.querySelector("#var-tipo").value.trim(),
                nombre: bodyEl.querySelector("#var-nombre").value.trim(),
                precio: Number(bodyEl.querySelector("#var-precio").value || prod.precio),
                stock: Number(bodyEl.querySelector("#var-stock").value || 0)
            });
            closePanelModal();
            await cargar();
        });
    });

    await cargar();
};