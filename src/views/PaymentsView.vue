<script setup>
import { ref, onMounted } from 'vue';
import api from '../api';

const payments = ref([]);
const readyApps = ref([]);
const loading = ref(true);
const showModal = ref(false);
const isSubmitting = ref(false);

const form = ref({
  application_id: '',
  amount: '500.00', // Default amount
  payment_method: 'GCash',
  reference_number: ''
});

async function fetchData() {
  loading.value = true;
  try {
    const [paymentsRes, readyRes] = await Promise.all([
      api.get('/payments'),
      api.get('/payments/ready')
    ]);
    payments.value = paymentsRes.data || [];
    readyApps.value = readyRes.data || [];
  } catch (error) {
    console.error("Error fetching payments:", error);
    alert("Failed to load payments.");
  } finally {
    loading.value = false;
  }
}

function openModal() {
  if (readyApps.value.length === 0) {
    alert("There are no Approved applications waiting for payment.");
    return;
  }
  form.value = {
    application_id: readyApps.value[0].application_id,
    amount: '500.00',
    payment_method: 'GCash',
    reference_number: 'REF-' + Math.floor(100000 + Math.random() * 900000)
  };
  showModal.value = true;
}

async function submitPayment() {
  isSubmitting.value = true;
  try {
    const res = await api.post('/payments', form.value);
    alert(res.data.message);
    showModal.value = false;
    fetchData(); // Refresh list
  } catch (error) {
    alert(error.response?.data?.message || "Failed to record payment.");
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
        <h2>Payments Management</h2>
        <p>Track permit fees and transactions.</p>
      </div>
      <button @click="openModal" class="btn-primary">+ Record Payment</button>
    </div>

    <div class="main-card">
      <div v-if="loading" class="loading-text">Loading payments...</div>
      
      <table v-else class="data-table">
        <thead>
          <tr>
            <th>Business Name</th>
            <th>Applicant</th>
            <th>Amount</th>
            <th>Method</th>
            <th>Reference No.</th>
            <th>Status</th>
            <th>Date Paid</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="pay in payments" :key="pay.payment_id">
            <td><strong>{{ pay.business_name }}</strong></td>
            <td>{{ pay.applicant_name }}</td>
            <td>₱{{ pay.amount }}</td>
            <td>{{ pay.payment_method }}</td>
            <td>{{ pay.reference_number || 'N/A' }}</td>
            <td>
              <span :class="['status-badge', pay.status ? pay.status.toLowerCase() : 'paid']">
                {{ pay.status }}
              </span>
            </td>
            <td>{{ pay.payment_date ? new Date(pay.payment_date).toLocaleDateString() : 'N/A' }}</td>
          </tr>
          <tr v-if="payments.length === 0">
            <td colspan="7" class="text-center">No payments recorded yet.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- RECORD PAYMENT MODAL -->
    <div v-if="showModal" class="modal-overlay">
      <div class="modal-content">
        <h3>Record Payment</h3>
        <p style="color: #666; font-size: 14px; margin-bottom: 20px;">Record the permit fee for an approved application.</p>
        
        <div class="form-group">
          <label>Select Application</label>
          <select v-model="form.application_id" class="form-control">
            <option v-for="app in readyApps" :key="app.application_id" :value="app.application_id">
              #{{ app.application_id }} - {{ app.business_name }} ({{ app.applicant_name }})
            </option>
          </select>
        </div>

        <div class="form-group">
          <label>Amount (₱)</label>
          <input v-model="form.amount" type="number" step="0.01" class="form-control" />
        </div>

        <div class="form-group">
          <label>Payment Method</label>
          <select v-model="form.payment_method" class="form-control">
            <option value="GCash">GCash</option>
            <option value="Cash">Cash</option>
            <option value="Bank Transfer">Bank Transfer</option>
          </select>
        </div>

        <div class="form-group">
          <label>Reference Number (Optional)</label>
          <input v-model="form.reference_number" type="text" class="form-control" placeholder="e.g., REF-123456" />
        </div>

        <div class="modal-actions">
          <button @click="showModal = false" class="btn-cancel" :disabled="isSubmitting">Cancel</button>
          <button @click="submitPayment" class="btn-primary" :disabled="isSubmitting">
            {{ isSubmitting ? 'Recording...' : 'Record Payment' }}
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
.paid { background: #e8f5e9; color: #2e7d32; }
.pending { background: #fff3e0; color: #f57c00; }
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