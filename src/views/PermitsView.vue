<script setup>
import { ref, onMounted } from 'vue';
import api from '../api';

const permits = ref([]);
const readyApps = ref([]);
const loading = ref(true);
const showModal = ref(false);
const isSubmitting = ref(false);

// Form state
const form = ref({
  application_id: '',
  permit_number: '',
  expiry_date: ''
});

async function fetchData() {
  loading.value = true;
  try {
    const [permitsRes, readyRes] = await Promise.all([
      api.get('/permits'),
      api.get('/permits/ready')
    ]);
    // Ensure we always have an array, even if the response is null
    permits.value = permitsRes.data || [];
    readyApps.value = readyRes.data || [];
  } catch (error) {
    console.error("Error fetching permits:", error);
    alert("Failed to load permits. Check the backend terminal for errors.");
  } finally {
    loading.value = false;
  }
}

function openModal() {
  if (readyApps.value.length === 0) {
    alert("There are no Approved applications waiting for a permit. Note: The applicant must have an application status of 'Approved' AND a payment status of 'Paid' before a permit can be issued.");
    return;
  }
  // Auto-generate a permit number like PERMIT-2026-XXXX
  const randomStr = Math.floor(1000 + Math.random() * 9000);
  form.value = {
    application_id: readyApps.value[0].application_id,
    permit_number: `PERMIT-${new Date().getFullYear()}-${randomStr}`,
    expiry_date: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0]
  };
  showModal.value = true;
}

async function submitPermit() {
  isSubmitting.value = true;
  try {
    const res = await api.post('/permits', form.value);
    alert(res.data.message);
    showModal.value = false;
    fetchData(); // Refresh list
  } catch (error) {
    alert(error.response?.data?.message || "Failed to issue permit.");
  } finally {
    isSubmitting.value = false;
  }
}

onMounted(() => {
  fetchData();
});
</script>

<template>
  <div class="content-area">
    <div class="page-header" style="display: flex; justify-content: space-between; align-items: center;">
      <div>
        <h2>Permits Management</h2>
        <p>Issue and track business permits.</p>
      </div>
      <button @click="openModal" class="btn-primary">+ Issue New Permit</button>
    </div>

    <div class="main-card">
      <div v-if="loading" class="loading-text">Loading permits...</div>
      
      <table v-else class="data-table">
        <thead>
          <tr>
            <th>Permit No.</th>
            <th>Business Name</th>
            <th>Applicant</th>
            <th>Issue Date</th>
            <th>Expiry Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="permit in permits" :key="permit.permit_id">
            <td><strong>{{ permit.permit_number }}</strong></td>
            <td>{{ permit.business_name }}</td>
            <td>{{ permit.applicant_name }}</td>
            <td>{{ permit.issue_date ? new Date(permit.issue_date).toLocaleDateString() : 'N/A' }}</td>
            <td>{{ permit.expiry_date ? new Date(permit.expiry_date).toLocaleDateString() : 'N/A' }}</td>
            <td>
              <!-- ADDED SAFETY CHECK HERE -->
              <span :class="['status-badge', permit.status ? permit.status.toLowerCase() : 'active']">
                {{ permit.status || 'Active' }}
              </span>
            </td>
          </tr>
          <tr v-if="permits.length === 0">
            <td colspan="6" class="text-center">No permits issued yet.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- MODAL FOR ISSUING PERMIT -->
    <div v-if="showModal" class="modal-overlay">
      <div class="modal-content">
        <h3>Issue New Permit</h3>
        <p style="color: #666; font-size: 14px; margin-bottom: 20px;">Select an approved application to generate a permit.</p>
        
        <div class="form-group">
          <label>Select Application</label>
          <select v-model="form.application_id" class="form-control">
            <option v-for="app in readyApps" :key="app.application_id" :value="app.application_id">
              #{{ app.application_id }} - {{ app.business_name }} ({{ app.applicant_name }})
            </option>
          </select>
        </div>

        <div class="form-group">
          <label>Permit Number</label>
          <input v-model="form.permit_number" type="text" class="form-control" />
        </div>

        <div class="form-group">
          <label>Expiry Date</label>
          <input v-model="form.expiry_date" type="date" class="form-control" />
        </div>

        <div class="modal-actions">
          <button @click="showModal = false" class="btn-cancel" :disabled="isSubmitting">Cancel</button>
          <button @click="submitPermit" class="btn-primary" :disabled="isSubmitting">
            {{ isSubmitting ? 'Issuing...' : 'Issue Permit' }}
          </button>
        </div>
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

.data-table { width: 100%; border-collapse: collapse; }
.data-table th { text-align: left; padding: 12px; background: #f8f9fa; border-bottom: 2px solid #e9ecef; color: #555; font-weight: 600; }
.data-table td { padding: 12px; border-bottom: 1px solid #e9ecef; font-size: 14px; }
.text-center { text-align: center; padding: 30px !important; color: #666; }

.status-badge { padding: 5px 10px; border-radius: 20px; font-size: 12px; font-weight: bold; }
.active { background: #e8f5e9; color: #2e7d32; }
.expired { background: #ffebee; color: #c62828; }

.btn-primary { background: #245832; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer; font-weight: bold; }
.btn-primary:hover { background: #1a4023; }
.btn-primary:disabled { background: #999; cursor: not-allowed; }

/* MODAL STYLES */
.modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; justify-content: center; align-items: center; z-index: 1000; }
.modal-content { background: white; padding: 30px; border-radius: 8px; width: 100%; max-width: 500px; }
.modal-content h3 { margin-top: 0; color: #245832; }
.form-group { margin-bottom: 15px; }
.form-group label { display: block; margin-bottom: 5px; font-weight: bold; font-size: 14px; color: #333; }
.form-control { width: 100%; padding: 10px; border: 1px solid #ccc; border-radius: 5px; font-size: 14px; box-sizing: border-box; }
.modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 25px; }
.btn-cancel { background: #f4f4f4; color: #333; border: 1px solid #ccc; padding: 10px 20px; border-radius: 5px; cursor: pointer; font-weight: bold; }
</style>