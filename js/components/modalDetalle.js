// style-mix-panel/js/components/modalDetalle.js
export function openPanelModal(title, htmlContent) {
    const modalEl = document.getElementById("panelReusableModal");
    const titleEl = document.getElementById("panelModalTitle");
    const bodyEl = document.getElementById("panelModalBody");
    if (!modalEl || typeof bootstrap === "undefined") return null;

    if (titleEl) titleEl.textContent = title;
    if (bodyEl) bodyEl.innerHTML = htmlContent;

    const instance = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
    instance.show();
    return { modalEl, bodyEl, instance };
}

export function closePanelModal() {
    const modalEl = document.getElementById("panelReusableModal");
    if (!modalEl || typeof bootstrap === "undefined") return;
    bootstrap.Modal.getInstance(modalEl)?.hide();
}