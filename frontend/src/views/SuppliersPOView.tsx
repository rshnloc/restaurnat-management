import React, { useState } from 'react';
import {
  Truck,
  Plus,
  Mail,
  Phone,
  MapPin,
  ClipboardList,
  CheckCircle,
  Clock,
  DollarSign,
  Package
} from 'lucide-react';
import type { Supplier, PurchaseOrder, InventoryItem } from '../types';

interface SuppliersPOViewProps {
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  inventory: InventoryItem[];
  onCreateSupplier: (supplier: Omit<Supplier, 'id'>) => Promise<void>;
  onCreatePO: (po: {
    po_number: string;
    supplier_id: number;
    order_date: string;
    expected_date?: string;
    notes?: string;
    items: { inventory_item_id: number; quantity_ordered: number; unit_cost: number }[];
  }) => Promise<void>;
  onUpdatePOStatus: (id: number, status: string) => Promise<void>;
}

export const SuppliersPOView: React.FC<SuppliersPOViewProps> = ({
  suppliers,
  purchaseOrders,
  inventory,
  onCreateSupplier,
  onCreatePO,
  onUpdatePOStatus,
}) => {
  const [subTab, setSubTab] = useState<'suppliers' | 'pos'>('suppliers');
  const [showSupplierModal, setShowSupplierModal] = useState(false);
  const [showPOModal, setShowPOModal] = useState(false);

  const [newSupplier, setNewSupplier] = useState({
    name: '',
    contact_person: '',
    email: '',
    phone: '',
    address: '',
    category: 'Produce',
    payment_terms: 'NET30',
    status: 'ACTIVE' as const,
  });

  const [newPO, setNewPO] = useState({
    po_number: `PO-${Date.now().toString().slice(-6)}`,
    supplier_id: 1,
    order_date: '2026-12-01',
    expected_date: '2026-12-03',
    notes: 'Urgent weekend dining restock',
    selectedItems: {} as Record<number, { qty: number; cost: number }>,
  });

  const handleSupplierSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSupplier.name.trim()) return;
    await onCreateSupplier(newSupplier);
    setShowSupplierModal(false);
    setNewSupplier({
      name: '',
      contact_person: '',
      email: '',
      phone: '',
      address: '',
      category: 'Produce',
      payment_terms: 'NET30',
      status: 'ACTIVE',
    });
  };

  const handlePOSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const items = Object.entries(newPO.selectedItems)
      .filter(([_, v]) => v.qty > 0)
      .map(([id, v]) => ({
        inventory_item_id: parseInt(id),
        quantity_ordered: v.qty,
        unit_cost: v.cost,
      }));

    if (items.length === 0) {
      alert('Please add at least one inventory item to order.');
      return;
    }

    await onCreatePO({
      po_number: newPO.po_number,
      supplier_id: newPO.supplier_id,
      order_date: newPO.order_date,
      expected_date: newPO.expected_date,
      notes: newPO.notes,
      items,
    });

    setShowPOModal(false);
    setNewPO({
      po_number: `PO-${Date.now().toString().slice(-6)}`,
      supplier_id: 1,
      order_date: '2026-12-01',
      expected_date: '2026-12-03',
      notes: '',
      selectedItems: {},
    });
  };

  return (
    <div className="view-container">
      {/* Action Header */}
      <div className="view-actions-bar">
        <div className="tabs-filter">
          <button
            className={`filter-btn ${subTab === 'suppliers' ? 'active' : ''}`}
            onClick={() => setSubTab('suppliers')}
          >
            Vendor Directory ({suppliers.length})
          </button>
          <button
            className={`filter-btn ${subTab === 'pos' ? 'active' : ''}`}
            onClick={() => setSubTab('pos')}
          >
            Purchase Orders ({purchaseOrders.length})
          </button>
        </div>

        {subTab === 'suppliers' ? (
          <button className="btn btn-primary" onClick={() => setShowSupplierModal(true)}>
            <Plus size={16} /> Add Supplier
          </button>
        ) : (
          <button className="btn btn-primary" onClick={() => setShowPOModal(true)}>
            <Plus size={16} /> Create Purchase Order
          </button>
        )}
      </div>

      {subTab === 'suppliers' ? (
        <div className="grid-cards">
          {suppliers.map(sup => (
            <div key={sup.id} className="card supplier-card">
              <div className="supplier-header">
                <div>
                  <h4 className="supplier-name font-bold">{sup.name}</h4>
                  <span className="badge badge-secondary">{sup.category}</span>
                </div>
                <span className="badge badge-success">{sup.payment_terms}</span>
              </div>

              <div className="supplier-details">
                <div className="detail-row">
                  <span className="text-muted">Contact:</span>
                  <span className="font-medium">{sup.contact_person}</span>
                </div>
                <div className="detail-row">
                  <Mail size={13} className="inline-icon text-muted" />
                  <span>{sup.email}</span>
                </div>
                <div className="detail-row">
                  <Phone size={13} className="inline-icon text-muted" />
                  <span>{sup.phone}</span>
                </div>
                {sup.address && (
                  <div className="detail-row text-muted">
                    <MapPin size={13} className="inline-icon" />
                    <span>{sup.address}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="panel">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>PO Number</th>
                  <th>Supplier</th>
                  <th>Order Date</th>
                  <th>Expected Delivery</th>
                  <th>Total Cost</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {purchaseOrders.map(po => (
                  <tr key={po.id}>
                    <td className="font-mono font-bold">{po.po_number}</td>
                    <td>{po.supplier_name || `Supplier #${po.supplier_id}`}</td>
                    <td>{po.order_date}</td>
                    <td>{po.expected_date || '-'}</td>
                    <td className="font-bold text-success">${po.total_cost.toFixed(2)}</td>
                    <td>
                      <span className={`badge badge-${po.status === 'RECEIVED' ? 'success' : 'warning'}`}>
                        {po.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {po.status === 'PENDING' && (
                        <div className="action-button-group">
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => onUpdatePOStatus(po.id, 'ORDERED')}
                          >
                            Mark Ordered
                          </button>
                          <button
                            className="btn btn-success btn-sm"
                            onClick={() => onUpdatePOStatus(po.id, 'RECEIVED')}
                          >
                            Receive & Restock
                          </button>
                        </div>
                      )}
                      {po.status === 'ORDERED' && (
                        <button
                          className="btn btn-success btn-sm"
                          onClick={() => onUpdatePOStatus(po.id, 'RECEIVED')}
                        >
                          Receive & Restock
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Supplier Modal */}
      {showSupplierModal && (
        <div className="modal-overlay">
          <div className="modal-content modal-lg">
            <h3 className="modal-title">Register Supplier Vendor</h3>
            <form onSubmit={handleSupplierSubmit}>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Company Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apex Seafood Imports"
                    className="form-input"
                    value={newSupplier.name}
                    onChange={e => setNewSupplier({ ...newSupplier, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Primary Contact Person</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Michael Scott"
                    className="form-input"
                    value={newSupplier.contact_person}
                    onChange={e => setNewSupplier({ ...newSupplier, contact_person: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Email (Demo)</label>
                  <input
                    type="email"
                    required
                    className="form-input"
                    value={newSupplier.email}
                    onChange={e => setNewSupplier({ ...newSupplier, email: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone (Demo)</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={newSupplier.phone}
                    onChange={e => setNewSupplier({ ...newSupplier, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-select"
                    value={newSupplier.category}
                    onChange={e => setNewSupplier({ ...newSupplier, category: e.target.value })}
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
                <div className="form-group">
                  <label className="form-label">Payment Terms</label>
                  <select
                    className="form-select"
                    value={newSupplier.payment_terms}
                    onChange={e => setNewSupplier({ ...newSupplier, payment_terms: e.target.value })}
                  >
                    <option value="NET15">NET 15 Days</option>
                    <option value="NET30">NET 30 Days</option>
                    <option value="NET60">NET 60 Days</option>
                    <option value="COD">Cash On Delivery</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Warehouse Address</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Facility street address..."
                  value={newSupplier.address}
                  onChange={e => setNewSupplier({ ...newSupplier, address: e.target.value })}
                />
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowSupplierModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Supplier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PO Modal */}
      {showPOModal && (
        <div className="modal-overlay">
          <div className="modal-content modal-lg">
            <h3 className="modal-title">Generate Purchase Order</h3>
            <form onSubmit={handlePOSubmit}>
              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">PO Code</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={newPO.po_number}
                    onChange={e => setNewPO({ ...newPO, po_number: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Vendor</label>
                  <select
                    className="form-select"
                    value={newPO.supplier_id}
                    onChange={e => setNewPO({ ...newPO, supplier_id: parseInt(e.target.value) || 1 })}
                  >
                    {suppliers.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.category})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Expected Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={newPO.expected_date}
                    onChange={e => setNewPO({ ...newPO, expected_date: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Select Inventory SKUs to Order</label>
                <div className="dish-selection-container" style={{ maxHeight: '220px' }}>
                  {inventory.map(item => {
                    const entry = newPO.selectedItems[item.id] || { qty: 0, cost: item.unit_cost };
                    return (
                      <div key={item.id} className="dish-selector-row">
                        <div>
                          <strong>{item.name}</strong> ({item.unit}) • Current: {item.current_stock}
                        </div>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <span>Cost: ${item.unit_cost.toFixed(2)}</span>
                          <input
                            type="number"
                            min="0"
                            step="1"
                            placeholder="Qty"
                            style={{ width: '80px' }}
                            className="form-input form-input-sm"
                            value={entry.qty || ''}
                            onChange={e =>
                              setNewPO({
                                ...newPO,
                                selectedItems: {
                                  ...newPO.selectedItems,
                                  [item.id]: { qty: parseFloat(e.target.value) || 0, cost: item.unit_cost },
                                },
                              })
                            }
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowPOModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Transmit Purchase Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
