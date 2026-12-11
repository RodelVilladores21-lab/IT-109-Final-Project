<script setup>
import { ref, onMounted } from "vue";
import api from "../api";

const databaseStatus = ref("Checking...");
const databaseMessage = ref("Connecting to server...");

const statistics = ref([
  { title: "Total Applications", value: "0", icon: "☐", color: "blue" },
  { title: "Under Review", value: "0", icon: "Q", color: "orange" },
  { title: "Approved", value: "0", icon: "✓", color: "green" },
  { title: "Issued Permits", value: "0", icon: "📄", color: "purple" }
]);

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

async function fetchStats() {
  try {
    const res = await api.get("/applications?limit=1");
    const counts = res.data.statusCounts;
    
    statistics.value[0].value = counts.All || "0";
    statistics.value[1].value = counts["Under Review"] || "0";
    statistics.value[2].value = counts["Approved"] || "0";
  } catch (error) {
    console.error("Failed to load stats", error);
  }
}

onMounted(() => {
  checkDatabase();
  fetchStats();
});
</script>

<template>
  <div>
    <div class="welcome-banner">
      <div>
        <h2>Welcome to OBPIS!</h2>
        <p>Manage business permit applications, inspections, payments and permits in one place.</p>
      </div>
    </div>

    <div class="section-heading">
      <h3>Application Overview</h3>
      <span>Live data from PostgreSQL</span>
    </div>

    <div class="statistics-grid">
      <div v-for="item in statistics" :key="item.title" class="stat-card">
        <div :class="['stat-icon', item.color]">{{ item.icon }}</div>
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
        <span :class="['connection-status', databaseStatus === 'Connected' ? 'online' : 'offline']">
            ● {{ databaseStatus }}
        </span>
    </div>
  </div>
</template>

<style scoped>
.welcome-banner { background: linear-gradient(135deg, #245832 0%, #3d7a4f 100%); color: white; padding: 30px; border-radius: 12px; margin-bottom: 30px; }
.welcome-banner h2 { margin: 0 0 10px; }
.welcome-banner p { margin: 0; opacity: 0.9; }
.section-heading { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 20px; }
.section-heading h3 { margin: 0; color: #245832; }
.section-heading span { font-size: 13px; color: #6b776e; }
.statistics-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 40px; }
.stat-card { background: white; padding: 20px; border-radius: 12px; display: flex; align-items: center; gap: 15px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
.stat-icon { width: 50px; height: 50px; border-radius: 10px; display: flex; justify-content: center; align-items: center; font-size: 20px; }
.stat-icon.blue { background: #e3f2fd; color: #1976d2; }
.stat-icon.orange { background: #fff3e0; color: #f57c00; }
.stat-icon.green { background: #e8f5e9; color: #2e7d32; }
.stat-icon.purple { background: #f3e5f5; color: #7b1fa2; }
.stat-card p { margin: 0; color: #6b776e; font-size: 13px; }
.stat-card h2 { margin: 5px 0 0; color: #333; font-size: 24px; }
.connection-card { background: white; padding: 20px; border-radius: 12px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
.connection-card h4 { margin: 0 0 5px; color: #333; }
.connection-card p { margin: 0; color: #6b776e; font-size: 13px; }
.connection-status { padding: 8px 16px; border-radius: 20px; font-size: 13px; font-weight: bold; }
.connection-status.online { background: #e8f5e9; color: #2e7d32; }
.connection-status.offline { background: #ffebee; color: #c62828; }
</style>