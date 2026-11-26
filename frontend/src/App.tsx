import React, { useState, useEffect } from 'react';
import { 
  UtensilsCrossed, 
  LayoutDashboard, 
  BookOpen, 
  Layers, 
  CalendarCheck, 
  ShoppingBag, 
  Plus, 
  RefreshCw, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  DollarSign, 
  Users 
} from 'lucide-react';
import type { MenuItem, DiningTable, Reservation, Order, DashboardStats } from './types';
import { api } from './api';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'tables' | 'menu' | 'reservations' | 'orders'>('dashboard');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [tables, setTables] = useState<DiningTable[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  
  // Modals state
  const [showTableModal, setShowTableModal] = useState(false);
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [showResModal, setShowResModal] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);

  // Forms
  const [newTable, setNewTable] = useState({ table_number: '', capacity: 4, location: 'Main Dining' });
  const [newMenu, setNewMenu] = useState({ name: '', description: '', category: 'Mains', price: 15.0, prep_time_minutes: 15 });
  const [newRes, setNewRes] = useState({
    customer_name: 'Demo Guest',
    customer_email: 'guest.demo@example.com',
    customer_phone: '+1-555-0109',
    guest_count: 2,
    reservation_time: '2026-11-26 20:30',
    table_id: null as number | null,
    special_requests: 'Quiet corner table please'
  });
  const [newOrder, setNewOrder] = useState({
    table_id: null as number | null,
    order_type: 'DINE_IN',
    customer_name: 'Walk-in Guest',
    selectedItems: {} as Record<number, number>
  });

  const loadAll = async () => {
    try {
      const [s, t, m, r, o] = await Promise.all([
        api.getDashboardStats(),
        api.getTables(),
        api.getMenu(),
        api.getReservations(),
        api.getOrders()
      ]);
      setStats(s);
      setTables(t);
      setMenu(m);
      setReservations(r);
      setOrders(o);
    } catch (err) {
      console.error("Failed to load restaurant data", err);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  // Handlers
  const handleCreateTable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTable.table_number) return;
    await api.createTable(newTable);
    setShowTableModal(false);
    setNewTable({ table_number: '', capacity: 4, location: 'Main Dining' });
    loadAll();
  };

  const handleTableStatus = async (id: number, status: string) => {
    await api.updateTableStatus(id, status);
    loadAll();
  };

  const handleCreateMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMenu.name) return;
    await api.createMenuItem({ ...newMenu, is_available: true });
    setShowMenuModal(false);
    setNewMenu({ name: '', description: '', category: 'Mains', price: 15.0, prep_time_minutes: 15 });
    loadAll();
  };

  const handleToggleMenu = async (id: number) => {
    await api.toggleMenuAvailability(id);
    loadAll();
  };

  const handleDeleteMenu = async (id: number) => {
    await api.deleteMenuItem(id);
    loadAll();
  };

  const handleCreateReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createReservation(newRes);
    setShowResModal(false);
    loadAll();
  };

  const handleResStatus = async (id: number, status: string) => {
    await api.updateReservationStatus(id, status);
    loadAll();
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const items = Object.entries(newOrder.selectedItems)
      .filter(([_, qty]) => qty > 0)
      .map(([id, qty]) => ({ menu_item_id: parseInt(id), quantity: qty }));

    if (items.length === 0) {
      alert("Please select at least one item");
      return;
    }

    await api.createOrder({
      table_id: newOrder.order_type === 'DINE_IN' ? newOrder.table_id : null,
      order_type: newOrder.order_type,
      customer_name: newOrder.customer_name,
      items
    });
    setShowOrderModal(false);
    setNewOrder({ table_id: null, order_type: 'DINE_IN', customer_name: 'Walk-in Guest', selectedItems: {} });
    loadAll();
  };

  const handleOrderStatus = async (id: number, status: string) => {
    await api.updateOrderStatus(id, status);
    loadAll();
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <UtensilsCrossed size={22} />
          </div>
          <span>BistroOps</span>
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
              className={`nav-item ${activeTab === 'menu' ? 'active' : ''}`}
              onClick={() => setActiveTab('menu')}
            >
              <BookOpen size={18} />
              <span>Menu Management</span>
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
              className={`nav-item ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              <ShoppingBag size={18} />
              <span>Kitchen & Orders</span>
            </button>
          </li>
        </ul>

        <div className="nav-footer">
          <div>Mode: <strong>Demo / Test</strong></div>
          <div style={{ marginTop: '4px', fontSize: '0.75rem' }}>No External API Keys or Live Credentials</div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="topbar">
          <div className="topbar-title">
            {activeTab === 'dashboard' && 'Operations Dashboard'}
            {activeTab === 'tables' && 'Table & Floor Map'}
            {activeTab === 'menu' && 'Menu Catalog'}
            {activeTab === 'reservations' && 'Dining Reservations'}
            {activeTab === 'orders' && 'Live Kitchen Orders'}
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <button className="btn btn-secondary btn-sm" onClick={loadAll}>
              <RefreshCw size={14} /> Refresh
            </button>
            <div className="topbar-badge">
              <CheckCircle2 size={14} /> System Online
            </div>
          </div>
        </header>

        <div className="content-body">
          {/* DASHBOARD TAB */}
          {activeTab === 'dashboard' && (
            <>
              <div className="stats-grid">
                <div className="stat-card">
                  <div>
                    <div className="stat-label">Total Tables</div>
                    <div className="stat-val">{stats?.total_tables || 0}</div>
                  </div>
                  <div className="stat-icon-wrapper"><Layers size={24} /></div>
                </div>

                <div className="stat-card">
                  <div>
                    <div className="stat-label">Occupied Tables</div>
                    <div className="stat-val">{stats?.occupied_tables || 0}</div>
                  </div>
                  <div className="stat-icon-wrapper"><Users size={24} /></div>
                </div>

                <div className="stat-card">
                  <div>
                    <div className="stat-label">Active Orders</div>
                    <div className="stat-val">{stats?.active_orders || 0}</div>
                  </div>
                  <div className="stat-icon-wrapper"><Clock size={24} /></div>
                </div>

                <div className="stat-card">
                  <div>
                    <div className="stat-label">Revenue Today</div>
                    <div className="stat-val">${stats?.total_revenue?.toFixed(2) || '0.00'}</div>
                  </div>
                  <div className="stat-icon-wrapper"><DollarSign size={24} /></div>
                </div>
              </div>

              {/* Quick glance grids */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                <div className="panel">
                  <div className="panel-header">
                    <span className="panel-title">Active Orders in Kitchen</span>
                    <button className="btn btn-secondary btn-sm" onClick={() => setActiveTab('orders')}>View All</button>
                  </div>
                  {orders.filter(o => o.status !== 'COMPLETED' && o.status !== 'CANCELLED').length === 0 ? (
                    <p style={{ color: 'var(--text-muted)' }}>No active kitchen orders at the moment.</p>
                  ) : (
                    orders.filter(o => o.status !== 'COMPLETED' && o.status !== 'CANCELLED').slice(0, 5).map(o => (
                      <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                        <div>
                          <strong>{o.order_number}</strong> ({o.table_number || o.order_type})
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{o.items?.map(i => `${i.quantity}x ${i.item_name}`).join(', ')}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <span className={`badge badge-${o.status.toLowerCase()}`}>{o.status}</span>
                          <div style={{ fontSize: '0.85rem', fontWeight: 600, marginTop: '4px' }}>${o.total_amount.toFixed(2)}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="panel">
                  <div className="panel-header">
                    <span className="panel-title">Upcoming Reservations</span>
                    <button className="btn btn-secondary btn-sm" onClick={() => setActiveTab('reservations')}>View All</button>
                  </div>
                  {reservations.filter(r => r.status === 'CONFIRMED').length === 0 ? (
                    <p style={{ color: 'var(--text-muted)' }}>No upcoming confirmed reservations.</p>
                  ) : (
                    reservations.filter(r => r.status === 'CONFIRMED').slice(0, 5).map(r => (
                      <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                        <div>
                          <strong>{r.customer_name}</strong> - {r.guest_count} Guests
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{r.reservation_time} ({r.table_number || 'Unassigned'})</div>
                        </div>
                        <span className="badge badge-reserved">{r.status}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}

          {/* TABLES TAB */}
          {activeTab === 'tables' && (
            <div className="panel">
              <div className="panel-header">
                <span className="panel-title">Table Status & Seating Layout</span>
                <button className="btn btn-primary" onClick={() => setShowTableModal(true)}>
                  <Plus size={16} /> Add Table
                </button>
              </div>

              <div className="grid-cards">
                {tables.map(table => (
                  <div key={table.id} className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <h3 style={{ fontSize: '1.25rem' }}>{table.table_number}</h3>
                      <span className={`badge badge-${table.status.toLowerCase()}`}>{table.status}</span>
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
                      Capacity: <strong>{table.capacity} Persons</strong> • Location: <strong>{table.location}</strong>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {table.status !== 'AVAILABLE' && (
                        <button className="btn btn-secondary btn-sm" onClick={() => handleTableStatus(table.id, 'AVAILABLE')}>Mark Available</button>
                      )}
                      {table.status !== 'OCCUPIED' && (
                        <button className="btn btn-secondary btn-sm" onClick={() => handleTableStatus(table.id, 'OCCUPIED')}>Seat Guest</button>
                      )}
                      {table.status !== 'RESERVED' && (
                        <button className="btn btn-secondary btn-sm" onClick={() => handleTableStatus(table.id, 'RESERVED')}>Reserve</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MENU TAB */}
          {activeTab === 'menu' && (
            <div className="panel">
              <div className="panel-header">
                <span className="panel-title">Menu Offerings</span>
                <button className="btn btn-primary" onClick={() => setShowMenuModal(true)}>
                  <Plus size={16} /> Add Dish
                </button>
              </div>

              <table className="data-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Prep Time</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {menu.map(item => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.name}</strong>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{item.description}</div>
                      </td>
                      <td><span className="badge badge-preparing">{item.category}</span></td>
                      <td>${item.price.toFixed(2)}</td>
                      <td>{item.prep_time_minutes} mins</td>
                      <td>
                        <span className={`badge ${item.is_available ? 'badge-available' : 'badge-occupied'}`}>
                          {item.is_available ? 'Available' : 'Sold Out'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button 
                          className="btn btn-secondary btn-sm" 
                          onClick={() => handleToggleMenu(item.id)}
                          style={{ marginRight: '8px' }}
                        >
                          {item.is_available ? 'Mark Sold Out' : 'Enable'}
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDeleteMenu(item.id)}>
                          <Trash2 size={12} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* RESERVATIONS TAB */}
          {activeTab === 'reservations' && (
            <div className="panel">
              <div className="panel-header">
                <span className="panel-title">Customer Bookings</span>
                <button className="btn btn-primary" onClick={() => setShowResModal(true)}>
                  <Plus size={16} /> New Reservation
                </button>
              </div>

              <table className="data-table">
                <thead>
                  <tr>
                    <th>Customer (Demo)</th>
                    <th>Contact</th>
                    <th>Date & Time</th>
                    <th>Guests</th>
                    <th>Table</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reservations.map(res => (
                    <tr key={res.id}>
                      <td>
                        <strong>{res.customer_name}</strong>
                        {res.special_requests && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Note: {res.special_requests}</div>}
                      </td>
                      <td style={{ fontSize: '0.85rem' }}>
                        <div>{res.customer_email}</div>
                        <div style={{ color: 'var(--text-muted)' }}>{res.customer_phone}</div>
                      </td>
                      <td>{res.reservation_time}</td>
                      <td>{res.guest_count}</td>
                      <td>{res.table_number || 'Unassigned'}</td>
                      <td><span className={`badge badge-${res.status.toLowerCase()}`}>{res.status}</span></td>
                      <td style={{ textAlign: 'right' }}>
                        {res.status === 'CONFIRMED' && (
                          <>
                            <button className="btn btn-secondary btn-sm" onClick={() => handleResStatus(res.id, 'SEATED')} style={{ marginRight: '6px' }}>Seat</button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleResStatus(res.id, 'CANCELLED')}>Cancel</button>
                          </>
                        )}
                        {res.status === 'SEATED' && (
                          <button className="btn btn-secondary btn-sm" onClick={() => handleResStatus(res.id, 'COMPLETED')}>Complete</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* ORDERS TAB */}
          {activeTab === 'orders' && (
            <div className="panel">
              <div className="panel-header">
                <span className="panel-title">Kitchen Order Queue</span>
                <button className="btn btn-primary" onClick={() => setShowOrderModal(true)}>
                  <Plus size={16} /> Create Order
                </button>
              </div>

              <div className="grid-cards">
                {orders.map(order => (
                  <div key={order.id} className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <div>
                        <strong>{order.order_number}</strong>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{order.customer_name} ({order.table_number || order.order_type})</div>
                      </div>
                      <span className={`badge badge-${order.status.toLowerCase()}`}>{order.status}</span>
                    </div>

                    <div style={{ borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '10px 0', margin: '10px 0', fontSize: '0.85rem' }}>
                      {order.items?.map(it => (
                        <div key={it.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                          <span>{it.quantity}x {it.item_name}</span>
                          <span>${(it.quantity * it.item_price).toFixed(2)}</span>
                        </div>
                      ))}
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontWeight: 700 }}>
                        <span>Total</span>
                        <span>${order.total_amount.toFixed(2)}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {order.status === 'PENDING' && (
                        <button className="btn btn-secondary btn-sm" onClick={() => handleOrderStatus(order.id, 'PREPARING')}>Start Preparing</button>
                      )}
                      {order.status === 'PREPARING' && (
                        <button className="btn btn-secondary btn-sm" onClick={() => handleOrderStatus(order.id, 'READY')}>Mark Ready</button>
                      )}
                      {order.status === 'READY' && (
                        <button className="btn btn-secondary btn-sm" onClick={() => handleOrderStatus(order.id, 'SERVED')}>Mark Served</button>
                      )}
                      {order.status === 'SERVED' && (
                        <button className="btn btn-primary btn-sm" onClick={() => handleOrderStatus(order.id, 'COMPLETED')}>Bill & Settle</button>
                      )}
                      {order.status !== 'COMPLETED' && order.status !== 'CANCELLED' && (
                        <button className="btn btn-danger btn-sm" onClick={() => handleOrderStatus(order.id, 'CANCELLED')}>Cancel</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Add Table Modal */}
      {showTableModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 style={{ marginBottom: '16px' }}>Add Dining Table</h3>
            <form onSubmit={handleCreateTable}>
              <div className="form-group">
                <label className="form-label">Table Number (e.g. T-05)</label>
                <input className="form-input" required value={newTable.table_number} onChange={e => setNewTable({...newTable, table_number: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Capacity (Seats)</label>
                <input type="number" min="1" max="20" className="form-input" required value={newTable.capacity} onChange={e => setNewTable({...newTable, capacity: parseInt(e.target.value) || 2})} />
              </div>
              <div className="form-group">
                <label className="form-label">Location</label>
                <select className="form-select" value={newTable.location} onChange={e => setNewTable({...newTable, location: e.target.value})}>
                  <option value="Main Dining">Main Dining</option>
                  <option value="Patio">Patio</option>
                  <option value="Bar">Bar</option>
                  <option value="Private Room">Private Room</option>
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '20px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowTableModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Table</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Menu Modal */}
      {showMenuModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 style={{ marginBottom: '16px' }}>Add Dish to Menu</h3>
            <form onSubmit={handleCreateMenu}>
              <div className="form-group">
                <label className="form-label">Dish Name</label>
                <input className="form-input" required value={newMenu.name} onChange={e => setNewMenu({...newMenu, name: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <input className="form-input" value={newMenu.description} onChange={e => setNewMenu({...newMenu, description: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-select" value={newMenu.category} onChange={e => setNewMenu({...newMenu, category: e.target.value})}>
                  <option value="Appetizers">Appetizers</option>
                  <option value="Mains">Mains</option>
                  <option value="Desserts">Desserts</option>
                  <option value="Beverages">Beverages</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Price ($)</label>
                <input type="number" step="0.5" min="0" className="form-input" required value={newMenu.price} onChange={e => setNewMenu({...newMenu, price: parseFloat(e.target.value) || 0})} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '20px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowMenuModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add Item</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Reservation Modal */}
      {showResModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 style={{ marginBottom: '16px' }}>New Table Reservation</h3>
            <form onSubmit={handleCreateReservation}>
              <div className="form-group">
                <label className="form-label">Guest Name (Demo)</label>
                <input className="form-input" required value={newRes.customer_name} onChange={e => setNewRes({...newRes, customer_name: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Demo Email</label>
                <input type="email" className="form-input" required value={newRes.customer_email} onChange={e => setNewRes({...newRes, customer_email: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Demo Phone</label>
                <input className="form-input" required value={newRes.customer_phone} onChange={e => setNewRes({...newRes, customer_phone: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Number of Guests</label>
                <input type="number" min="1" max="20" className="form-input" required value={newRes.guest_count} onChange={e => setNewRes({...newRes, guest_count: parseInt(e.target.value) || 1})} />
              </div>
              <div className="form-group">
                <label className="form-label">Date & Time</label>
                <input className="form-input" required value={newRes.reservation_time} onChange={e => setNewRes({...newRes, reservation_time: e.target.value})} placeholder="YYYY-MM-DD HH:MM" />
              </div>
              <div className="form-group">
                <label className="form-label">Select Table (Optional)</label>
                <select className="form-select" value={newRes.table_id || ''} onChange={e => setNewRes({...newRes, table_id: e.target.value ? parseInt(e.target.value) : null})}>
                  <option value="">Auto-assign / Later</option>
                  {tables.map(t => (
                    <option key={t.id} value={t.id}>{t.table_number} ({t.capacity} seats - {t.status})</option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '20px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowResModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Book Table</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Order Modal */}
      {showOrderModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3 style={{ marginBottom: '16px' }}>Create Kitchen Order</h3>
            <form onSubmit={handleCreateOrder}>
              <div className="form-group">
                <label className="form-label">Order Type</label>
                <select className="form-select" value={newOrder.order_type} onChange={e => setNewOrder({...newOrder, order_type: e.target.value})}>
                  <option value="DINE_IN">Dine In</option>
                  <option value="TAKEAWAY">Takeaway / Pick-up</option>
                </select>
              </div>

              {newOrder.order_type === 'DINE_IN' && (
                <div className="form-group">
                  <label className="form-label">Select Table</label>
                  <select className="form-select" value={newOrder.table_id || ''} onChange={e => setNewOrder({...newOrder, table_id: e.target.value ? parseInt(e.target.value) : null})}>
                    <option value="">Select Table...</option>
                    {tables.map(t => (
                      <option key={t.id} value={t.id}>{t.table_number} ({t.location})</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Customer / Party Name</label>
                <input className="form-input" value={newOrder.customer_name} onChange={e => setNewOrder({...newOrder, customer_name: e.target.value})} />
              </div>

              <div className="form-group">
                <label className="form-label">Select Items</label>
                <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid var(--border)', borderRadius: '8px', padding: '10px' }}>
                  {menu.map(item => {
                    const qty = newOrder.selectedItems[item.id] || 0;
                    return (
                      <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <div>
                          <strong>{item.name}</strong> (${item.price.toFixed(2)})
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <button 
                            type="button" 
                            className="btn btn-secondary btn-sm"
                            onClick={() => setNewOrder({
                              ...newOrder,
                              selectedItems: { ...newOrder.selectedItems, [item.id]: Math.max(0, qty - 1) }
                            })}
                          >-</button>
                          <span>{qty}</span>
                          <button 
                            type="button" 
                            className="btn btn-secondary btn-sm"
                            onClick={() => setNewOrder({
                              ...newOrder,
                              selectedItems: { ...newOrder.selectedItems, [item.id]: qty + 1 }
                            })}
                          >+</button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '20px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowOrderModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Send to Kitchen</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
