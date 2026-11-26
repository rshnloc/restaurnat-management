export interface MenuItem {
  id: number;
  name: string;
  description: string;
  category: string;
  price: number;
  is_available: boolean;
  prep_time_minutes: number;
}

export interface DiningTable {
  id: number;
  table_number: string;
  capacity: number;
  status: 'AVAILABLE' | 'OCCUPIED' | 'RESERVED';
  location: string;
}

export interface Reservation {
  id: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  guest_count: number;
  reservation_time: string;
  table_id: number | null;
  table_number?: string;
  status: 'CONFIRMED' | 'SEATED' | 'CANCELLED' | 'COMPLETED';
  special_requests: string;
  created_at: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  menu_item_id: number;
  item_name: string;
  quantity: number;
  item_price: number;
}

export interface Order {
  id: number;
  order_number: string;
  table_id: number | null;
  table_number?: string;
  order_type: 'DINE_IN' | 'TAKEAWAY';
  status: 'PENDING' | 'PREPARING' | 'READY' | 'SERVED' | 'COMPLETED' | 'CANCELLED';
  total_amount: number;
  customer_name: string;
  created_at: string;
  items?: OrderItem[];
}

export interface DashboardStats {
  total_tables: number;
  occupied_tables: number;
  active_orders: number;
  total_revenue: number;
  upcoming_reservations: number;
}
