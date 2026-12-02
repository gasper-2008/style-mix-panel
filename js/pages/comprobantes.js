// style-mix-panel/js/pages/comprobantes.js
import { panelService } from "../services/panel.service.js";

export const init = async () => {
    const tbody = document.getElementById("comprobantes-tbody");
    const selPedido = document.getElementById("comp-id-pedido");
    const feedback = document.getElementById("comprobantes-feedback");

    const cargar = async () => {
        const [compData, pedData] = await Promise.all([
            panelService.getComprobantes(),
            panelService.getPedidosAdmin()
        ]);

        const pedidos = pedData.pedidos || [];
        selPedido.innerHTML = `<option value="">Selecciona un pedido...</option>` +
            pedidos.map((p) => `<option value="${p.idPedido}" data-doc="${p.dniCliente || ""}" data-nom="${p.nombreContacto || ""}">${p.codigo} — ${p.nombreContacto} (S/ ${Number(p.total || 0).toFixed(2)})</option>`).join("");

        const comps = compData.comprobantes || [];
        tbody.innerHTML = comps.length
            ? comps.map((c) => `
                <tr>
                    <td class="fw-semibold">${c.tipo} ${c.serie}-${String(c.numero).padStart(6, "0")}</td>
                    <td>${c.codigoPedido || `#${c.idPedido}`}</td>
                    <td>${c.razonSocial} <small class="text-muted">(${c.docCliente})</small></td>
                    <td>S/ ${Number(c.total || 0).toFixed(2)}</td>
                    <td><span class="badge ${c.estado === "anulado" ? "bg-danger" : "bg-success"}">${c.estado}</span></td>
                    <td class="text-end">
                        ${c.estado !== "anulado"
                            ? `<button type="button" class="btn btn-outline-danger btn-sm btn-anular-comp" data-id="${c.idComprobante}">Anular</button>`
                            : ""}
                    </td>
                </tr>
            `).join("")
            : `<tr><td colspan="6" class="text-muted text-center">Sin comprobantes emitidos</td></tr>`;
    };

    selPedido?.addEventListener("change", () => {
        const opt = selPedido.selectedOptions[0];
        if (!opt) return;
        if (opt.dataset.doc) document.getElementById("comp-doc").value = opt.dataset.doc;
        if (opt.dataset.nom) document.getElementById("comp-razon").value = opt.dataset.nom;
    });

    document.getElementById("form-emitir-comprobante")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        try {
            await panelService.emitirComprobante({
                idPedido: Number(selPedido.value),
                tipo: document.getElementById("comp-tipo").value,
                serie: document.getElementById("comp-serie").value.trim(),
                numero: Number(document.getElementById("comp-numero").value),
                docCliente: document.getElementById("comp-doc").value.trim(),
                razonSocial: document.getElementById("comp-razon").value.trim()
            });
            e.target.reset();
            if (feedback) {
                feedback.className = "d-block mt-2 small text-success";
                feedback.textContent = "Comprobante emitido.";
            }
            await cargar();
        } catch (err) {
            if (feedback) {
                feedback.className = "d-block mt-2 small text-danger";
                feedback.textContent = err.message;
            }
        }
    });

    tbody?.addEventListener("click", async (e) => {
        const btn = e.target.closest(".btn-anular-comp");
        if (!btn) return;
        await panelService.anularComprobante(btn.dataset.id);
        await cargar();
    });

    await cargar();
};