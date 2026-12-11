<script setup>
import { ref, onMounted } from 'vue';
import api from '../api';

const inspections = ref([]);
const readyApps = ref([]);
const loading = ref(true);
const showModal = ref(false);
const isSubmitting = ref(false);

const form = ref({
  application_id: '',
  inspection_type: 'Sanitary',
  inspection_date: new Date().toISOString().split('T')[0],
  result: 'Passed',
  findings: ''
});

async function fetchData() {
  loading.value = true;
  try {
    const [inspRes, readyRes] = await Promise.all([
      api.get('/inspections'),
      api.get('/inspections/ready')
    ]);
    inspections.value = inspRes.data || [];
    readyApps.value = readyRes.data || [];
  } catch (error) {
    console.error(error);
    alert("Failed to load inspections.");
  } finally {
    loading.value = false;
  }
}

function openModal() {
  if (readyApps.value.length === 0) {
    alert("No applications are currently ready for inspection.");
    return;
  }
  form.value.application_id = readyApps.value[0].application_id;
  showModal.value = true;
}

async function submitInspection() {
  isSubmitting.value = true;
  try {
    const res = await api.post('/inspections', form.value);
    alert(res.data.message);
    showModal.value = false;
    fetchData();
  } catch (error) {
    alert(error.response?.data?.message || "Failed to record inspection.");
  } finally {
    isSubmitting.value = false;
  }
}

onMounted(fetchData);
</script>

<template>
  <div class="content-area">
    <div class="page-header" style="display: flex; justify-content: space-between; align-items: center;">
      <div>
        <h2>Inspections Management</h2>
        <p>Schedule and record physical business inspections.</p>
      </div>
      <button @click="openModal" class="btn-primary">+ Record Inspection</button>
    </div>

    <div class="main-card">
      <div v-if="loading" class="loading-text">Loading inspections...</div>
      <table v-else class="data-table">
        <thead>
          <tr>
            <th>Business Name</th>
            <th>Applicant</th>
            <th>Type</th>
            <th>Date</th>
            <th>Result</th>
            <th>Findings</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="insp in inspections" :key="insp.inspection_id">
            <td><strong>{{ insp.business_name }}</strong></td>
            <td>{{ insp.applicant_name }}</td>
            <td>{{ insp.inspection_type }}</td>
            <td>{{ new Date(insp.inspection_date).toLocaleDateString() }}</td>
            <td>
              <span :class="['status-badge', insp.result.toLowerCase()]">{{ insp.result }}</span>
            </td>
            <td>{{ insp.findings || 'None' }}</td>
          </tr>
          <tr v-if="inspections.length === 0">
            <td colspan="6" class="text-center">No inspections recorded yet.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- MODAL -->
    <div v-if="showModal" class="modal-overlay">
      <div class="modal-content">
        <h3>Record Inspection</h3>
        
        <div class="form-group">
          <label>Select Application</label>
          <select v-model="form.application_id" class="form-control">
            <option v-for="app in readyApps" :key="app.application_id" :value="app.application_id">
              #{{ app.application_id }} - {{ app.business_name }}
            </option>
          </select>
        </div>

        <div class="form-group">
          <label>Inspection Type</label>
          <select v-model="form.inspection_type" class="form-control">
            <option value="Sanitary">Sanitary</option>
            <option value="Fire Safety">Fire Safety</option>
            <option value="Zoning">Zoning</option>
          </select>
        </div>

        <div class="form-group">
          <label>Date</label>
          <input v-model="form.inspection_date" type="date" class="form-control" />
        </div>

        <div class="form-group">
          <label>Result</label>
          <select v-model="form.result" class="form-control">
            <option value="Passed">Passed</option>
            <option value="Failed">Failed</option>
          </select>
        </div>

        <div class="form-group">
          <label>Findings (Optional)</label>
          <textarea v-model="form.findings" class="form-control" rows="2"></textarea>
        </div>

        <div class="modal-actions">
          <button @click="showModal = false" class="btn-cancel" :disabled="isSubmitting">Cancel</button>
          <button @click="submitInspection" class="btn-primary" :disabled="isSubmitting">
            {{ isSubmitting ? 'Saving...' : 'Save Inspection' }}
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
.main-card { background: white; border-radius: 8px; padding: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
.data-table { width: 100%; border-collapse: collapse; }
.data-table th { text-align: left; padding: 12px; background: #f8f9fa; border-bottom: 2px solid #e9ecef; }
.data-table td { padding: 12px; border-bottom: 1px solid #e9ecef; font-size: 14px; }
.text-center { text-align: center; padding: 30px !important; color: #666; }
.status-badge { padding: 5px 10px; border-radius: 20px; font-size: 12px; font-weight: bold; }
.passed { background: #e8f5e9; color: #2e7d32; }
.failed { background: #ffebee; color: #c62828; }
.btn-primary { background: #245832; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer; font-weight: bold; }
.btn-primary:disabled { background: #999; }
.modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; justify-content: center; align-items: center; z-index: 1000; }
.modal-content { background: white; padding: 30px; border-radius: 8px; width: 100%; max-width: 500px; }
.form-group { margin-bottom: 15px; }
.form-group label { display: block; margin-bottom: 5px; font-weight: bold; font-size: 14px; color: #333; }
.form-control { width: 100%; padding: 10px; border: 1px solid #ccc; border-radius: 5px; font-size: 14px; box-sizing: border-box; }
.modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 25px; }
.btn-cancel { background: #f4f4f4; color: #333; border: 1px solid #ccc; padding: 10px 20px; border-radius: 5px; cursor: pointer; font-weight: bold; }
</style>