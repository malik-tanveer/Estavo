// Estavo Central API Client (SOFOTONIC)
const API_BASE = import.meta.env.VITE_API_URL || '/api';

class ApiClient {
  constructor() {
    this.token = localStorage.getItem('estavo_token') || null;
  }

  setToken(token) {
    this.token = token;
    if (token) {
      localStorage.setItem('estavo_token', token);
    } else {
      localStorage.removeItem('estavo_token');
    }
  }

  getToken() {
    return this.token || localStorage.getItem('estavo_token');
  }

  async request(endpoint, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers,
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.message || `Request failed with status ${res.status}`);
      }

      return data;
    } catch (err) {
      // If server is not responding, fallback to local seeded mock data if available
      console.warn(`API call to ${endpoint} failed:`, err.message);
      throw err;
    }
  }

  // --- Auth & User ---
  async login(email, password) {
    const res = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (res.token) this.setToken(res.token);
    return res;
  }

  async register(data) {
    const res = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (res.token) this.setToken(res.token);
    return res;
  }

  async getMe() {
    return this.request('/auth/me');
  }

  async switchRole(role) {
    const res = await this.request('/auth/switch-role', {
      method: 'POST',
      body: JSON.stringify({ role }),
    });
    if (res.token) this.setToken(res.token);
    return res;
  }

  async updateProfile(data) {
    return this.request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  logout() {
    this.setToken(null);
    localStorage.removeItem('estavo_user');
    localStorage.removeItem('estavo_org');
  }

  // --- Marketplace ---
  async getListings(params = {}) {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== '' && v !== null) q.append(k, v);
    }
    return this.request(`/marketplace/listings?${q.toString()}`);
  }

  async getListing(id) {
    return this.request(`/marketplace/listings/${id}`);
  }

  async createListing(data) {
    return this.request('/marketplace/listings', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async submitInquiry(data) {
    return this.request('/marketplace/inquiries', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getInquiries() {
    return this.request('/marketplace/inquiries');
  }

  async toggleFavorite(listingId) {
    return this.request(`/marketplace/favorites/${listingId}`, { method: 'POST' });
  }

  async getFavorites() {
    return this.request('/marketplace/favorites');
  }

  // --- Properties & Units ---
  async getProperties() {
    return this.request('/properties');
  }

  async getProperty(id) {
    return this.request(`/properties/${id}`);
  }

  async createProperty(data) {
    return this.request('/properties', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateProperty(id, data) {
    return this.request(`/properties/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteProperty(id) {
    return this.request(`/properties/${id}`, { method: 'DELETE' });
  }

  async addUnit(propertyId, data) {
    return this.request(`/properties/${propertyId}/units`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateUnit(unitId, data) {
    return this.request(`/properties/units/${unitId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteUnit(unitId) {
    return this.request(`/properties/units/${unitId}`, { method: 'DELETE' });
  }

  // --- Tenants ---
  async getTenants() {
    return this.request('/tenants');
  }

  async getTenant(id) {
    return this.request(`/tenants/${id}`);
  }

  async createTenant(data) {
    return this.request('/tenants', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateTenant(id, data) {
    return this.request(`/tenants/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async vacateTenant(id) {
    return this.request(`/tenants/${id}/vacate`, { method: 'POST' });
  }

  // --- Finance & Accounting ---
  async getFinanceSummary() {
    return this.request('/finance/summary');
  }

  async getInvoices() {
    return this.request('/finance/invoices');
  }

  async generateMonthlyInvoices(billingPeriod, dueDate) {
    return this.request('/finance/invoices/generate-monthly', {
      method: 'POST',
      body: JSON.stringify({ billingPeriod, dueDate }),
    });
  }

  async recordPayment(data) {
    return this.request('/finance/payments', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getPayments() {
    return this.request('/finance/payments');
  }

  async getExpenses() {
    return this.request('/finance/expenses');
  }

  async createExpense(data) {
    return this.request('/finance/expenses', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async deleteExpense(id) {
    return this.request(`/finance/expenses/${id}`, { method: 'DELETE' });
  }

  // --- Operations & Maintenance ---
  async getMaintenance() {
    return this.request('/operations/maintenance');
  }

  async createMaintenance(data) {
    return this.request('/operations/maintenance', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateMaintenance(id, data) {
    return this.request(`/operations/maintenance/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async getStaff() {
    return this.request('/operations/staff');
  }

  async getActivityLogs() {
    return this.request('/operations/activity');
  }

  async getNotifications() {
    return this.request('/operations/notifications');
  }

  async markAllNotificationsRead() {
    return this.request('/operations/notifications/read-all', { method: 'PUT' });
  }

  // --- Reports ---
  async getDashboardStats() {
    return this.request('/reports/dashboard-stats');
  }

  // --- Admin ---
  async getAdminStats() {
    return this.request('/admin/stats');
  }

  async getAdminUsers() {
    return this.request('/admin/users');
  }

  async updateAdminUserStatus(id, status) {
    return this.request(`/admin/users/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  async getAdminListings() {
    return this.request('/admin/listings');
  }

  async updateAdminListingStatus(id, status) {
    return this.request(`/admin/listings/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }
}

export const api = new ApiClient();
export default api;
