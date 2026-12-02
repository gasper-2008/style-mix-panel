// style-mix-panel/js/pages/promociones.js
import { panelService } from "../services/panel.service.js";

export const init = async () => {
    const tarifasBody = document.getElementById("tarifas-tbody");
    const descBody = document.getElementById("descuentos-tbody");

    const cargar = async () => {
        const data = await panelService.getPromociones();
        const tarifas = data.tarifas || [];
        const descuentos = data.descuentos || [];

        tarifasBody.innerHTML = tarifas.length
            ? tarifas.map((t) => `
                <tr>
                    <td class="fw-semibold">${t.metodo}</td>
                    <td>${t.zona || "-"}</td>
                    <td>S/ ${Number(t.costo || 0).toFixed(2)}</td>
                    <td>${t.porCotizar ? "Sí" : "No"}</td>
                </tr>
            `).join("")
            : `<tr><td colspan="4" class="text-muted text-center">Sin tarifas</td></tr>`;

        descBody.innerHTML = descuentos.length
            ? descuentos.map((d) => `
                <tr>
                    <td class="fw-semibold">${d.codigo}</td>
                    <td>${d.tipo}: ${d.valor}</td>
                    <td><span class="badge ${d.estado === "activo" ? "bg-success" : "bg-secondary"}">${d.estado}</span></td>
                    <td class="text-end">
                        <button type="button" class="btn btn-outline-dark btn-sm btn-toggle-desc" data-id="${d.idDescuento}" data-estado="${d.estado === "activo" ? "inactivo" : "activo"}">
                            ${d.estado === "activo" ? "Desactivar" : "Activar"}
                        </button>
                    </td>
                </tr>
            `).join("")
            : `<tr><td colspan="4" class="text-muted text-center">Sin descuentos</td></tr>`;
    };

    document.getElementById("form-tarifa")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        await panelService.guardarTarifa({
            metodo: document.getElementById("tarifa-metodo").value.trim(),
            zona: document.getElementById("tarifa-zona").value.trim(),
            costo: Number(document.getElementById("tarifa-costo").value || 0),
            porCotizar: document.getElementById("tarifa-cotizar").checked ? 1 : 0
        });
        e.target.reset();
        await cargar();
    });

    document.getElementById("form-descuento")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        await panelService.crearDescuento({
            codigo: document.getElementById("desc-codigo").value.trim().toUpperCase(),
            tipo: document.getElementById("desc-tipo").value,
            valor: Number(document.getElementById("desc-valor").value),
            fechaFin: document.getElementById("desc-fin").value || null
        });
        e.target.reset();
        await cargar();
    });

    descBody?.addEventListener("click", async (e) => {
        const btn = e.target.closest(".btn-toggle-desc");
        if (!btn) return;
        await panelService.toggleDescuento(btn.dataset.id, btn.dataset.estado);
        await cargar();
    });

    await cargar();
};