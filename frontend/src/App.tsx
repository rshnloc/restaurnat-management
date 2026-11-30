import React, { useState, useEffect } from 'react';
import {
  UtensilsCrossed,
  LayoutDashboard,
  Layers,
  BookOpen,
  ShoppingBag,
  CalendarCheck,
  Boxes,
  Users,
  HeartHandshake,
  Truck,
  CreditCard,
  RefreshCw,
  CheckCircle2,
  DollarSign
} from 'lucide-react';

import type {
  DiningTable,
  MenuItem,
  MenuCategory,
  Reservation,
  Order,
  InventoryItem,
  Supplier,
  PurchaseOrder,
  Staff,
  StaffShift,
  Customer,
  Feedback,
  Payment,
  WasteLog,
  DashboardOverview,
  SalesBreakdown,
  TableStatus,
  OrderStatus,
  ItemStatus
} from './types';

import { api } from './api';

import { DashboardView } from './views/DashboardView';
import { TablesView } from './views/TablesView';
import { MenuView } from './views/MenuView';
import { OrdersView } from './views/OrdersView';
import { ReservationsView } from './views/ReservationsView';
import { InventoryView } from './views/InventoryView';
import { StaffView } from './views/StaffView';
import { CustomersFeedbackView } from './views/CustomersFeedbackView';
import { SuppliersPOView } from './views/SuppliersPOView';
import { BillingWasteView } from './views/BillingWasteView';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [loading, setLoading] = useState(false);

  // Core State
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [salesBreakdown, setSalesBreakdown] = useState<SalesBreakdown | null>(null);
  const [tables, setTables] = useState<DiningTable[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [shifts, setShifts] = useState<StaffShift[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [wasteLogs, setWasteLogs] = useState<WasteLog[]>([]);

  // Settle Bill Modal
  const [settleOrder, setSettleOrder] = useState<Order | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'CARD' | 'DIGITAL_WALLET' | 'GIFT_CARD'>('CARD');
  const [tipAmount, setTipAmount] = useState<number>(10.0);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [
        dashData,
        salesData,
        tablesData,
        menuData,
        catData,
        ordersData,
        resData,
        invData,
        supData,
        poData,
        staffData,
        shiftData,
        custData,
        feedbackData,
        payData,
        wasteData,
      ] = await Promise.all([
        api.getDashboardOverview(),
        api.getSalesBreakdown(),
        api.getTables(),
        api.getMenu(),
        api.getMenuCategories(),
        api.getOrders(),
        api.getReservations(),
        api.getInventory(),
        api.getSuppliers(),
        api.getPurchaseOrders(),
        api.getStaff(),
        api.getStaffShifts(),
        api.getCustomers(),
        api.getFeedback(),
        api.getPayments(),
        api.getWasteLogs(),
      ]);

      setOverview(dashData);
      setSalesBreakdown(salesData);
      setTables(tablesData);
      setMenu(menuData);
      setCategories(catData);
      setOrders(ordersData);
      setReservations(resData);
      setInventory(invData);
      setSuppliers(supData);
      setPurchaseOrders(poData);
      setStaff(staffData);
      setShifts(shiftData);
      setCustomers(custData);
      setFeedback(feedbackData);
      setPayments(payData);
      setWasteLogs(wasteData);
    } catch (err) {
      console.error('Failed to load restaurant data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  // --- Handlers ---
  const handleUpdateTableStatus = async (id: number, status: TableStatus) => {
    await api.updateTableStatus(id, status);
    loadAll();
  };

  const handleCreateTable = async (table: Omit<DiningTable, 'id'>) => {
    await api.createTable(table);
    loadAll();
  };

  const handleDeleteTable = async (id: number) => {
    await api.deleteTable(id);
    loadAll();
  };

  const handleToggleMenuAvailability = async (id: number) => {
    await api.toggleMenuAvailability(id);
    loadAll();
  };

  const handleCreateMenuItem = async (item: Omit<MenuItem, 'id'>) => {
    await api.createMenuItem(item);
    loadAll();
  };

  const handleDeleteMenuItem = async (id: number) => {
    await api.deleteMenuItem(id);
    loadAll();
  };

  const handleUpdateOrderStatus = async (id: number, status: OrderStatus) => {
    await api.updateOrderStatus(id, status);
    loadAll();
  };

  const handleUpdateOrderItemStatus = async (itemId: number, status: ItemStatus) => {
    await api.updateOrderItemStatus(itemId, status);
    loadAll();
  };

  const handleCreateOrder = async (orderData: {
    table_id?: number | null;
    server_id?: number | null;
    order_type: string;
    customer_name: string;
    items: { menu_item_id: number; quantity: number; notes?: string }[];
  }) => {
    await api.createOrder(orderData);
    loadAll();
  };

  const handleUpdateReservationStatus = async (id: number, status: string) => {
    await api.updateReservationStatus(id, status);
    loadAll();
  };

  const handleCreateReservation = async (res: Omit<Reservation, 'id' | 'status' | 'created_at' | 'table_number' | 'table_location'>) => {
    await api.createReservation(res);
    loadAll();
  };

  const handleAdjustStock = async (id: number, delta: number, reason: string) => {
    await api.adjustInventoryStock(id, delta, reason);
    loadAll();
  };

  const handleCreateInventoryItem = async (item: Omit<InventoryItem, 'id' | 'supplier_name' | 'supplier_phone'>) => {
    await api.createInventoryItem(item);
    loadAll();
  };

  const handleDeleteInventoryItem = async (id: number) => {
    await api.deleteInventoryItem(id);
    loadAll();
  };

  const handleCreateStaff = async (newStaff: Omit<Staff, 'id'>) => {
    await api.createStaff(newStaff);
    loadAll();
  };

  const handleCreateShift = async (newShift: Omit<StaffShift, 'id'>) => {
    await api.createStaffShift(newShift);
    loadAll();
  };

  const handleCreateCustomer = async (cust: Omit<Customer, 'id' | 'registered_at'>) => {
    await api.createCustomer(cust);
    loadAll();
  };

  const handleSubmitFeedback = async (fb: Omit<Feedback, 'id' | 'created_at'>) => {
    await api.submitFeedback(fb);
    loadAll();
  };

  const handleCreateSupplier = async (sup: Omit<Supplier, 'id'>) => {
    await api.createSupplier(sup);
    loadAll();
  };

  const handleCreatePO = async (poData: any) => {
    await api.createPurchaseOrder(poData);
    loadAll();
  };

  const handleUpdatePOStatus = async (id: number, status: string) => {
    await api.updatePurchaseOrderStatus(id, status);
    loadAll();
  };

  const handleLogWaste = async (waste: any) => {
    await api.createWasteLog(waste);
    loadAll();
  };

  const handleSettlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settleOrder) return;
    const finalAmount = settleOrder.total_amount + tipAmount;
    await api.recordPayment({
      order_id: settleOrder.id,
      amount: finalAmount,
      payment_method: paymentMethod,
      tip_amount: tipAmount,
    });
    setSettleOrder(null);
    loadAll();
  };

  return (
    <div className="app-container">
      {/* Primary Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <UtensilsCrossed size={22} />
          </div>
          <div>
            <div className="brand-name">BistroOps</div>
            <div className="brand-subtitle">Enterprise Suite</div>
          </div>
        </div>

        <ul className="nav-links">
          <li>
            <button
              className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              <LayoutDashboard size={18} />
              <span>Dashboard</span>
            </button>
          </li>
          <li>
            <button
              className={`nav-item ${activeTab === 'tables' ? 'active' : ''}`}
              onClick={() => setActiveTab('tables')}
            >
              <Layers size={18} />
              <span>Floor & Tables</span>
            </button>
          </li>
          <li>
            <button
              className={`nav-item ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              <ShoppingBag size={18} />
              <span>Kitchen & Orders</span>
            </button>
          </li>
          <li>
            <button
              className={`nav-item ${activeTab === 'menu' ? 'active' : ''}`}
              onClick={() => setActiveTab('menu')}
            >
              <BookOpen size={18} />
              <span>Menu & Recipes</span>
            </button>
          </li>
          <li>
            <button
              className={`nav-item ${activeTab === 'reservations' ? 'active' : ''}`}
              onClick={() => setActiveTab('reservations')}
            >
              <CalendarCheck size={18} />
              <span>Reservations</span>
            </button>
          </li>
          <li>
            <button
              className={`nav-item ${activeTab === 'inventory' ? 'active' : ''}`}
              onClick={() => setActiveTab('inventory')}
            >
              <Boxes size={18} />
              <span>Inventory Stock</span>
            </button>
          </li>
          <li>
            <button
              className={`nav-item ${activeTab === 'staff' ? 'active' : ''}`}
              onClick={() => setActiveTab('staff')}
            >
              <Users size={18} />
              <span>Staff & Shifts</span>
            </button>
          </li>
          <li>
            <button
              className={`nav-item ${activeTab === 'customers' ? 'active' : ''}`}
              onClick={() => setActiveTab('customers')}
            >
              <HeartHandshake size={18} />
              <span>CRM & Reviews</span>
            </button>
          </li>
          <li>
            <button
              className={`nav-item ${activeTab === 'suppliers' ? 'active' : ''}`}
              onClick={() => setActiveTab('suppliers')}
            >
              <Truck size={18} />
              <span>Suppliers & POs</span>
            </button>
          </li>
          <li>
            <button
              className={`nav-item ${activeTab === 'billing' ? 'active' : ''}`}
              onClick={() => setActiveTab('billing')}
            >
              <CreditCard size={18} />
              <span>Billing & Waste</span>
            </button>
          </li>
        </ul>

        <div className="nav-footer">
          <div className="footer-title">Environment: Demo / Test</div>
          <div className="footer-desc">Zero Live Keys • Pure Local SQLite</div>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="main-content">
        <header className="topbar">
          <div className="topbar-title">
            {activeTab === 'dashboard' && 'Executive Operations Dashboard'}
            {activeTab === 'tables' && 'Floor Seating & Dining Tables'}
            {activeTab === 'orders' && 'Live Kitchen Display (KDS) & Orders'}
            {activeTab === 'menu' && 'Menu Engineering & Recipe Catalog'}
            {activeTab === 'reservations' && 'Table Booking & Guest Management'}
            {activeTab === 'inventory' && 'Inventory Tracking & Stock Levels'}
            {activeTab === 'staff' && 'Human Resources & Shift Attendance'}
            {activeTab === 'customers' && 'Guest CRM & Experience Feedback'}
            {activeTab === 'suppliers' && 'Vendor Logistics & Purchase Orders'}
            {activeTab === 'billing' && 'Billing Transactions & Food Waste'}
          </div>

          <div className="topbar-actions">
            <button className="btn btn-secondary btn-sm" onClick={loadAll} disabled={loading}>
              <RefreshCw size={14} className={loading ? 'spinning' : ''} /> Refresh
            </button>
            <div className="topbar-badge">
              <CheckCircle2 size={14} /> System Online
            </div>
          </div>
        </header>

        <div className="content-body">
          {activeTab === 'dashboard' && (
            <DashboardView
              overview={overview}
              salesBreakdown={salesBreakdown}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === 'tables' && (
            <TablesView
              tables={tables}
              onUpdateStatus={handleUpdateTableStatus}
              onCreateTable={handleCreateTable}
              onDeleteTable={handleDeleteTable}
            />
          )}

          {activeTab === 'orders' && (
            <OrdersView
              orders={orders}
              menu={menu}
              tables={tables}
              staff={staff}
              onUpdateStatus={handleUpdateOrderStatus}
              onUpdateItemStatus={handleUpdateOrderItemStatus}
              onCreateOrder={handleCreateOrder}
              onOpenPaymentModal={setSettleOrder}
            />
          )}

          {activeTab === 'menu' && (
            <MenuView
              menu={menu}
              categories={categories}
              onToggleAvailability={handleToggleMenuAvailability}
              onCreateMenuItem={handleCreateMenuItem}
              onDeleteMenuItem={handleDeleteMenuItem}
            />
          )}

          {activeTab === 'reservations' && (
            <ReservationsView
              reservations={reservations}
              tables={tables}
              onUpdateStatus={handleUpdateReservationStatus}
              onCreateReservation={handleCreateReservation}
            />
          )}

          {activeTab === 'inventory' && (
            <InventoryView
              inventory={inventory}
              suppliers={suppliers}
              onAdjustStock={handleAdjustStock}
              onCreateItem={handleCreateInventoryItem}
              onDeleteItem={handleDeleteInventoryItem}
            />
          )}

          {activeTab === 'staff' && (
            <StaffView
              staff={staff}
              shifts={shifts}
              onCreateStaff={handleCreateStaff}
              onCreateShift={handleCreateShift}
            />
          )}

          {activeTab === 'customers' && (
            <CustomersFeedbackView
              customers={customers}
              feedback={feedback}
              onCreateCustomer={handleCreateCustomer}
              onSubmitFeedback={handleSubmitFeedback}
            />
          )}

          {activeTab === 'suppliers' && (
            <SuppliersPOView
              suppliers={suppliers}
              purchaseOrders={purchaseOrders}
              inventory={inventory}
              onCreateSupplier={handleCreateSupplier}
              onCreatePO={handleCreatePO}
              onUpdatePOStatus={handleUpdatePOStatus}
            />
          )}

          {activeTab === 'billing' && (
            <BillingWasteView
              payments={payments}
              wasteLogs={wasteLogs}
              inventory={inventory}
              onLogWaste={handleLogWaste}
            />
          )}
        </div>
      </main>

      {/* Settle Bill Modal */}
      {settleOrder && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="modal-title">Settle & Bill Order {settleOrder.order_number}</h3>
            <form onSubmit={handleSettlePayment}>
              <div className="order-summary-box">
                <div className="summary-line">
                  <span>Subtotal:</span>
                  <span>${settleOrder.subtotal.toFixed(2)}</span>
                </div>
                <div className="summary-line">
                  <span>Tax ({(settleOrder.tax_rate * 100).toFixed(0)}%):</span>
                  <span>${settleOrder.tax_amount.toFixed(2)}</span>
                </div>
                <div className="summary-line font-bold">
                  <span>Order Total:</span>
                  <span>${settleOrder.total_amount.toFixed(2)}</span>
                </div>
              </div>

              <div className="form-group" style={{ marginTop: '16px' }}>
                <label className="form-label">Payment Method</label>
                <select
                  className="form-select"
                  value={paymentMethod}
                  onChange={e => setPaymentMethod(e.target.value as any)}
                >
                  <option value="CARD">Credit / Debit Card</option>
                  <option value="CASH">Cash</option>
                  <option value="DIGITAL_WALLET">Apple Pay / Google Pay</option>
                  <option value="GIFT_CARD">Gift Card</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Gratuity / Tip ($)</label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  className="form-input"
                  value={tipAmount}
                  onChange={e => setTipAmount(parseFloat(e.target.value) || 0)}
                />
              </div>

              <div className="grand-total-banner">
                <span>Total Charge:</span>
                <span className="grand-total-amount">
                  ${(settleOrder.total_amount + tipAmount).toFixed(2)}
                </span>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setSettleOrder(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Process & Print Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
