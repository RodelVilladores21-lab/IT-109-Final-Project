
import { createRouter, createWebHistory } from "vue-router";

import HomeView from "../views/HomeView.vue";
import LoginView from "../views/LoginView.vue";
import DashboardView from "../views/DashboardView.vue";
import ModuleView from "../views/ModuleView.vue";

const routes = [
    // PUBLIC HOMEPAGE
    {
        path: "/",
        name: "Home",
        component: HomeView
    },

    // ADMIN LOGIN
    {
        path: "/login",
        name: "Login",
        component: LoginView,
        meta: { guestOnly: true }
    },

    // ADMIN DASHBOARD
    {
        path: "/dashboard",
        name: "Dashboard",
        component: DashboardView,
        meta: { requiresAuth: true, requiresAdmin: true }
    },

    {
        path: "/applications",
        name: "Applications",
        component: ModuleView,
        meta: {
            requiresAuth: true,
            requiresAdmin: true,
            title: "Applications",
            description: "Manage business permit applications.",
            icon: "📋"
        }
    },

    {
        path: "/documents",
        name: "Documents",
        component: ModuleView,
        meta: {
            requiresAuth: true,
            requiresAdmin: true,
            title: "Documents",
            description: "Review submitted business requirements.",
            icon: "📁"
        }
    },

    {
        path: "/inspections",
        name: "Inspections",
        component: ModuleView,
        meta: {
            requiresAuth: true,
            requiresAdmin: true,
            title: "Inspections",
            description: "Manage business inspection records.",
            icon: "🔍"
        }
    },

    {
        path: "/payments",
        name: "Payments",
        component: ModuleView,
        meta: {
            requiresAuth: true,
            requiresAdmin: true,
            title: "Payments",
            description: "Manage business permit payments.",
            icon: "💳"
        }
    },

    {
        path: "/permits",
        name: "Permits",
        component: ModuleView,
        meta: {
            requiresAuth: true,
            requiresAdmin: true,
            title: "Permits",
            description: "Manage approved and issued permits.",
            icon: "📄"
        }
    },

    {
        path: "/users",
        name: "UserManagement",
        component: ModuleView,
        meta: {
            requiresAuth: true,
            requiresAdmin: true,
            title: "User Management",
            description: "Manage OBPIS user accounts.",
            icon: "👥"
        }
    },

    {
        path: "/audit-logs",
        name: "AuditLogs",
        component: ModuleView,
        meta: {
            requiresAuth: true,
            requiresAdmin: true,
            title: "Audit Logs",
            description: "Monitor system activities.",
            icon: "📜"
        }
    },

    // UNKNOWN URL
    {
        path: "/:pathMatch(.*)*",
        redirect: "/"
    }
];

const router = createRouter({
    history: createWebHistory(),
    routes
});

// ROUTE SECURITY
router.beforeEach((to, from, next) => {
    const token = localStorage.getItem("token");

    let user = null;

    try {
        user = JSON.parse(localStorage.getItem("user"));
    } catch {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
    }

    const isAdmin = user?.role === "admin";

    // Protected pages require authentication
    if (to.meta.requiresAuth && !token) {
        return next("/login");
    }

    // Only administrators can access admin pages
    if (to.meta.requiresAdmin && !isAdmin) {
        return next("/");
    }

    // Logged-in administrators should go to dashboard
    if (to.meta.guestOnly && token && isAdmin) {
        return next("/dashboard");
    }

    next();
});

export default router;
