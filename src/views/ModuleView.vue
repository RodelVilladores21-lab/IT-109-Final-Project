<script setup>
// You can leave this empty for now
</script>

<template>
  <div class="content-area">
    <div class="page-header">
      <h2>OBPIS Module</h2>
      <p>OBPIS Administration Portal</p>
    </div>

    <div class="main-card">
      <div class="module-banner">
        <h2>📄 OBPIS Module</h2>
      </div>

      <div class="status-card">
        <div>
          <h3>Module status</h3>
          <p>Navigation is working. Database operations for this module are the next development step.</p>
        </div>
        <span class="status-badge">In development</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.content-area { padding: 20px 40px; }
.page-header { margin-bottom: 20px; }
.page-header h2 { margin: 0; color: #245832; font-size: 24px; }
.page-header p { margin: 5px 0 0 0; color: #6b776e; }

.main-card { background: white; border-radius: 8px; padding: 30px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }

.module-banner { background: #245832; color: white; padding: 20px 30px; border-radius: 8px; margin-bottom: 30px; }
.module-banner h2 { margin: 0; font-size: 24px; }

.status-card { border: 1px solid #eee; padding: 20px; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; background: #fafafa; }
.status-card h3 { margin: 0 0 5px 0; color: #333; }
.status-card p { margin: 0; color: #6b776e; font-size: 14px; }
.status-badge { color: #b26a00; font-weight: bold; font-size: 14px; }
</style>