<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import api from '../api';

const router = useRouter();
const applications = ref([]);
const loading = ref(true);
const search = ref('');
const statusFilter = ref('');
const pagination = ref({ page: 1, totalPages: 1 });
const newCount = ref(0);
let lastTotal = null;
let pollTimer;

async function fetchApplications(silent = false) {
  if (!silent) loading.value = true;
  try {
    const res = await api.get('/applications', {
      params: {
        search: search.value,
        status: statusFilter.value,
        page: pagination.value.page,
        limit: 10
      }
    });
    applications.value = res.data.applications;
    pagination.value = res.data.pagination;

    // Detect new Google Form submissions since the last check
    const total = res.data.statusCounts?.All ?? 0;
    if (lastTotal !== null && total > lastTotal) newCount.value += total - lastTotal;
    lastTotal = total;
  } catch (error) {
    console.error("Error fetching applications:", error);
    if (!silent) alert("Failed to load applications. Ensure you are logged in as Admin.");
  } finally {
    loading.value = false;
  }
}

function showNew() {
  newCount.value = 0;
  search.value = '';
  statusFilter.value = '';
  pagination.value.page = 1;
  fetchApplications();
}

let searchTimeout;
watch(search, () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    pagination.value.page = 1;
    fetchApplications();
  }, 500);
});

watch(statusFilter, () => {
  pagination.value.page = 1;
  fetchApplications();
});

onMounted(() => {
  fetchApplications();
  // Check for new submissions every 15 seconds
  pollTimer = setInterval(() => fetchApplications(true), 15000);
});

onUnmounted(() => clearInterval(pollTimer));
</script>

<template>
  <div class="content-area">
    <div class="page-header" style="display: flex; justify-content: space-between; align-items: center;">
      <div>
        <h2>Applications</h2>
        <p>Manage business permit applications.</p>
      </div>
      <!-- REFRESH BUTTON -->
      <button @click="fetchApplications()" class="btn-primary" style="padding: 8px 15px; background: #245832; color: white; border: none; border-radius: 5px; cursor: pointer;">
        🔄 Refresh List
      </button>
    </div>

    <div v-if="newCount > 0" class="new-alert">
      🔔 {{ newCount }} new application{{ newCount > 1 ? 's' : '' }} received from the Google Form.
      <button @click="showNew" class="btn-view">Show latest</button>
    </div>

    <div class="main-card">
      <div class="filters">
        <input v-model="search" type="text" placeholder="Search by business or applicant..." class="search-input" />
        <select v-model="statusFilter" class="status-select">
          <option value="">All Statuses</option>
          <option value="Submitted">Submitted</option>
          <option value="Under Review">Under Review</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      <div v-if="loading" class="loading-text">Loading applications...</div>
      
      <table v-else class="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Applicant</th>
            <th>Business Name</th>
            <th>Status</th>
            <th>Date Submitted</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="app in applications" :key="app.application_id">
            <td>#{{ app.application_id }}</td>
            <td>
              <strong>{{ app.applicant_name }}</strong><br/>
              <small class="text-muted">{{ app.applicant_email }}</small>
            </td>
            <td>{{ app.business_name }}</td>
            <td>
              <span :class="['status-badge', app.status.toLowerCase().replace(' ', '-')]">
                {{ app.status }}
              </span>
            </td>
            <td>{{ app.date_submitted ? new Date(app.date_submitted).toLocaleDateString() : 'N/A' }}</td>
            <td>
              <button @click="$router.push(`/applications/${app.application_id}`)" class="btn-view">View Details</button>
            </td>
          </tr>
          <tr v-if="applications.length === 0">
            <td colspan="6" class="text-center">No applications found.</td>
          </tr>
        </tbody>
      </table>

      <!-- SHOW PAGINATION -->
      <div class="pagination" v-if="pagination.totalPages > 1" style="margin-top: 20px; display: flex; justify-content: space-between; align-items: center;">
        <button :disabled="pagination.page === 1" @click="pagination.page--; fetchApplications()" style="padding: 8px 15px;">Previous</button>
        <span>Page {{ pagination.page }} of {{ pagination.totalPages }}</span>
        <button :disabled="pagination.page === pagination.totalPages" @click="pagination.page++; fetchApplications()" style="padding: 8px 15px;">Next</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.content-area { padding: 20px 40px; }
.new-alert { display: flex; justify-content: space-between; align-items: center; background: #e3f2fd; color: #0d47a1; border: 1px solid #90caf9; border-radius: 8px; padding: 12px 16px; margin-bottom: 16px; font-weight: 600; }
.page-header { margin-bottom: 20px; }
.page-header h2 { margin: 0; color: #245832; font-size: 24px; }
.page-header p { margin: 5px 0 0 0; color: #6b776e; }
.main-card { background: white; border-radius: 8px; padding: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
.filters { display: flex; gap: 15px; margin-bottom: 20px; }
.search-input, .status-select { padding: 10px; border: 1px solid #ccc; border-radius: 5px; width: 250px; font-size: 14px; }
.data-table { width: 100%; border-collapse: collapse; }
.data-table th { text-align: left; padding: 12px; background: #f8f9fa; border-bottom: 2px solid #e9ecef; color: #555; font-weight: 600; }
.data-table td { padding: 12px; border-bottom: 1px solid #e9ecef; font-size: 14px; }
.text-muted { color: #888; }
.text-center { text-align: center; padding: 30px !important; color: #666; }
.status-badge { padding: 5px 10px; border-radius: 20px; font-size: 12px; font-weight: bold; }
.submitted { background: #e3f2fd; color: #1976d2; }
.under-review { background: #fff3e0; color: #f57c00; }
.approved { background: #e8f5e9; color: #2e7d32; }
.rejected { background: #ffebee; color: #c62828; }
.btn-view { padding: 6px 12px; background: #245832; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 13px; }
.btn-view:hover { background: #1a4023; }
.pagination { display: flex; justify-content: space-between; align-items: center; margin-top: 20px; }
.pagination button { padding: 8px 15px; border: 1px solid #ccc; background: white; cursor: pointer; border-radius: 4px; }
.pagination button:disabled { background: #f4f4f4; cursor: not-allowed; color: #aaa; }
</style>