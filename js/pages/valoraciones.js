// style-mix-panel/js/pages/valoraciones.js
import { panelService } from "../services/panel.service.js";
import { openPanelModal, closePanelModal } from "../components/modalDetalle.js";

export const init = async () => {
    const tbody = document.getElementById("valoraciones-admin-tbody");
    const filtro = document.getElementById("filtro-estado-valoracion");
    let valoraciones = [];

    const render = () => {
        const est = filtro?.value || "";
        const lista = valoraciones.filter((v) => !est || v.estado === est);
        tbody.innerHTML = lista.length
            ? lista.map((v) => `
                <tr>
                    <td>#${v.idValoracion}</td>
                    <td>${v.productoNombre || `#${v.idProducto}`}</td>
                    <td>${v.clienteNombre || `#${v.idCliente}`}</td>
                    <td class="text-warning">${"★".repeat(Number(v.calificacion) || 5)}</td>
                    <td>
                        <div>${v.comentario}</div>
                        ${v.respuesta ? `<small class="text-muted">Resp: ${v.respuesta}</small>` : ""}
                    </td>
                    <td><span class="badge bg-secondary">${v.estado || "visible"}</span></td>
                    <td class="text-end">
                        <button type="button" class="btn btn-outline-dark btn-sm btn-mod-val" data-id="${v.idValoracion}">Responder / Estado</button>
                    </td>
                </tr>
            `).join("")
            : `<tr><td colspan="7" class="text-muted text-center">Sin valoraciones</td></tr>`;
    };

    const cargar = async () => {
        const data = await panelService.getValoracionesAdmin();
        valoraciones = data.valoraciones || [];
        render();
    };

    filtro?.addEventListener("change", render);

    tbody?.addEventListener("click", (e) => {
        const btn = e.target.closest(".btn-mod-val");
        if (!btn) return;
        const val = valoraciones.find((item) => String(item.idValoracion) === String(btn.dataset.id));
        if (!val) return;

        const { bodyEl } = openPanelModal(`Valoración #${val.idValoracion}`, `
            <p class="small"><strong>Producto:</strong> ${val.productoNombre || val.idProducto} · <strong>Calificación:</strong> ${val.calificacion}/5</p>
            <p class="small bg-light p-2 rounded">${val.comentario}</p>
            <form id="form-mod-valoracion" class="d-flex flex-column gap-2">
                <label class="form-label small fw-semibold mb-0">Estado</label>
                <select id="val-estado" class="form-select form-select-sm">
                    ${["visible", "pendiente", "oculto"]
                        .map((es) => `<option value="${es}" ${val.estado === es ? "selected" : ""}>${es}</option>`)
                        .join("")}
                </select>
                <label class="form-label small fw-semibold mb-0">Respuesta de Style & Mix</label>
                <textarea id="val-respuesta" class="form-control form-control-sm" rows="2">${val.respuesta || ""}</textarea>
                <button type="submit" class="btn btn-dark btn-sm fw-bold">Guardar Cambios</button>
            </form>
        `);

        bodyEl?.querySelector("#form-mod-valoracion")?.addEventListener("submit", async (ev) => {
            ev.preventDefault();
            await panelService.moderarValoracion(val.idValoracion, {
                estado: bodyEl.querySelector("#val-estado").value,
                respuesta: bodyEl.querySelector("#val-respuesta").value.trim() || null
            });
            closePanelModal();
            await cargar();
        });
    });

    await cargar();
};