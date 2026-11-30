import React, { useState } from 'react';
import {
  Boxes,
  Plus,
  AlertTriangle,
  ArrowUpDown,
  RefreshCw,
  Trash2,
  Package,
  TrendingDown,
  Building
} from 'lucide-react';
import type { InventoryItem, Supplier } from '../types';

interface InventoryViewProps {
  inventory: InventoryItem[];
  suppliers: Supplier[];
  onAdjustStock: (id: number, delta: number, reason: string) => Promise<void>;
  onCreateItem: (item: Omit<InventoryItem, 'id' | 'supplier_name' | 'supplier_phone'>) => Promise<void>;
  onDeleteItem: (id: number) => Promise<void>;
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  inventory,
  suppliers,
  onAdjustStock,
  onCreateItem,
  onDeleteItem,
}) => {
  const [filterLowStock, setFilterLowStock] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [adjustDelta, setAdjustDelta] = useState<number>(0);
  const [adjustReason, setAdjustReason] = useState<string>('Restock delivery arrived');

  const [newItem, setNewItem] = useState({
    sku: '',
    name: '',
    category: 'Produce',
    unit: 'kg',
    current_stock: 10.0,
    min_threshold: 5.0,
    ideal_stock: 25.0,
    unit_cost: 4.5,
    supplier_id: null as number | null,
  });

  const filteredItems = filterLowStock
    ? inventory.filter(i => i.current_stock <= i.min_threshold)
    : inventory;

  const handleAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;
    await onAdjustStock(selectedItem.id, adjustDelta, adjustReason);
    setShowAdjustModal(false);
    setSelectedItem(null);
    setAdjustDelta(0);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.sku.trim() || !newItem.name.trim()) return;
    await onCreateItem(newItem);
    setShowAddModal(false);
    setNewItem({
      sku: '',
      name: '',
      category: 'Produce',
      unit: 'kg',
      current_stock: 10.0,
      min_threshold: 5.0,
      ideal_stock: 25.0,
      unit_cost: 4.5,
      supplier_id: null,
    });
  };

  return (
    <div className="view-container">
      {/* Action Header */}
      <div className="view-actions-bar">
        <div className="tabs-filter">
          <button
            className={`filter-btn ${!filterLowStock ? 'active' : ''}`}
            onClick={() => setFilterLowStock(false)}
          >
            All Stock Items ({inventory.length})
          </button>
          <button
            className={`filter-btn ${filterLowStock ? 'active' : ''}`}
            onClick={() => setFilterLowStock(true)}
          >
            <AlertTriangle size={14} className="inline-icon text-warning" />
            Low Stock Alerts ({inventory.filter(i => i.current_stock <= i.min_threshold).length})
          </button>
        </div>

        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          <Plus size={16} /> Add Inventory SKU
        </button>
      </div>

      {/* Inventory Table */}
      <div className="panel">
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Item Name</th>
                <th>Category</th>
                <th>In Stock</th>
                <th>Threshold (Min / Ideal)</th>
                <th>Unit Cost</th>
                <th>Total Valuation</th>
                <th>Supplier</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map(item => {
                const isLow = item.current_stock <= item.min_threshold;
                const valuation = item.current_stock * item.unit_cost;
                return (
                  <tr key={item.id} className={isLow ? 'row-alert' : ''}>
                    <td className="font-mono text-muted">{item.sku}</td>
                    <td className="font-bold">{item.name}</td>
                    <td>
                      <span className="badge badge-secondary">{item.category}</span>
                    </td>
                    <td>
                      <span className={`font-bold ${isLow ? 'text-danger' : 'text-success'}`}>
                        {item.current_stock} {item.unit}
                      </span>
                    </td>
                    <td className="text-muted">
                      Min: {item.min_threshold} | Ideal: {item.ideal_stock} {item.unit}
                    </td>
                    <td>${item.unit_cost.toFixed(2)} / {item.unit}</td>
                    <td className="font-bold">${valuation.toFixed(2)}</td>
                    <td>
                      {item.supplier_name ? (
                        <span className="text-muted">
                          <Building size={12} className="inline-icon" /> {item.supplier_name}
                        </span>
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="action-button-group">
                        <button
                          className="btn btn-secondary btn-sm"
                          title="Adjust Stock Quantity"
                          onClick={() => {
                            setSelectedItem(item);
                            setShowAdjustModal(true);
                          }}
                        >
                          <ArrowUpDown size={14} /> Adjust
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          title="Delete SKU"
                          onClick={() => onDeleteItem(item.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Adjust Stock Modal */}
      {showAdjustModal && selectedItem && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="modal-title">Adjust Inventory Stock: {selectedItem.name}</h3>
            <form onSubmit={handleAdjustSubmit}>
              <div className="form-group">
                <label className="form-label">
                  Current Stock: <strong>{selectedItem.current_stock} {selectedItem.unit}</strong>
                </label>
              </div>

              <div className="form-group">
                <label className="form-label">Quantity Adjustment (+ Add, - Deduct)</label>
                <input
                  type="number"
                  step="0.5"
                  required
                  className="form-input"
                  placeholder="e.g. +10 or -3.5"
                  value={adjustDelta}
                  onChange={e => setAdjustDelta(parseFloat(e.target.value) || 0)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Adjustment Reason</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  placeholder="e.g. Supplier delivery, spoilage audit, kitchen transfer"
                  value={adjustReason}
                  onChange={e => setAdjustReason(e.target.value)}
                />
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAdjustModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Stock Level
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add SKU Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content modal-lg">
            <h3 className="modal-title">Add Inventory SKU</h3>
            <form onSubmit={handleAddSubmit}>
              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">SKU Code</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. SKU-PROD-TOMATO"
                    className="form-input"
                    value={newItem.sku}
                    onChange={e => setNewItem({ ...newItem, sku: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Item Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. San Marzano Tomatoes"
                    className="form-input"
                    value={newItem.name}
                    onChange={e => setNewItem({ ...newItem, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-select"
                    value={newItem.category}
                    onChange={e => setNewItem({ ...newItem, category: e.target.value })}
                  >
                    <option value="Meat & Poultry">Meat & Poultry</option>
                    <option value="Produce">Produce</option>
                    <option value="Seafood">Seafood</option>
                    <option value="Dairy">Dairy</option>
                    <option value="Bakery">Bakery</option>
                    <option value="Beverages">Beverages</option>
                    <option value="Dry Goods">Dry Goods</option>
                  </select>
                </div>
              </div>

              <div className="form-grid-4">
                <div className="form-group">
                  <label className="form-label">Unit of Measure</label>
                  <select
                    className="form-select"
                    value={newItem.unit}
                    onChange={e => setNewItem({ ...newItem, unit: e.target.value })}
                  >
                    <option value="kg">kg</option>
                    <option value="grams">grams</option>
                    <option value="liters">liters</option>
                    <option value="units">units</option>
                    <option value="boxes">boxes</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Current Stock</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    required
                    className="form-input"
                    value={newItem.current_stock}
                    onChange={e => setNewItem({ ...newItem, current_stock: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Min Threshold</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    required
                    className="form-input"
                    value={newItem.min_threshold}
                    onChange={e => setNewItem({ ...newItem, min_threshold: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Unit Cost ($)</label>
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    required
                    className="form-input"
                    value={newItem.unit_cost}
                    onChange={e => setNewItem({ ...newItem, unit_cost: parseFloat(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Preferred Supplier</label>
                <select
                  className="form-select"
                  value={newItem.supplier_id || ''}
                  onChange={e =>
                    setNewItem({
                      ...newItem,
                      supplier_id: e.target.value ? parseInt(e.target.value) : null,
                    })
                  }
                >
                  <option value="">Select Supplier...</option>
                  {suppliers.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.category})
                    </option>
                  ))}
                </select>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save SKU
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
