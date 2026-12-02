// style-mix-panel/js/pages/reportes.js
import { panelService } from "../services/panel.service.js";

export const init = async (session) => {
    const data = await panelService.getReportes();

    document.getElementById("kpi-ventas-total").textContent = `S/ ${Number(data.kpis?.ventasTotal || 0).toFixed(2)}`;
    document.getElementById("kpi-pedidos-total").textContent = String(data.kpis?.pedidosTotal ?? 0);
    document.getElementById("kpi-ticket-promedio").textContent = `S/ ${Number(data.kpis?.ticketPromedio || 0).toFixed(2)}`;
    document.getElementById("kpi-resenas-total").textContent = String(data.kpis?.resenasTotal ?? 0);

    const topBody = document.getElementById("top-productos-tbody");
    topBody.innerHTML = (data.topProductos || []).length
        ? data.topProductos.map((p) => `
            <tr>
                <td>${p.nombre}</td>
                <td class="text-end">${p.unidades}</td>
                <td class="text-end">S/ ${Number(p.monto || 0).toFixed(2)}</td>
            </tr>
        `).join("")
        : `<tr><td colspan="3" class="text-muted text-center">Sin ventas aún</td></tr>`;

    const histBody = document.getElementById("historial-reportes-tbody");
    histBody.innerHTML = (data.reportes || []).length
        ? data.reportes.map((r) => `
            <tr>
                <td>#${r.idReporte}</td>
                <td>${String(r.fechaInicio || "").slice(0, 10)} → ${String(r.fechaFin || "").slice(0, 10)}</td>
                <td>${r.numeroPedidos}</td>
                <td>S/ ${Number(r.totalVendido || 0).toFixed(2)}</td>
                <td><span class="badge bg-success">${r.estado || "generado"}</span></td>
            </tr>
        `).join("")
        : `<tr><td colspan="5" class="text-muted text-center">No hay reportes generados</td></tr>`;

    document.getElementById("btn-generar-reporte")?.addEventListener("click", async () => {
        const hoy = new Date();
        const inicio = new Date(hoy.getFullYear(), hoy.getMonth(), 1).toISOString().slice(0, 10);
        const fin = hoy.toISOString().slice(0, 10);
        await panelService.generarReporte({
            idPropietario: session.idPropietario || session.idUsuario,
            fechaInicio: inicio,
            fechaFin: fin
        });
        await init(session);
    });
};