import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import LoginView from '../views/LoginView.vue'
import AdminLayout from '../components/AdminLayout.vue'

// Views
import DashboardView from '../views/DashboardView.vue'
import ApplicationsView from '../views/ApplicationsView.vue'
import ApplicationDetailView from '../views/ApplicationDetailView.vue'
import AuditLogsView from '../views/AuditLogsView.vue'
import ModuleView from '../views/ModuleView.vue'
import UsersView from '../views/UsersView.vue'
import PermitsView from '../views/PermitsView.vue'
import InspectionsView from '../views/InspectionsView.vue'
import PaymentsView from '../views/PaymentsView.vue'
import DocumentsView from '../views/DocumentsView.vue'

// Route Guard to protect Admin routes
const requireAdmin = (to, from, next) => {
  const token = localStorage.getItem("token");
  const userString = localStorage.getItem("user");
  
  if (!token || !userString) {
    return next("/login"); // Not logged in, go to login
  }

  const user = JSON.parse(userString);

  if (user.role !== "admin") {
    alert("Access Denied. Administrator privileges required.");
    return next("/"); // Logged in, but not an admin
  }

  next(); // They are an admin, let them pass
};

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', component: HomeView },
    { path: '/login', component: LoginView },
    
    // Admin Pages wrapped in Layout & Guard
    {
      path: '/',
      component: AdminLayout,
      beforeEnter: requireAdmin,
      children: [
        { path: 'dashboard', component: DashboardView },
        { path: 'applications', component: ApplicationsView },
        { path: 'applications/:id', component: ApplicationDetailView },
        { path: 'audit-logs', component: AuditLogsView },
        { path: 'users', component: UsersView },
        { path: 'documents', component: DocumentsView },
        { path: 'inspections', component: InspectionsView },
        { path: 'payments', component: PaymentsView },
        { path: 'permits', component: PermitsView },
      ]
    }
  ]
})

export default router