<script setup>
import { ref, onMounted } from 'vue';
import api from '../api';

const users = ref([]);
const loading = ref(true);

async function fetchUsers() {
  loading.value = true;
  try {
    const res = await api.get('/users');
    users.value = res.data;
  } catch (error) {
    console.error("Error fetching users:", error);
    alert("Failed to load users. Ensure you are logged in as Admin.");
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  fetchUsers();
});
</script>

<template>
  <div class="content-area">
    <div class="page-header">
      <h2>User Management</h2>
      <p>View all registered applicants and administrators.</p>
    </div>

    <div class="main-card">
      <div v-if="loading" class="loading-text">Loading users...</div>
      
      <table v-else class="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Full Name</th>
            <th>Username</th>
            <th>Email</th>
            <th>Role</th>
            <th>Date Registered</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in users" :key="user.user_id">
            <td>#{{ user.user_id }}</td>
            <td><strong>{{ user.full_name }}</strong></td>
            <td>@{{ user.username }}</td>
            <td>{{ user.email }}</td>
            <td>
              <span :class="['role-badge', user.role]">
                {{ user.role.toUpperCase() }}
              </span>
            </td>
            <td>{{ new Date(user.created_at).toLocaleDateString() }}</td>
          </tr>
          <tr v-if="users.length === 0">
            <td colspan="6" class="text-center">No users found.</td>
          </tr>
        </tbody>
      </table>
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
.role-badge { padding: 5px 10px; border-radius: 20px; font-size: 12px; font-weight: bold; }
.applicant { background: #e3f2fd; color: #1976d2; }
.admin { background: #f3e5f5; color: #7b1fa2; }
</style>