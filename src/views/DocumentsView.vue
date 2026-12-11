<script setup>
import { ref, computed, onMounted } from 'vue';
import api from '../api';

const documents = ref([]);
const loading = ref(true);
const search = ref('');
const filter = ref('all'); // all | pending | complete
const preview = ref(null);
const busyId = ref(null);

async function fetchDocuments() {
  loading.value = true;
  try {
    const res = await api.get('/documents');
    documents.value = res.data || [];
  } catch (error) {
    console.error('Error fetching documents:', error);
  } finally {
    loading.value = false;
  }
}

// Group documents by application so the admin can judge each applicant at once
const groups = computed(() => {
  const map = new Map();
  for (const doc of documents.value) {
    if (!map.has(doc.application_id)) {
      map.set(doc.application_id, {
        application_id: doc.application_id,
        business_name: doc.business_name,
        business_type: doc.business_type,
        applicant_name: doc.applicant_name,
        applicant_email: doc.applicant_email,
        application_status: doc.application_status,
        docs: []
      });
    }
    map.get(doc.application_id).docs.push(doc);
  }
  const term = search.value.trim().toLowerCase();
  return [...map.values()]
    .map((g) => ({ ...g, verified: g.docs.filter((d) => d.is_verified).length }))
    .filter((g) => !term || [g.business_name, g.applicant_name, g.applicant_email, String(g.application_id)]
      .some((v) => String(v || '').toLowerCase().includes(term)))
    .filter((g) => filter.value === 'all'
      || (filter.value === 'complete' ? g.verified === g.docs.length : g.verified < g.docs.length));
});

function driveId(url) {
  const m = String(url || '').match(/\/d\/([\w-]+)/) || String(url || '').match(/[?&]id=([\w-]+)/);
  return m ? m[1] : null;
}

function previewUrl(doc) {
  const id = driveId(doc.file_url);
  return id ? `https://drive.google.com/file/d/${id}/preview` : doc.file_url;
}

async function toggleVerify(doc) {
  busyId.value = doc.document_id;
  try {
    await api.patch(`/documents/${doc.document_id}/verify`, { is_verified: !doc.is_verified });
    doc.is_verified = !doc.is_verified;
  } catch (error) {
    alert(error.response?.data?.message || 'Unable to update the document.');
  } finally {
    busyId.value = null;
  }
}

onMounted(fetchDocuments);
</script>

<template>
  <div class="content-area">
    <div class="page-header">
      <div>
        <h2>Documents Management</h2>
        <p>Review the requirements applicants uploaded through the Google Form.</p>
      </div>
      <button class="btn-view" @click="fetchDocuments">🔄 Refresh</button>
    </div>

    <div class="filters">
      <input v-model="search" type="text" placeholder="Search business, applicant or application #" class="search-input" />
      <select v-model="filter" class="status-select">
        <option value="all">All applications</option>
        <option value="pending">Needs review</option>
        <option value="complete">All documents verified</option>
      </select>
    </div>

    <div v-if="loading" class="main-card loading-text">Loading documents...</div>
    <div v-else-if="groups.length === 0" class="main-card text-center">No documents found.</div>

    <div v-for="g in groups" :key="g.application_id" class="main-card group">
      <div class="group-head">
        <div>
          <h3>{{ g.business_name }} <small>#{{ g.application_id }}</small></h3>
          <p class="text-muted">{{ g.applicant_name }} · {{ g.applicant_email }} · {{ g.business_type }}</p>
        </div>
        <div class="group-right">
          <span :class="['status-badge', g.verified === g.docs.length ? 'approved' : 'submitted']">
            {{ g.verified }}/{{ g.docs.length }} verified
          </span>
          <router-link :to="`/applications/${g.application_id}`" class="link">Open application →</router-link>
        </div>
      </div>

      <table class="data-table">
        <thead>
          <tr><th>Requirement</th><th>Type</th><th>Uploaded</th><th>Status</th><th>Action</th></tr>
        </thead>
        <tbody>
          <tr v-for="doc in g.docs" :key="doc.document_id">
            <td><strong>{{ doc.document_name }}</strong></td>
            <td>{{ doc.file_type }}</td>
            <td>{{ doc.uploaded_at ? new Date(doc.uploaded_at).toLocaleDateString() : '—' }}</td>
            <td>
              <span :class="['status-badge', doc.is_verified ? 'approved' : 'pending']">
                {{ doc.is_verified ? 'Verified' : 'Pending' }}
              </span>
            </td>
            <td class="actions">
              <button class="btn-view" @click="preview = doc">Preview</button>
              <button
                :class="doc.is_verified ? 'btn-outline' : 'btn-verify'"
                :disabled="busyId === doc.document_id"
                @click="toggleVerify(doc)"
              >{{ doc.is_verified ? 'Unverify' : '✓ Verify' }}</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- PREVIEW MODAL -->
    <div v-if="preview" class="modal-backdrop" @click.self="preview = null">
      <div class="modal">
        <div class="modal-head">
          <div>
            <strong>{{ preview.document_name }}</strong>
            <span class="text-muted"> — {{ preview.business_name }}</span>
          </div>
          <div class="actions">
            <a :href="preview.file_url" target="_blank" rel="noopener" class="btn-outline">Open in Drive</a>
            <button
              :class="preview.is_verified ? 'btn-outline' : 'btn-verify'"
              :disabled="busyId === preview.document_id"
              @click="toggleVerify(preview)"
            >{{ preview.is_verified ? 'Unverify' : '✓ Verify' }}</button>
            <button class="btn-close" @click="preview = null">✕</button>
          </div>
        </div>
        <iframe :src="previewUrl(preview)" class="frame" allow="autoplay"></iframe>
        <p class="hint">Can’t see the file? Sign in to Google in this browser with an account that can access the form’s uploads, or click “Open in Drive”.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.content-area { padding: 20px 40px; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.page-header h2 { margin: 0; color: #245832; font-size: 24px; }
.page-header p { margin: 5px 0 0; color: #6b776e; }
.filters { display: flex; gap: 15px; margin-bottom: 20px; }
.search-input, .status-select { padding: 10px; border: 1px solid #ccc; border-radius: 5px; width: 280px; font-size: 14px; }
.main-card { background: white; border-radius: 8px; padding: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); margin-bottom: 20px; }
.group-head { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; }
.group-head h3 { margin: 0; color: #263d2c; font-size: 18px; }
.group-head small { color: #888; font-weight: normal; }
.group-head p { margin: 4px 0 0; font-size: 13px; }
.group-right { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }
.link { color: #245832; font-size: 13px; text-decoration: none; font-weight: 600; }
.data-table { width: 100%; border-collapse: collapse; }
.data-table th { text-align: left; padding: 10px 12px; background: #f8f9fa; border-bottom: 2px solid #e9ecef; font-size: 13px; color: #555; }
.data-table td { padding: 10px 12px; border-bottom: 1px solid #e9ecef; font-size: 14px; }
.text-muted { color: #888; }
.text-center { text-align: center; padding: 30px; color: #666; }
.loading-text { color: #666; }
.status-badge { padding: 5px 10px; border-radius: 20px; font-size: 12px; font-weight: bold; white-space: nowrap; }
.approved { background: #e8f5e9; color: #2e7d32; }
.submitted { background: #e3f2fd; color: #1976d2; }
.pending { background: #fff3e0; color: #f57c00; }
.actions { display: flex; gap: 8px; align-items: center; }
.btn-view, .btn-verify, .btn-outline, .btn-close { padding: 6px 12px; border-radius: 4px; font-size: 13px; cursor: pointer; text-decoration: none; border: 1px solid transparent; }
.btn-view { background: #245832; color: white; }
.btn-verify { background: #2e7d32; color: white; }
.btn-outline { background: white; color: #245832; border-color: #245832; }
.btn-close { background: #f1f1f1; color: #333; }
button:disabled { opacity: 0.6; cursor: wait; }
.modal-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.55); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 20px; }
.modal { background: white; border-radius: 8px; width: min(1000px, 100%); height: min(90vh, 900px); display: flex; flex-direction: column; overflow: hidden; }
.modal-head { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; border-bottom: 1px solid #e9ecef; gap: 12px; }
.frame { flex: 1; width: 100%; border: 0; background: #f4f4f4; }
.hint { margin: 0; padding: 8px 16px; font-size: 12px; color: #888; border-top: 1px solid #e9ecef; }
</style>