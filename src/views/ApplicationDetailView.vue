<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api from '../api';

const route = useRoute();
const router = useRouter();
const appId = route.params.id;

const data = ref(null);
const loading = ref(true);
const remarks = ref('');
const updating = ref(false);

async function fetchDetails() {
  try {
    const res = await api.get(`/applications/${appId}`);
    data.value = res.data;
  } catch (error) {
    console.error(error);
    alert("Failed to load details.");
  } finally {
    loading.value = false;
  }
}

async function updateStatus(newStatus) {
  if (newStatus === 'Rejected' && !remarks.value) {
    alert("Please provide a reason for rejection.");
    return;
  }
  if (!confirm(`Are you sure you want to mark this as ${newStatus}?`)) return;

  updating.value = true;
  try {
    const res = await api.patch(`/applications/${appId}/status`, {
      status: newStatus,
      remarks: remarks.value
    });
    alert(res.data.message);
    fetchDetails(); // Refresh the page data
  } catch (error) {
    alert(error.response?.data?.message || "Failed to update status.");
  } finally {
    updating.value = false;
  }
}

onMounted(() => {
  fetchDetails();
});
</script>

<template>
  <div class="content-area">
    <div v-if="loading" class="loading-text">Loading details...</div>
    
    <div v-else-if="data">
      <button @click="router.push('/applications')" class="btn-back">← Back to Applications</button>
      
      <div class="main-card" style="margin-top: 20px;">
        <div class="detail-header">
          <h2>Application #{{ data.application.application_id }}</h2>
          <span :class="['status-badge', data.application.status.toLowerCase().replace(' ', '-')]">
            {{ data.application.status }}
          </span>
        </div>

        <div class="grid">
          <div class="info-box">
            <h3>Applicant Info</h3>
            <p><strong>Name:</strong> {{ data.application.applicant_name }}</p>
            <p><strong>Email:</strong> {{ data.application.applicant_email }}</p>
          </div>
          <div class="info-box">
            <h3>Business Info</h3>
            <p><strong>Name:</strong> {{ data.application.business_name }}</p>
            <p><strong>Type:</strong> {{ data.application.business_type }}</p>
            <p><strong>Address:</strong> {{ data.application.business_address }}</p>
          </div>
        </div>

        <div class="action-box">
          <h3>Update Status</h3>
          <textarea v-model="remarks" placeholder="Add remarks (required for rejection)..." rows="3"></textarea>
          <div class="buttons">
            <button @click="updateStatus('Under Review')" :disabled="updating" class="btn-review">Mark Under Review</button>
            <button @click="updateStatus('Approved')" :disabled="updating" class="btn-approve">Approve</button>
            <button @click="updateStatus('Rejected')" :disabled="updating" class="btn-reject">Reject</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.content-area { padding: 20px 40px; }
.btn-back { background: none; border: none; color: #245832; cursor: pointer; font-size: 16px; margin-bottom: 15px; font-weight: bold; }
.main-card { background: white; border-radius: 8px; padding: 30px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
.detail-header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #eee; padding-bottom: 15px; margin-bottom: 20px; }
.detail-header h2 { margin: 0; color: #245832; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px; }
.info-box { background: #f9f9f9; padding: 20px; border-radius: 8px; border: 1px solid #eee; }
.info-box h3 { margin-top: 0; color: #333; border-bottom: 1px solid #ddd; padding-bottom: 10px; }
.info-box p { margin: 8px 0; color: #555; }
.action-box { background: #f4f8f5; padding: 20px; border-radius: 8px; border: 1px solid #d0e3d6; }
.action-box h3 { margin-top: 0; color: #245832; }
textarea { width: 100%; padding: 10px; border: 1px solid #ccc; border-radius: 5px; margin-bottom: 15px; font-family: inherit; resize: vertical; }
.buttons { display: flex; gap: 10px; }
.buttons button { padding: 10px 20px; border: none; border-radius: 5px; cursor: pointer; font-weight: bold; color: white; }
.btn-review { background: #f57c00; }
.btn-approve { background: #2e7d32; }
.btn-reject { background: #c62828; }
.buttons button:hover { opacity: 0.9; }
.buttons button:disabled { background: #aaa; cursor: not-allowed; }
.status-badge { padding: 6px 12px; border-radius: 20px; font-size: 14px; font-weight: bold; }
.submitted { background: #e3f2fd; color: #1976d2; }
.under-review { background: #fff3e0; color: #f57c00; }
.approved { background: #e8f5e9; color: #2e7d32; }
.rejected { background: #ffebee; color: #c62828; }
</style>