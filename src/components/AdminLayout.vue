<script setup>
import { useRouter } from "vue-router";

const router = useRouter();

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  router.replace("/");
}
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
        <router-link to="/dashboard" class="menu-item">📊 Dashboard</router-link>
        <router-link to="/applications" class="menu-item">📋 Applications</router-link>
        <router-link to="/documents" class="menu-item">📁 Documents</router-link>
        <router-link to="/inspections" class="menu-item">🔍 Inspections</router-link>
        <router-link to="/payments" class="menu-item">💳 Payments</router-link>
        <router-link to="/permits" class="menu-item">📜 Permits</router-link>
        <router-link to="/users" class="menu-item">👥 User Management</router-link>
        <router-link to="/audit-logs" class="menu-item">📜 Audit Logs</router-link>
      </nav>
      <div class="sidebar-bottom">
        <button @click="logout" class="logout-button">Logout</button>
      </div>
    </aside>

    <!-- MAIN CONTENT AREA -->
    <main class="dashboard-main">
      <header class="topbar">
        <div>
          <h2>OBPIS Administration Portal</h2>
        </div>
        <div class="admin-profile">
          <div class="avatar">A</div>
          <div>
            <strong>Administrator</strong>
            <span>System Admin</span>
          </div>
        </div>
      </header>

      <!-- THIS IS WHERE YOUR PAGES WILL APPEAR -->
      <section class="dashboard-content">
        <router-view></router-view>
      </section>
    </main>
  </div>
</template>

<style scoped>
.dashboard-layout { display: flex; min-height: 100vh; background: #f4f6f5; font-family: sans-serif; }
.sidebar { width: 260px; background: #1e3a27; color: white; display: flex; flex-direction: column; }
.sidebar-brand { padding: 20px; display: flex; align-items: center; gap: 10px; border-bottom: 1px solid rgba(255,255,255,0.1); }
.brand-icon { background: white; color: #1e3a27; font-weight: bold; padding: 10px; border-radius: 8px; }
.sidebar-brand h2 { margin: 0; font-size: 18px; }
.sidebar-brand span { font-size: 12px; color: #a0b8a8; }
.sidebar-label { padding: 20px 20px 10px; font-size: 11px; color: #a0b8a8; font-weight: bold; }
.sidebar-menu { display: flex; flex-direction: column; }
.menu-item { padding: 12px 20px; color: #d1e0d5; text-decoration: none; font-size: 14px; display: flex; align-items: center; gap: 10px; }
.menu-item:hover, .menu-item.router-link-active { background: rgba(255,255,255,0.1); color: white; border-left: 4px solid #4caf50; }
.sidebar-bottom { margin-top: auto; padding: 20px; }
.logout-button { width: 100%; padding: 10px; background: transparent; color: #ff8a80; border: 1px solid #ff8a80; border-radius: 5px; cursor: pointer; }
.dashboard-main { flex: 1; display: flex; flex-direction: column; overflow-y: auto; }
.topbar { background: white; padding: 20px 40px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #eee; }
.topbar h2 { margin: 0; color: #245832; font-size: 20px; }
.admin-profile { display: flex; align-items: center; gap: 15px; }
.avatar { width: 40px; height: 40px; background: #d1e0d5; color: #1e3a27; border-radius: 50%; display: flex; justify-content: center; align-items: center; font-weight: bold; }
.admin-profile div { display: flex; flex-direction: column; }
.admin-profile strong { font-size: 14px; }
.admin-profile span { font-size: 12px; color: #6b776e; }
.dashboard-content { padding: 30px 40px; flex: 1; }
</style>