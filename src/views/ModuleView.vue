
<script setup>
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";

const route = useRoute();
const router = useRouter();

const pageTitle = computed(() => route.meta.title || "OBPIS Module");
const pageDescription = computed(() => route.meta.description || "");
const pageIcon = computed(() => route.meta.icon || "📄");

function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.replace("/");
}
</script>

<template>
    <div class="dashboard-layout">
        <aside class="sidebar">
            <div class="sidebar-brand">
                <div class="brand-icon">OB</div>
                <div>
                    <h2>OBPIS</h2>
                    <span>Administration</span>
                </div>
            </div>

            <div class="sidebar-label">MAIN MENU</div>

            <nav class="sidebar-menu">
                <router-link to="/dashboard" class="menu-item">
                    📊 Dashboard
                </router-link>

                <router-link to="/applications" class="menu-item">
                    📋 Applications
                </router-link>

                <router-link to="/documents" class="menu-item">
                    📁 Documents
                </router-link>

                <router-link to="/inspections" class="menu-item">
                    🔍 Inspections
                </router-link>

                <router-link to="/payments" class="menu-item">
                    💳 Payments
                </router-link>

                <router-link to="/permits" class="menu-item">
                    📄 Permits
                </router-link>

                <router-link to="/users" class="menu-item">
                    👥 User Management
                </router-link>

                <router-link to="/audit-logs" class="menu-item">
                    📜 Audit Logs
                </router-link>
            </nav>

            <div class="sidebar-bottom">
                <button class="logout-button" @click="logout">
                    ↪ Logout
                </button>
            </div>
        </aside>

        <main class="dashboard-main">
            <header class="topbar">
                <div>
                    <h2>{{ pageTitle }}</h2>
                    <p>OBPIS Administration Portal</p>
                </div>

                <div class="admin-profile">
                    <div class="avatar">A</div>
                    <div>
                        <strong>Administrator</strong>
                        <span>System Admin</span>
                    </div>
                </div>
            </header>

            <section class="dashboard-content">
                <div class="welcome-banner">
                    <div>
                        <h2>{{ pageIcon }} {{ pageTitle }}</h2>
                        <p>{{ pageDescription }}</p>
                    </div>
                </div>

                <div class="connection-card">
                    <div>
                        <h4>Module status</h4>
                        <p>
                            Navigation is working. Database operations
                            for this module are the next development step.
                        </p>
                    </div>
                    <span class="connection-status">
                        In development
                    </span>
                </div>

                <footer class="dashboard-footer">
                    OBPIS © 2026 | Online Business Permit
                    Processing and Issuance System
                </footer>
            </section>
        </main>
    </div>
</template>
