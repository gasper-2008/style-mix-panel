// style-mix-panel/js/components/sidebar.js
export const OWNER_MENU = [
    { key: "reportes", label: "Resumen y Reportes", icon: "bi-graph-up-arrow" },
    { key: "catalogo", label: "Catálogo y Variantes", icon: "bi-box-seam" },
    { key: "pedidos", label: "Pedidos y Entregas", icon: "bi-bag-check" },
    { key: "comprobantes", label: "Comprobantes", icon: "bi-receipt" },
    { key: "promociones", label: "Tarifas y Descuentos", icon: "bi-tags" },
    { key: "valoraciones", label: "Valoraciones", icon: "bi-star-half" }
];

export const CLIENT_MENU = [
    { key: "mis-pedidos", label: "Mis Pedidos y Direcciones", icon: "bi-person-lines-fill" }
];

export function renderSidebarMenu(navElement, role, activeKey) {
    if (!navElement) return;
    const isOwner = role === "propietario";
    const items = isOwner ? OWNER_MENU : CLIENT_MENU;

    navElement.innerHTML = items
        .map(
            (item) => `
            <a href="#${item.key}" class="nav-link ${item.key === activeKey ? "active" : ""}" data-route="${item.key}">
                <i class="bi ${item.icon}"></i>
                <span>${item.label}</span>
            </a>
        `
        )
        .join("");
}