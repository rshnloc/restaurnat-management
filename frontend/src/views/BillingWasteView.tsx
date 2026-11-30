import React, { useState } from 'react';
import {
  CreditCard,
  Plus,
  Trash2,
  AlertOctagon,
  FileText,
  DollarSign,
  TrendingDown,
  CheckCircle2
} from 'lucide-react';
import type { Payment, WasteLog, InventoryItem } from '../types';

interface BillingWasteViewProps {
  payments: Payment[];
  wasteLogs: WasteLog[];
  inventory: InventoryItem[];
  onLogWaste: (waste: {
    inventory_item_id: number;
    quantity_wasted: number;
    reason: string;
    reported_by: string;
  }) => Promise<void>;
}

export const BillingWasteView: React.FC<BillingWasteViewProps> = ({
  payments,
  wasteLogs,
  inventory,
  onLogWaste,
}) => {
  const [activeTab, setActiveTab] = useState<'billing' | 'waste'>('billing');
  const [showWasteModal, setShowWasteModal] = useState(false);

  const [newWaste, setNewWaste] = useState({
    inventory_item_id: 1,
    quantity_wasted: 1.0,
    reason: 'PREPARATION_ERROR',
    reported_by: 'Elena Rostova (Head Chef)',
  });

  const totalWasteLoss = wasteLogs.reduce((acc, w) => acc + (w.financial_loss || 0), 0);
  const totalSettledPayments = payments.reduce((acc, p) => acc + p.amount, 0);

  const handleWasteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onLogWaste(newWaste);
    setShowWasteModal(false);
  };

  return (
    <div className="view-container">
      {/* Header bar */}
      <div className="view-actions-bar">
        <div className="tabs-filter">
          <button
            className={`filter-btn ${activeTab === 'billing' ? 'active' : ''}`}
            onClick={() => setActiveTab('billing')}
          >
            Settled Receipts & Invoices (${totalSettledPayments.toFixed(2)})
          </button>
          <button
            className={`filter-btn ${activeTab === 'waste' ? 'active' : ''}`}
            onClick={() => setActiveTab('waste')}
          >
            Kitchen Waste & Loss Log (${totalWasteLoss.toFixed(2)})
          </button>
        </div>

        {activeTab === 'waste' && (
          <button className="btn btn-primary" onClick={() => setShowWasteModal(true)}>
            <Plus size={16} /> Log Spoilage / Waste
          </button>
        )}
      </div>

      {activeTab === 'billing' ? (
        <div className="panel">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Receipt #</th>
                  <th>Order Reference</th>
                  <th>Customer</th>
                  <th>Amount Paid</th>
                  <th>Tip Included</th>
                  <th>Payment Method</th>
                  <th>Timestamp</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {payments.map(p => (
                  <tr key={p.id}>
                    <td className="font-mono font-bold">{p.receipt_number}</td>
                    <td>{p.order_number || `Order #${p.order_id}`}</td>
                    <td>{p.customer_name || 'Guest'}</td>
                    <td className="font-bold text-success">${p.amount.toFixed(2)}</td>
                    <td className="text-muted">${p.tip_amount.toFixed(2)}</td>
                    <td>
                      <span className="badge badge-secondary">{p.payment_method}</span>
                    </td>
                    <td>{p.transaction_time}</td>
                    <td>
                      <span className="badge badge-success">{p.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="panel">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Inventory Ingredient</th>
                  <th>Quantity Wasted</th>
                  <th>Financial Loss ($)</th>
                  <th>Reason Category</th>
                  <th>Reported By</th>
                  <th>Logged Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {wasteLogs.map(w => (
                  <tr key={w.id}>
                    <td className="font-mono text-muted">#{w.id}</td>
                    <td className="font-bold">{w.item_name || `Item #${w.inventory_item_id}`}</td>
                    <td>
                      <span className="text-danger font-bold">
                        {w.quantity_wasted} {w.unit}
                      </span>
                    </td>
                    <td className="font-bold text-danger">
                      ${(w.financial_loss || 0).toFixed(2)}
                    </td>
                    <td>
                      <span className="badge badge-warning">{w.reason}</span>
                    </td>
                    <td>{w.reported_by}</td>
                    <td>{w.logged_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Waste Modal */}
      {showWasteModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="modal-title">Record Kitchen Spoilage / Loss</h3>
            <form onSubmit={handleWasteSubmit}>
              <div className="form-group">
                <label className="form-label">Ingredient</label>
                <select
                  className="form-select"
                  value={newWaste.inventory_item_id}
                  onChange={e => setNewWaste({ ...newWaste, inventory_item_id: parseInt(e.target.value) || 1 })}
                >
                  {inventory.map(item => (
                    <option key={item.id} value={item.id}>
                      {item.name} ({item.current_stock} {item.unit} available)
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Quantity Lost</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  required
                  className="form-input"
                  value={newWaste.quantity_wasted}
                  onChange={e => setNewWaste({ ...newWaste, quantity_wasted: parseFloat(e.target.value) || 1.0 })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Reason</label>
                <select
                  className="form-select"
                  value={newWaste.reason}
                  onChange={e => setNewWaste({ ...newWaste, reason: e.target.value })}
                >
                  <option value="PREPARATION_ERROR">Preparation / Cooking Error</option>
                  <option value="SPOILED">Spoiled / Out of Temp</option>
                  <option value="EXPIRED">Passed Expiry Date</option>
                  <option value="RETURNED_BY_GUEST">Returned by Guest</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Reported By</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  value={newWaste.reported_by}
                  onChange={e => setNewWaste({ ...newWaste, reported_by: e.target.value })}
                />
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowWasteModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Record Loss & Deduct Inventory
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
