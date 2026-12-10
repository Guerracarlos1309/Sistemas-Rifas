const API_BASE = import.meta.env.VITE_API_URL || '/api';

/**
 * Cliente API para el Sistema de Rifas
 */
export const api = {
  // Rifas
  async getRaffles() {
    const res = await fetch(`${API_BASE}/raffles`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error al obtener las rifas');
    return data.data;
  },

  async getRaffleById(id) {
    const res = await fetch(`${API_BASE}/raffles/${id}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error al obtener la rifa');
    return data.data;
  },

  async createRaffle(raffleData) {
    const res = await fetch(`${API_BASE}/raffles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(raffleData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error al crear la rifa');
    return data;
  },

  async deleteRaffle(id) {
    const res = await fetch(`${API_BASE}/raffles/${id}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error al eliminar la rifa');
    return data;
  },

  async resetRaffle(id) {
    const res = await fetch(`${API_BASE}/raffles/${id}/reset`, {
      method: 'POST',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error al reiniciar la rifa');
    return data;
  },

  // Boletos / Números
  async getTickets(raffleId) {
    const res = await fetch(`${API_BASE}/raffles/${raffleId}/tickets`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error al cargar boletos');
    return data.data;
  },

  async reserveTickets(raffleId, reservationData) {
    const res = await fetch(`${API_BASE}/raffles/${raffleId}/tickets/reserve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reservationData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error al reservar boletos');
    return data;
  },

  async assignTickets(raffleId, payload) {
    const res = await fetch(`${API_BASE}/raffles/${raffleId}/tickets/assign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error al asignar números');
    return data;
  },

  async updateTicketStatus(raffleId, number, status, extraData = {}) {
    const res = await fetch(`${API_BASE}/raffles/${raffleId}/tickets/${number}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, ...extraData }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error al actualizar boleto');
    return data;
  },

  async bulkUpdateTickets(raffleId, numbers, status) {
    const res = await fetch(`${API_BASE}/raffles/${raffleId}/tickets/bulk-update`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ numbers, status }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error en actualización masiva');
    return data;
  },

  // Personas / Clientes Frecuentes (uso interno administrador)
  async getCustomers(search = '') {
    const qs = search ? `?search=${encodeURIComponent(search)}` : '';
    const res = await fetch(`${API_BASE}/customers${qs}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error al cargar personas registradas');
    return data.data;
  },

  async createCustomer(customerData) {
    const res = await fetch(`${API_BASE}/customers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(customerData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error al guardar persona');
    return data;
  },

  async updateCustomer(id, customerData) {
    const res = await fetch(`${API_BASE}/customers/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(customerData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error al actualizar persona');
    return data;
  },

  async deleteCustomer(id) {
    const res = await fetch(`${API_BASE}/customers/${id}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error al eliminar persona');
    return data;
  },
};
