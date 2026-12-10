const API_BASE = import.meta.env.VITE_API_URL || '/api';
const TOKEN_STORAGE_KEY = 'rifa_admin_token';

export function getStoredAdminToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
}

export function setStoredAdminToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

async function requestJson(url, options = {}, { requireAuth = false } = {}) {
  const headers = { ...(options.headers || {}) };
  if (requireAuth) {
    const token = getStoredAdminToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (res.status === 401 && requireAuth) {
    setStoredAdminToken('');
    window.dispatchEvent(new CustomEvent('rifa:unauthorized'));
  }

  if (!res.ok) {
    throw new Error(data.message || 'Error en la petición al servidor');
  }
  return data;
}

/**
 * Cliente API para el Sistema de Rifas
 */
export const api = {
  // Autenticación Administrador
  async loginAdmin({ username, password }) {
    const data = await requestJson(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    if (data.token) {
      setStoredAdminToken(data.token);
    }
    return data;
  },

  async verifyAdminSession() {
    const token = getStoredAdminToken();
    if (!token) return null;
    try {
      const data = await requestJson(`${API_BASE}/auth/me`, {}, { requireAuth: true });
      return data.admin || null;
    } catch {
      return null;
    }
  },

  logoutAdmin() {
    setStoredAdminToken('');
    localStorage.removeItem('rifa_admin_auth');
  },

  // Rifas
  async getRaffles() {
    const data = await requestJson(`${API_BASE}/raffles`);
    return data.data;
  },

  async getRaffleById(id) {
    const data = await requestJson(`${API_BASE}/raffles/${id}`);
    return data.data;
  },

  async createRaffle(raffleData) {
    return requestJson(
      `${API_BASE}/raffles`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(raffleData),
      },
      { requireAuth: true }
    );
  },

  async deleteRaffle(id) {
    return requestJson(
      `${API_BASE}/raffles/${id}`,
      { method: 'DELETE' },
      { requireAuth: true }
    );
  },

  async resetRaffle(id) {
    return requestJson(
      `${API_BASE}/raffles/${id}/reset`,
      { method: 'POST' },
      { requireAuth: true }
    );
  },

  // Boletos / Números
  async getTickets(raffleId) {
    const data = await requestJson(`${API_BASE}/raffles/${raffleId}/tickets`);
    return data.data;
  },

  async reserveTickets(raffleId, reservationData) {
    return requestJson(`${API_BASE}/raffles/${raffleId}/tickets/reserve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reservationData),
    });
  },

  async assignTickets(raffleId, payload) {
    return requestJson(
      `${API_BASE}/raffles/${raffleId}/tickets/assign`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
      { requireAuth: true }
    );
  },

  async updateTicketStatus(raffleId, number, status, extraData = {}) {
    return requestJson(
      `${API_BASE}/raffles/${raffleId}/tickets/${number}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, ...extraData }),
      },
      { requireAuth: true }
    );
  },

  async bulkUpdateTickets(raffleId, numbers, status) {
    return requestJson(
      `${API_BASE}/raffles/${raffleId}/tickets/bulk-update`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ numbers, status }),
      },
      { requireAuth: true }
    );
  },

  // Personas / Clientes Frecuentes (uso interno administrador)
  async getCustomers(search = '') {
    const qs = search ? `?search=${encodeURIComponent(search)}` : '';
    const data = await requestJson(`${API_BASE}/customers${qs}`, {}, { requireAuth: true });
    return data.data;
  },

  async createCustomer(customerData) {
    return requestJson(
      `${API_BASE}/customers`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(customerData),
      },
      { requireAuth: true }
    );
  },

  async updateCustomer(id, customerData) {
    return requestJson(
      `${API_BASE}/customers/${id}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(customerData),
      },
      { requireAuth: true }
    );
  },

  async deleteCustomer(id) {
    return requestJson(
      `${API_BASE}/customers/${id}`,
      { method: 'DELETE' },
      { requireAuth: true }
    );
  },
};
