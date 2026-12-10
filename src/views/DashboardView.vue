
<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import api from "../api";

const router = useRouter();

const databaseStatus = ref("Checking...");
const databaseMessage = ref("Connecting to server...");

const statistics = [
    {
        title: "Total Applications",
        value: "0",
        icon: "📋",
        color: "blue"
    },
    {
        title: "Under Review",
        value: "0",
        icon: "🔍",
        color: "orange"
    },
    {
        title: "Approved",
        value: "0",
        icon: "✅",
        color: "green"
    },
    {
        title: "Issued Permits",
        value: "0",
        icon: "📄",
        color: "purple"
    }
];

async function checkDatabase() {
    try {
        const response = await api.get("/health");

        databaseStatus.value = "Connected";
        databaseMessage.value = response.data.message;

    } catch (error) {
        databaseStatus.value = "Disconnected";
        databaseMessage.value = "Unable to connect to PostgreSQL.";
    }
}

function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.replace("/");
}

onMounted(() => {
    checkDatabase();
});
</script>

<template>
    <div class="dashboard-layout">

        <!-- SIDEBAR -->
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
                <button @click="logout" class="logout-button">
                    ↪ Logout
                </button>
            </div>

        </aside>

        <!-- MAIN CONTENT -->
        <main class="dashboard-main">

            <header class="topbar">
                <div>
                    <h2>Dashboard</h2>
                    <p>Welcome to OBPIS Administration Portal</p>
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
                        <h2>Welcome to OBPIS!</h2>
                        <p>
                            Manage business permit applications,
                            inspections, payments and permits
                            in one place.
                        </p>
                    </div>
                    <div class="welcome-icon">🏢</div>
                </div>

                <div class="section-heading">
                    <h3>Application Overview</h3>
                    <span>Sample dashboard values</span>
                </div>

                <div class="statistics-grid">

                    <div
                        v-for="item in statistics"
                        :key="item.title"
                        class="stat-card"
                    >
                        <div :class="['stat-icon', item.color]">
                            {{ item.icon }}
                        </div>

                        <div>
                            <p>{{ item.title }}</p>
                            <h2>{{ item.value }}</h2>
                        </div>
                    </div>

                </div>

                <div class="section-heading">
                    <h3>System Connection</h3>
                </div>

                <div class="connection-card">
                    <div>
                        <h4>PostgreSQL Database</h4>
                        <p>{{ databaseMessage }}</p>
                    </div>

                    <span
                        :class="[
                            'connection-status',
                            databaseStatus === 'Connected'
                                ? 'online'
                                : databaseStatus === 'Disconnected'
                                ? 'offline'
                                : ''
                        ]"
                    >
                        ● {{ databaseStatus }}
                    </span>
                </div>

                <div class="section-heading">
                    <h3>System Modules</h3>
                    <span>OBPIS management features</span>
                </div>

                <div class="modules-grid">
                    <div class="module-card">
                        <span>📋</span>
                        <h4>Applications</h4>
                        <p>Manage business permit requests.</p>
                    </div>

                    <div class="module-card">
                        <span>📁</span>
                        <h4>Documents</h4>
                        <p>Manage uploaded requirements.</p>
                    </div>

                    <div class="module-card">
                        <span>🔍</span>
                        <h4>Inspections</h4>
                        <p>Record inspection results.</p>
                    </div>

                    <div class="module-card">
                        <span>💳</span>
                        <h4>Payments</h4>
                        <p>Manage permit fee transactions.</p>
                    </div>

                    <div class="module-card">
                        <span>📄</span>
                        <h4>Permits</h4>
                        <p>Generate and release permits.</p>
                    </div>

                    <div class="module-card">
                        <span>👥</span>
                        <h4>Users</h4>
                        <p>Manage system accounts.</p>
                    </div>
                </div>

                <footer class="dashboard-footer">
                    OBPIS © 2026 | Online Business Permit
                    Processing and Issuance System
                </footer>

            </section>

        </main>

    </div>
</template>