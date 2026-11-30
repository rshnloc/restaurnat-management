import type {
  DiningTable,
  Staff,
  StaffShift,
  Supplier,
  InventoryItem,
  PurchaseOrder,
  MenuCategory,
  MenuItem,
  Customer,
  Reservation,
  Order,
  Payment,
  Feedback,
  WasteLog,
  DashboardOverview,
  SalesBreakdown,
  TableStatus,
  OrderStatus,
  ItemStatus
} from './types';

const API_BASE = 'http://localhost:8000/api';

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ detail: 'Network request failed' }));
    throw new Error(errorData.detail || `HTTP Error ${response.status}`);
  }

  return response.json();
}

export const api = {
  // 1. Dashboard
  getDashboardOverview: () => request<DashboardOverview>('/dashboard/overview'),
  getSalesBreakdown: () => request<SalesBreakdown>('/dashboard/sales-breakdown'),

  // 2. Tables & Floor Seating
  getTables: (location?: string) => request<DiningTable[]>(`/tables${location ? `?location=${encodeURIComponent(location)}` : ''}`),
  createTable: (table: Omit<DiningTable, 'id'>) => request<DiningTable>('/tables', { method: 'POST', body: JSON.stringify(table) }),
  updateTableStatus: (id: number, status: TableStatus) => request<{ id: number; status: TableStatus }>(`/tables/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteTable: (id: number) => request<{ status: string; deleted_id: number }>(`/tables/${id}`, { method: 'DELETE' }),

  // 3. Staff & HR
  getStaff: (role?: string) => request<Staff[]>(`/staff${role ? `?role=${encodeURIComponent(role)}` : ''}`),
  createStaff: (staff: Omit<Staff, 'id'>) => request<Staff>('/staff', { method: 'POST', body: JSON.stringify(staff) }),
  updateStaff: (id: number, staff: Partial<Staff>) => request<{ id: number; status: string }>(`/staff/${id}`, { method: 'PATCH', body: JSON.stringify(staff) }),
  getStaffShifts: (staffId?: number) => request<StaffShift[]>(`/staff/shifts${staffId ? `?staff_id=${staffId}` : ''}`),
  createStaffShift: (shift: Omit<StaffShift, 'id'>) => request<StaffShift>('/staff/shifts', { method: 'POST', body: JSON.stringify(shift) }),

  // 4. Suppliers
  getSuppliers: (category?: string) => request<Supplier[]>(`/suppliers${category ? `?category=${encodeURIComponent(category)}` : ''}`),
  createSupplier: (supplier: Omit<Supplier, 'id'>) => request<Supplier>('/suppliers', { method: 'POST', body: JSON.stringify(supplier) }),
  updateSupplier: (id: number, supplier: Partial<Supplier>) => request<{ id: number; status: string }>(`/suppliers/${id}`, { method: 'PATCH', body: JSON.stringify(supplier) }),

  // 5. Inventory Items & Stock
  getInventory: (lowStockOnly: boolean = false) => request<InventoryItem[]>(`/inventory?low_stock_only=${lowStockOnly}`),
  createInventoryItem: (item: Omit<InventoryItem, 'id' | 'supplier_name' | 'supplier_phone'>) => request<InventoryItem>('/inventory', { method: 'POST', body: JSON.stringify(item) }),
  adjustInventoryStock: (id: number, quantity_delta: number, reason: string) => request<{ id: number; new_stock: number; delta: number; reason: string }>(`/inventory/${id}/adjust`, { method: 'PATCH', body: JSON.stringify({ quantity_delta, reason }) }),
  deleteInventoryItem: (id: number) => request<{ status: string; id: number }>(`/inventory/${id}`, { method: 'DELETE' }),

  // 6. Purchase Orders
  getPurchaseOrders: () => request<PurchaseOrder[]>('/purchase-orders'),
  createPurchaseOrder: (po: { po_number: string; supplier_id: number; order_date: string; expected_date?: string; notes?: string; items: { inventory_item_id: number; quantity_ordered: number; unit_cost: number }[] }) => request<PurchaseOrder>('/purchase-orders', { method: 'POST', body: JSON.stringify(po) }),
  updatePurchaseOrderStatus: (id: number, status: string) => request<{ id: number; status: string }>(`/purchase-orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  // 7. Menu & Categories
  getMenuCategories: () => request<MenuCategory[]>('/menu/categories'),
  createMenuCategory: (cat: Omit<MenuCategory, 'id'>) => request<MenuCategory>('/menu/categories', { method: 'POST', body: JSON.stringify(cat) }),
  getMenu: (category?: string) => request<MenuItem[]>(`/menu${category ? `?category=${encodeURIComponent(category)}` : ''}`),
  createMenuItem: (item: Omit<MenuItem, 'id'>) => request<MenuItem>('/menu', { method: 'POST', body: JSON.stringify(item) }),
  toggleMenuAvailability: (id: number) => request<{ id: number; is_available: boolean }>(`/menu/${id}/toggle-availability`, { method: 'PUT' }),
  deleteMenuItem: (id: number) => request<{ status: string; id: number }>(`/menu/${id}`, { method: 'DELETE' }),

  // 8. Customers & CRM
  getCustomers: (tier?: string) => request<Customer[]>(`/customers${tier ? `?tier=${encodeURIComponent(tier)}` : ''}`),
  createCustomer: (customer: Omit<Customer, 'id' | 'registered_at'>) => request<Customer>('/customers', { method: 'POST', body: JSON.stringify(customer) }),
  updateCustomer: (id: number, customer: Partial<Customer>) => request<{ id: number; status: string }>(`/customers/${id}`, { method: 'PATCH', body: JSON.stringify(customer) }),

  // 9. Reservations
  getReservations: () => request<Reservation[]>('/reservations'),
  createReservation: (res: Omit<Reservation, 'id' | 'status' | 'created_at' | 'table_number' | 'table_location'>) => request<Reservation>('/reservations', { method: 'POST', body: JSON.stringify(res) }),
  updateReservationStatus: (id: number, status: string) => request<{ id: number; status: string }>(`/reservations/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  // 10. Orders & Kitchen (KDS)
  getOrders: (status?: string) => request<Order[]>(`/orders${status ? `?status=${encodeURIComponent(status)}` : ''}`),
  createOrder: (order: { table_id?: number | null; server_id?: number | null; customer_id?: number | null; order_type: string; customer_name: string; items: { menu_item_id: number; quantity: number; notes?: string }[] }) => request<Order>('/orders', { method: 'POST', body: JSON.stringify(order) }),
  updateOrderStatus: (id: number, status: OrderStatus) => request<{ id: number; status: string }>(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  updateOrderItemStatus: (id: number, item_status: ItemStatus) => request<{ id: number; item_status: string }>(`/order-items/${id}/status`, { method: 'PATCH', body: JSON.stringify({ item_status }) }),

  // 11. Payments & Billing
  getPayments: () => request<Payment[]>('/payments'),
  recordPayment: (payment: { order_id: number; amount: number; payment_method: string; tip_amount: number }) => request<Payment>('/payments', { method: 'POST', body: JSON.stringify(payment) }),

  // 12. Feedback & Reviews
  getFeedback: () => request<Feedback[]>('/feedback'),
  submitFeedback: (feedback: Omit<Feedback, 'id' | 'created_at'>) => request<Feedback>('/feedback', { method: 'POST', body: JSON.stringify(feedback) }),

  // 13. Kitchen Waste Log
  getWasteLogs: () => request<WasteLog[]>('/waste-logs'),
  createWasteLog: (waste: Omit<WasteLog, 'id' | 'logged_at' | 'item_name' | 'unit' | 'unit_cost' | 'financial_loss'>) => request<WasteLog>('/waste-logs', { method: 'POST', body: JSON.stringify(waste) }),
};
