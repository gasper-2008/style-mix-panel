// style-mix-panel/js/app.js
import { API_CONFIG } from "./config/api.config.js";
import { panelService } from "./services/panel.service.js";
import { OWNER_MENU, CLIENT_MENU, renderSidebarMenu } from "./components/sidebar.js";

const PAGE_LOADERS = {
    reportes: () => import("./pages/reportes.js"),
    catalogo: () => import("./pages/catalogo.js"),
    pedidos: () => import("./pages/pedidos.js"),
    comprobantes: () => import("./pages/comprobantes.js"),
    promociones: () => import("./pages/promociones.js"),
    valoraciones: () => import("./pages/valoraciones.js"),
    "mis-pedidos": () => import("./pages/mis-pedidos.js")
};

export function getSession() {
    try {
        const raw = localStorage.getItem(API_CONFIG.STORAGE_SESSION_KEY);
        if (!raw || raw === "undefined" || raw === "null") return null;
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === "object" ? parsed : null;
    } catch {
        return null;
    }
}

export function setSession(sessionData) {
    if (!sessionData || typeof sessionData !== "object") {
        localStorage.removeItem(API_CONFIG.STORAGE_SESSION_KEY);
        return;
    }
    localStorage.setItem(API_CONFIG.STORAGE_SESSION_KEY, JSON.stringify(sessionData));
}

async function checkApiStatus() {
    const badge = document.getElementById("api-status-badge");
    if (!badge) return;
    try {
        await panelService.checkHealth();
        badge.className = "text-success";
        badge.textContent = "Conectado (MySQL OK)";
    } catch {
        badge.className = "text-danger";
        badge.textContent = "Sin conexión";
    }
}

async function navigateToRoute(routeKey) {
    const session = getSession();
    if (!session) return;

    const isOwner = session.tipoUsuario === "propietario";
    const allowedMenu = isOwner ? OWNER_MENU : CLIENT_MENU;
    const defaultRoute = allowedMenu[0].key;
    const validKey = allowedMenu.some((m) => m.key === routeKey) ? routeKey : defaultRoute;

    if (window.location.hash !== `#${validKey}`) {
        window.location.hash = `#${validKey}`;
    }

    const navEl = document.getElementById("sidebar-nav");
    const titleEl = document.getElementById("panel-view-title");
    const containerEl = document.getElementById("panel-view-container");
    const menuItem = allowedMenu.find((m) => m.key === validKey);

    renderSidebarMenu(navEl, session.tipoUsuario, validKey);
    if (titleEl && menuItem) titleEl.textContent = menuItem.label;
    if (!containerEl) return;

    containerEl.innerHTML = `<div class="text-center py-5 text-muted">Cargando ${menuItem?.label || "vista"}...</div>`;

    try {
        const htmlResp = await fetch(`./views/${validKey}.html`);
        if (!htmlResp.ok) throw new Error("No se encontró la plantilla HTML");
        containerEl.innerHTML = await htmlResp.text();

        const loader = PAGE_LOADERS[validKey];
        if (loader) {
            const mod = await loader();
            if (typeof mod.init === "function") {
                await mod.init(session);
            }
        }
    } catch (err) {
        containerEl.innerHTML = `<div class="alert alert-danger">Error cargando la vista: ${err.message}</div>`;
    }

    document.getElementById("panel-sidebar")?.classList.remove("open");
}

function renderShellState() {
    const session = getSession();
    const authScreen = document.getElementById("panel-auth-screen");
    const shell = document.getElementById("panel-shell");

    if (!session) {
        authScreen?.classList.remove("d-none");
        shell?.classList.add("d-none");
        return;
    }

    authScreen?.classList.add("d-none");
    shell?.classList.remove("d-none");

    const isOwner = session.tipoUsuario === "propietario";
    document.getElementById("sidebar-role-label").textContent = isOwner ? "Panel Propietaria" : "Portal Cliente";
    document.getElementById("sidebar-user-name").textContent = session.nombre || "Usuario";
    document.getElementById("sidebar-user-email").textContent = session.correo || "";
    const rolePill = document.getElementById("panel-role-pill");
    if (rolePill) {
        rolePill.textContent = isOwner ? "PROPIETARIA" : `CLIENTE #${session.idCliente || session.idUsuario}`;
        rolePill.className = `badge ${isOwner ? "bg-dark" : "bg-primary"} text-uppercase`;
    }

    const hashRoute = window.location.hash.replace("#", "").trim();
    navigateToRoute(hashRoute);
}

document.addEventListener("DOMContentLoaded", () => {
    checkApiStatus();

    const loginForm = document.getElementById("panel-login-form");
    const loginFeedback = document.getElementById("login-feedback");

    loginForm?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const correo = (document.getElementById("login-correo")?.value || "").trim();
        const password = (document.getElementById("login-password")?.value || "").trim();
        const btn = document.getElementById("btn-panel-login");

        if (loginFeedback) {
            loginFeedback.classList.add("d-none");
            loginFeedback.textContent = "";
        }

        if (btn) btn.disabled = true;
        try {
            const res = await panelService.login({ correo, password });
            const usuarioSesion = res?.usuario || (res?.idUsuario || res?.correo ? res : null);

            if (!usuarioSesion) {
                throw new Error(res?.error || "El servidor no devolvió los datos del usuario.");
            }

            setSession(usuarioSesion);
            renderShellState();
        } catch (err) {
            if (loginFeedback) {
                loginFeedback.classList.remove("d-none");
                loginFeedback.textContent = err.message || "Credenciales inválidas";
            }
        } finally {
            if (btn) btn.disabled = false;
        }
    });

    document.getElementById("btn-panel-logout")?.addEventListener("click", () => {
        setSession(null);
        window.location.hash = "";
        renderShellState();
    });

    document.getElementById("btn-open-sidebar")?.addEventListener("click", () => {
        document.getElementById("panel-sidebar")?.classList.add("open");
    });

    document.getElementById("btn-toggle-sidebar")?.addEventListener("click", () => {
        document.getElementById("panel-sidebar")?.classList.remove("open");
    });

    window.addEventListener("hashchange", () => {
        if (getSession()) {
            const routeKey = window.location.hash.replace("#", "").trim();
            navigateToRoute(routeKey);
        }
    });

    renderShellState();
});