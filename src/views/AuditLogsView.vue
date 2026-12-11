<script setup>
import { ref, onMounted } from 'vue';
import api from '../api';

const logs = ref([]);
const loading = ref(true);

onMounted(async () => {
  try {
    const res = await api.get('/audit-logs');
    logs.value = res.data;
  } catch (error) {
    console.error("Error fetching logs:", error);
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <div class="content-area">
    <div class="page-header">
      <h2>Audit Logs</h2>
      <p>Monitor system activities and administrator actions.</p>
    </div>

    <div class="main-card">
      <div v-if="loading" class="loading-text">Loading audit logs...</div>
      
      <div v-else class="logs-container">
        <div v-for="log in logs" :key="log.log_id" class="log-item">
          <div class="log-icon">📄</div>
          <div class="log-content">
            <div class="log-header">
              <strong>{{ log.action }}</strong>
              <span class="log-time">{{ new Date(log.created_at).toLocaleString() }}</span>
            </div>
            <p>{{ log.description }}</p>
            <small>Performed by: {{ log.performed_by || 'System' }}</small>
          </div>
        </div>
        <p v-if="logs.length === 0" class="text-center">No activity recorded yet.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.content-area { padding: 20px 40px; }
.page-header { margin-bottom: 20px; }
.page-header h2 { margin: 0; color: #245832; font-size: 24px; }
.page-header p { margin: 5px 0 0 0; color: #6b776e; }
.main-card { background: white; border-radius: 8px; padding: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
.logs-container { display: flex; flex-direction: column; gap: 15px; }
.log-item { display: flex; gap: 15px; padding: 15px; border-left: 4px solid #245832; background: #f8f9fa; border-radius: 4px; }
.log-icon { font-size: 20px; }
.log-content { flex: 1; }
.log-header { display: flex; justify-content: space-between; margin-bottom: 5px; }
.log-header strong { color: #245832; }
.log-time { font-size: 12px; color: #888; }
.log-content p { margin: 0 0 5px 0; font-size: 14px; color: #333; }
.log-content small { color: #666; }
.text-center { text-align: center; color: #666; padding: 20px; }
</style>