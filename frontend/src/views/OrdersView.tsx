import React, { useState } from 'react';
import {
  ShoppingBag,
  Plus,
  Clock,
  CheckCircle,
  Play,
  RotateCcw,
  DollarSign,
  Utensils,
  Receipt,
  User,
  AlertCircle
} from 'lucide-react';
import type { Order, OrderStatus, ItemStatus, MenuItem, DiningTable, Staff } from '../types';

interface OrdersViewProps {
  orders: Order[];
  menu: MenuItem[];
  tables: DiningTable[];
  staff: Staff[];
  onUpdateStatus: (id: number, status: OrderStatus) => Promise<void>;
  onUpdateItemStatus: (itemId: number, status: ItemStatus) => Promise<void>;
  onCreateOrder: (order: {
    table_id?: number | null;
    server_id?: number | null;
    order_type: string;
    customer_name: string;
    items: { menu_item_id: number; quantity: number; notes?: string }[];
  }) => Promise<void>;
  onOpenPaymentModal: (order: Order) => void;
}

export const OrdersView: React.FC<OrdersViewProps> = ({
  orders,
  menu,
  tables,
  staff,
  onUpdateStatus,
  onUpdateItemStatus,
  onCreateOrder,
  onOpenPaymentModal,
}) => {
  const [filterStatus, setFilterStatus] = useState<string>('ACTIVE');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [newOrder, setNewOrder] = useState({
    table_id: null as number | null,
    server_id: null as number | null,
    order_type: 'DINE_IN',
    customer_name: 'Walk-in Guest',
    selectedItems: {} as Record<number, { qty: number; notes: string }>,
  });

  const statuses = ['ACTIVE', 'PENDING', 'PREPARING', 'READY', 'SERVED', 'COMPLETED', 'ALL'];

  const filteredOrders = orders.filter(order => {
    if (filterStatus === 'ALL') return true;
    if (filterStatus === 'ACTIVE') {
      return ['PENDING', 'PREPARING', 'READY', 'SERVED'].includes(order.status);
    }
    return order.status === filterStatus;
  });

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const items = Object.entries(newOrder.selectedItems)
      .filter(([_, v]) => v.qty > 0)
      .map(([id, v]) => ({
        menu_item_id: parseInt(id),
        quantity: v.qty,
        notes: v.notes,
      }));

    if (items.length === 0) {
      alert('Please add at least one dish to the order ticket.');
      return;
    }

    await onCreateOrder({
      table_id: newOrder.order_type === 'DINE_IN' ? newOrder.table_id : null,
      server_id: newOrder.server_id,
      order_type: newOrder.order_type,
      customer_name: newOrder.customer_name,
      items,
    });

    setShowCreateModal(false);
    setNewOrder({
      table_id: null,
      server_id: null,
      order_type: 'DINE_IN',
      customer_name: 'Walk-in Guest',
      selectedItems: {},
    });
  };

  const getOrderStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'PENDING':
        return <span className="badge badge-warning">New Order</span>;
      case 'PREPARING':
        return <span className="badge badge-info">Cooking</span>;
      case 'READY':
        return <span className="badge badge-success">Ready for Table</span>;
      case 'SERVED':
        return <span className="badge badge-primary">Served</span>;
      case 'COMPLETED':
        return <span className="badge badge-secondary">Paid & Closed</span>;
      case 'CANCELLED':
        return <span className="badge badge-danger">Cancelled</span>;
      default:
        return <span className="badge">{status}</span>;
    }
  };

  return (
    <div className="view-container">
      {/* Action Header */}
      <div className="view-actions-bar">
        <div className="tabs-filter">
          {statuses.map(st => (
            <button
              key={st}
              className={`filter-btn ${filterStatus === st ? 'active' : ''}`}
              onClick={() => setFilterStatus(st)}
            >
              {st}
            </button>
          ))}
        </div>

        <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
          <Plus size={16} /> New Kitchen Order
        </button>
      </div>

      {/* Orders Grid / KDS Cards */}
      <div className="grid-cards kds-grid">
        {filteredOrders.map(order => (
          <div key={order.id} className={`card order-card order-status-${order.status.toLowerCase()}`}>
            <div className="order-card-header">
              <div>
                <span className="order-number font-bold">{order.order_number}</span>
                <div className="order-type-tag">
                  {order.table_number ? `Table ${order.table_number}` : order.order_type} • {order.customer_name}
                </div>
              </div>
              {getOrderStatusBadge(order.status)}
            </div>

            {/* Line Items */}
            <div className="order-items-list">
              {order.items?.map(it => (
                <div key={it.id} className="order-item-row">
                  <div className="order-item-info">
                    <span className="item-qty-badge">{it.quantity}x</span>
                    <span className="item-name font-medium">{it.item_name}</span>
                    {it.notes && <span className="item-special-note">({it.notes})</span>}
                  </div>
                  <div className="order-item-actions">
                    <button
                      className={`btn-tag btn-tag-${it.item_status.toLowerCase()}`}
                      title="Click to toggle item preparation step"
                      onClick={() => {
                        const nextStatus: Record<ItemStatus, ItemStatus> = {
                          PENDING: 'COOKING',
                          COOKING: 'READY',
                          READY: 'SERVED',
                          SERVED: 'SERVED',
                        };
                        onUpdateItemStatus(it.id, nextStatus[it.item_status]);
                      }}
                    >
                      {it.item_status}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Footer & Price */}
            <div className="order-card-footer">
              <div className="order-price-summary">
                <span className="text-muted">Total:</span>
                <span className="order-total-price font-bold">${order.total_amount.toFixed(2)}</span>
              </div>

              <div className="order-control-buttons">
                {order.status === 'PENDING' && (
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => onUpdateStatus(order.id, 'PREPARING')}
                  >
                    <Play size={13} /> Fire to Cook
                  </button>
                )}

                {order.status === 'PREPARING' && (
                  <button
                    className="btn btn-success btn-sm"
                    onClick={() => onUpdateStatus(order.id, 'READY')}
                  >
                    <CheckCircle size={13} /> Food Ready
                  </button>
                )}

                {order.status === 'READY' && (
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => onUpdateStatus(order.id, 'SERVED')}
                  >
                    <Utensils size={13} /> Mark Served
                  </button>
                )}

                {order.status === 'SERVED' && (
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => onOpenPaymentModal(order)}
                  >
                    <Receipt size={13} /> Settle Bill
                  </button>
                )}

                {order.status !== 'COMPLETED' && order.status !== 'CANCELLED' && (
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => onUpdateStatus(order.id, 'CANCELLED')}
                  >
                    Void
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* New Order Modal */}
      {showCreateModal && (
        <div className="modal-overlay">
          <div className="modal-content modal-lg">
            <h3 className="modal-title">Create Kitchen Order Ticket</h3>
            <form onSubmit={handleCreateSubmit}>
              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">Order Type</label>
                  <select
                    className="form-select"
                    value={newOrder.order_type}
                    onChange={e => setNewOrder({ ...newOrder, order_type: e.target.value })}
                  >
                    <option value="DINE_IN">Dine In</option>
                    <option value="TAKEAWAY">Takeaway / Pick-up</option>
                    <option value="DELIVERY">Delivery</option>
                  </select>
                </div>

                {newOrder.order_type === 'DINE_IN' && (
                  <div className="form-group">
                    <label className="form-label">Assign Table</label>
                    <select
                      className="form-select"
                      value={newOrder.table_id || ''}
                      onChange={e =>
                        setNewOrder({
                          ...newOrder,
                          table_id: e.target.value ? parseInt(e.target.value) : null,
                        })
                      }
                    >
                      <option value="">Select Table...</option>
                      {tables.map(t => (
                        <option key={t.id} value={t.id}>
                          {t.table_number} ({t.location} - {t.status})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Guest / Party Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newOrder.customer_name}
                    onChange={e => setNewOrder({ ...newOrder, customer_name: e.target.value })}
                  />
                </div>
              </div>

              {/* Dish Selector Box */}
              <div className="form-group">
                <label className="form-label">Select Dishes</label>
                <div className="dish-selection-container">
                  {menu.map(item => {
                    const currentEntry = newOrder.selectedItems[item.id] || { qty: 0, notes: '' };
                    return (
                      <div key={item.id} className="dish-selector-row">
                        <div className="dish-info">
                          <span className="font-bold">{item.name}</span>
                          <span className="text-success font-medium">${item.price.toFixed(2)}</span>
                          <span className="badge badge-secondary">{item.category}</span>
                        </div>

                        <div className="dish-controls">
                          <input
                            type="text"
                            placeholder="Allergies / custom prep..."
                            className="form-input form-input-sm"
                            value={currentEntry.notes}
                            onChange={e =>
                              setNewOrder({
                                ...newOrder,
                                selectedItems: {
                                  ...newOrder.selectedItems,
                                  [item.id]: { ...currentEntry, notes: e.target.value },
                                },
                              })
                            }
                          />
                          <div className="qty-stepper">
                            <button
                              type="button"
                              className="stepper-btn"
                              onClick={() =>
                                setNewOrder({
                                  ...newOrder,
                                  selectedItems: {
                                    ...newOrder.selectedItems,
                                    [item.id]: { ...currentEntry, qty: Math.max(0, currentEntry.qty - 1) },
                                  },
                                })
                              }
                            >
                              -
                            </button>
                            <span className="qty-number">{currentEntry.qty}</span>
                            <button
                              type="button"
                              className="stepper-btn"
                              onClick={() =>
                                setNewOrder({
                                  ...newOrder,
                                  selectedItems: {
                                    ...newOrder.selectedItems,
                                    [item.id]: { ...currentEntry, qty: currentEntry.qty + 1 },
                                  },
                                })
                              }
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Send Ticket to Kitchen
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
