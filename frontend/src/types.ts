// Comprehensive TypeScript Type Definitions for BistroOps Enterprise

export type TableStatus = 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'CLEANING' | 'OUT_OF_SERVICE';
export type TableLocation = 'Main Dining' | 'Patio' | 'Rooftop' | 'Bar' | 'Private Room';

export interface DiningTable {
  id: number;
  table_number: string;
  capacity: number;
  status: TableStatus;
  location: TableLocation;
  qr_code?: string;
  assigned_waiter_id?: number | null;
  min_spend?: number;
}

export type StaffRole = 'MANAGER' | 'HEAD_CHEF' | 'LINE_COOK' | 'SERVER' | 'BARTENDER' | 'HOST';
export type StaffStatus = 'ACTIVE' | 'ON_LEAVE' | 'TERMINATED';

export interface Staff {
  id: number;
  staff_code: string;
  full_name: string;
  email: string;
  phone: string;
  role: StaffRole;
  hourly_rate: number;
  status: StaffStatus;
  hired_date: string;
}

export interface StaffShift {
  id: number;
  staff_id: number;
  full_name?: string;
  role?: string;
  hourly_rate?: number;
  shift_date: string;
  clock_in: string;
  clock_out?: string;
  break_minutes: number;
  tips_collected: number;
  status: 'SCHEDULED' | 'CLOCKED_IN' | 'COMPLETED';
}

export interface Supplier {
  id: number;
  name: string;
  contact_person: string;
  email: string;
  phone: string;
  address?: string;
  category: string;
  payment_terms: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface InventoryItem {
  id: number;
  sku: string;
  name: string;
  category: string;
  unit: string;
  current_stock: number;
  min_threshold: number;
  ideal_stock: number;
  unit_cost: number;
  supplier_id?: number | null;
  supplier_name?: string;
  supplier_phone?: string;
  last_restocked?: string;
}

export interface PurchaseOrderItem {
  id?: number;
  po_id?: number;
  inventory_item_id: number;
  item_name?: string;
  unit?: string;
  quantity_ordered: number;
  quantity_received?: number;
  unit_cost: number;
}

export interface PurchaseOrder {
  id: number;
  po_number: string;
  supplier_id: number;
  supplier_name?: string;
  order_date: string;
  expected_date?: string;
  delivery_date?: string;
  status: 'PENDING' | 'ORDERED' | 'RECEIVED' | 'CANCELLED';
  total_cost: number;
  notes?: string;
  items?: PurchaseOrderItem[];
}

export interface MenuCategory {
  id: number;
  name: string;
  display_order: number;
  is_active: boolean;
  icon?: string;
}

export interface MenuItem {
  id: number;
  name: string;
  description: string;
  category: string;
  price: number;
  cost_price: number;
  is_available: boolean;
  prep_time_minutes: number;
  calories?: number;
  allergens?: string;
  is_vegan: boolean;
  is_vegetarian: boolean;
  is_gluten_free: boolean;
}

export interface Customer {
  id: number;
  customer_code: string;
  full_name: string;
  email: string;
  phone: string;
  loyalty_points: number;
  tier: 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM';
  total_spent: number;
  notes?: string;
  registered_at: string;
}

export interface Reservation {
  id: number;
  customer_id?: number | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  guest_count: number;
  reservation_time: string;
  table_id: number | null;
  table_number?: string;
  table_location?: string;
  status: 'CONFIRMED' | 'SEATED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
  special_requests?: string;
  created_at: string;
}

export type OrderStatus = 'PENDING' | 'PREPARING' | 'READY' | 'SERVED' | 'BILLED' | 'COMPLETED' | 'CANCELLED';
export type ItemStatus = 'PENDING' | 'COOKING' | 'READY' | 'SERVED';

export interface OrderItem {
  id: number;
  order_id: number;
  menu_item_id: number;
  item_name: string;
  quantity: number;
  item_price: number;
  notes?: string;
  item_status: ItemStatus;
  prep_time_minutes?: number;
}

export interface Order {
  id: number;
  order_number: string;
  table_id: number | null;
  table_number?: string;
  server_id?: number | null;
  server_name?: string;
  customer_id?: number | null;
  customer_name: string;
  order_type: 'DINE_IN' | 'TAKEAWAY' | 'DELIVERY';
  status: OrderStatus;
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  payment_status: 'UNPAID' | 'PARTIAL' | 'PAID' | 'REFUNDED';
  created_at: string;
  completed_at?: string;
  items?: OrderItem[];
}

export interface Payment {
  id: number;
  receipt_number: string;
  order_id: number;
  order_number?: string;
  customer_name?: string;
  amount: number;
  payment_method: 'CASH' | 'CARD' | 'DIGITAL_WALLET' | 'GIFT_CARD';
  tip_amount: number;
  status: 'SETTLED' | 'VOIDED' | 'REFUNDED';
  transaction_time: string;
}

export interface Feedback {
  id: number;
  order_id?: number | null;
  customer_name: string;
  food_rating: number;
  service_rating: number;
  ambiance_rating: number;
  comments?: string;
  created_at: string;
}

export interface WasteLog {
  id: number;
  inventory_item_id: number;
  item_name?: string;
  unit?: string;
  quantity_wasted: number;
  unit_cost?: number;
  financial_loss?: number;
  reason: 'EXPIRED' | 'SPOILED' | 'PREPARATION_ERROR' | 'RETURNED_BY_GUEST';
  reported_by: string;
  logged_at: string;
}

export interface DashboardOverview {
  total_tables: number;
  tables_by_status: Record<string, number>;
  occupied_tables: number;
  available_tables: number;
  reserved_tables: number;
  active_orders: number;
  pending_kitchen_items: number;
  gross_sales: number;
  total_tax: number;
  total_discount: number;
  total_tips: number;
  low_stock_count: number;
  confirmed_reservations: number;
  active_staff: number;
  average_rating: number;
  total_reviews: number;
}

export interface SalesBreakdown {
  by_category: {
    category: string;
    total_quantity: number;
    category_revenue: number;
  }[];
  top_selling_items: {
    name: string;
    total_sold: number;
    item_revenue: number;
  }[];
}
