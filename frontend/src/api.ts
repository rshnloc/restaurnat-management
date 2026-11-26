import type { MenuItem, DiningTable, Reservation, Order, DashboardStats } from './types';

const API_BASE = 'http://localhost:8000/api';

export const api = {
  async getDashboardStats(): Promise<DashboardStats> {
    const res = await fetch(`${API_BASE}/dashboard/stats`);
    return res.json();
  },

  async getMenu(category?: string): Promise<MenuItem[]> {
    const url = category ? `${API_BASE}/menu?category=${encodeURIComponent(category)}` : `${API_BASE}/menu`;
    const res = await fetch(url);
    return res.json();
  },

  async createMenuItem(item: Omit<MenuItem, 'id'>): Promise<MenuItem> {
    const res = await fetch(`${API_BASE}/menu`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    return res.json();
  },

  async toggleMenuAvailability(id: number): Promise<{ id: number; is_available: boolean }> {
    const res = await fetch(`${API_BASE}/menu/${id}/toggle-availability`, { method: 'PUT' });
    return res.json();
  },

  async deleteMenuItem(id: number): Promise<void> {
    await fetch(`${API_BASE}/menu/${id}`, { method: 'DELETE' });
  },

  async getTables(): Promise<DiningTable[]> {
    const res = await fetch(`${API_BASE}/tables`);
    return res.json();
  },

  async createTable(table: { table_number: string; capacity: number; location: string }): Promise<DiningTable> {
    const res = await fetch(`${API_BASE}/tables`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(table),
    });
    return res.json();
  },

  async updateTableStatus(id: number, status: string): Promise<{ id: number; status: string }> {
    const res = await fetch(`${API_BASE}/tables/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    return res.json();
  },

  async getReservations(): Promise<Reservation[]> {
    const res = await fetch(`${API_BASE}/reservations`);
    return res.json();
  },

  async createReservation(reservation: Omit<Reservation, 'id' | 'status' | 'created_at' | 'table_number'>): Promise<Reservation> {
    const res = await fetch(`${API_BASE}/reservations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reservation),
    });
    return res.json();
  },

  async updateReservationStatus(id: number, status: string): Promise<Reservation> {
    const res = await fetch(`${API_BASE}/reservations/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    return res.json();
  },

  async getOrders(): Promise<Order[]> {
    const res = await fetch(`${API_BASE}/orders`);
    return res.json();
  },

  async createOrder(order: { table_id: number | null; order_type: string; customer_name: string; items: { menu_item_id: number; quantity: number }[] }): Promise<Order> {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order),
    });
    return res.json();
  },

  async updateOrderStatus(id: number, status: string): Promise<{ id: number; status: string }> {
    const res = await fetch(`${API_BASE}/orders/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    return res.json();
  },
};
