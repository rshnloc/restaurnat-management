import React, { useState } from 'react';
import {
  Layers,
  Plus,
  QrCode,
  Users,
  CheckCircle,
  Coffee,
  Clock,
  Sparkles,
  Trash2,
  DollarSign
} from 'lucide-react';
import type { DiningTable, TableStatus, TableLocation } from '../types';

interface TablesViewProps {
  tables: DiningTable[];
  onUpdateStatus: (id: number, status: TableStatus) => Promise<void>;
  onCreateTable: (table: Omit<DiningTable, 'id'>) => Promise<void>;
  onDeleteTable: (id: number) => Promise<void>;
}

export const TablesView: React.FC<TablesViewProps> = ({
  tables,
  onUpdateStatus,
  onCreateTable,
  onDeleteTable,
}) => {
  const [selectedLocation, setSelectedLocation] = useState<string>('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTable, setNewTable] = useState<{
    table_number: string;
    capacity: number;
    status: TableStatus;
    location: TableLocation;
    min_spend: number;
  }>({
    table_number: '',
    capacity: 4,
    status: 'AVAILABLE',
    location: 'Main Dining',
    min_spend: 0,
  });

  const locations: string[] = ['All', 'Main Dining', 'Patio', 'Rooftop', 'Bar', 'Private Room'];

  const filteredTables = selectedLocation === 'All'
    ? tables
    : tables.filter(t => t.location === selectedLocation);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTable.table_number.trim()) return;
    await onCreateTable(newTable);
    setShowAddModal(false);
    setNewTable({
      table_number: '',
      capacity: 4,
      status: 'AVAILABLE',
      location: 'Main Dining',
      min_spend: 0,
    });
  };

  const getStatusBadge = (status: TableStatus) => {
    switch (status) {
      case 'AVAILABLE':
        return <span className="badge badge-available">Available</span>;
      case 'OCCUPIED':
        return <span className="badge badge-occupied">Occupied</span>;
      case 'RESERVED':
        return <span className="badge badge-reserved">Reserved</span>;
      case 'CLEANING':
        return <span className="badge badge-warning">Cleaning</span>;
      case 'OUT_OF_SERVICE':
        return <span className="badge badge-danger">Out of Service</span>;
      default:
        return <span className="badge">{status}</span>;
    }
  };

  return (
    <div className="view-container">
      {/* Control Bar */}
      <div className="view-actions-bar">
        <div className="tabs-filter">
          {locations.map(loc => (
            <button
              key={loc}
              className={`filter-btn ${selectedLocation === loc ? 'active' : ''}`}
              onClick={() => setSelectedLocation(loc)}
            >
              {loc}
            </button>
          ))}
        </div>

        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          <Plus size={16} /> Add Table
        </button>
      </div>

      {/* Grid of Tables */}
      <div className="grid-cards">
        {filteredTables.map(table => (
          <div key={table.id} className={`card table-card table-card-${table.status.toLowerCase()}`}>
            <div className="table-card-header">
              <div className="table-id-group">
                <span className="table-title">{table.table_number}</span>
                <span className="table-location-tag">{table.location}</span>
              </div>
              {getStatusBadge(table.status)}
            </div>

            <div className="table-meta">
              <div className="meta-item">
                <Users size={14} className="inline-icon" />
                <span>Capacity: <strong>{table.capacity} Guests</strong></span>
              </div>
              {table.min_spend && table.min_spend > 0 ? (
                <div className="meta-item">
                  <DollarSign size={14} className="inline-icon" />
                  <span>Min Spend: <strong>${table.min_spend.toFixed(2)}</strong></span>
                </div>
              ) : null}
              {table.qr_code && (
                <div className="meta-item text-muted">
                  <QrCode size={14} className="inline-icon" />
                  <span>Code: {table.qr_code}</span>
                </div>
              )}
            </div>

            {/* Quick Status Toggles */}
            <div className="table-actions">
              {table.status !== 'AVAILABLE' && (
                <button
                  className="btn btn-secondary btn-sm"
                  title="Make Table Ready"
                  onClick={() => onUpdateStatus(table.id, 'AVAILABLE')}
                >
                  <CheckCircle size={14} /> Clear
                </button>
              )}

              {table.status !== 'OCCUPIED' && (
                <button
                  className="btn btn-secondary btn-sm"
                  title="Seat Guests"
                  onClick={() => onUpdateStatus(table.id, 'OCCUPIED')}
                >
                  <Users size={14} /> Seat
                </button>
              )}

              {table.status !== 'CLEANING' && (
                <button
                  className="btn btn-secondary btn-sm"
                  title="Needs Sanitizing"
                  onClick={() => onUpdateStatus(table.id, 'CLEANING')}
                >
                  <Sparkles size={14} /> Clean
                </button>
              )}

              <button
                className="btn btn-danger btn-sm"
                title="Delete Table"
                onClick={() => onDeleteTable(table.id)}
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Table Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="modal-title">Add Dining Table</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Table Identifier / Number</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. T-12, PATIO-04, ROOF-01"
                  required
                  value={newTable.table_number}
                  onChange={e => setNewTable({ ...newTable, table_number: e.target.value })}
                />
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Seating Capacity</label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    className="form-input"
                    required
                    value={newTable.capacity}
                    onChange={e => setNewTable({ ...newTable, capacity: parseInt(e.target.value) || 2 })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Floor Location</label>
                  <select
                    className="form-select"
                    value={newTable.location}
                    onChange={e => setNewTable({ ...newTable, location: e.target.value as TableLocation })}
                  >
                    <option value="Main Dining">Main Dining</option>
                    <option value="Patio">Patio</option>
                    <option value="Rooftop">Rooftop</option>
                    <option value="Bar">Bar</option>
                    <option value="Private Room">Private Room</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Minimum Spend Requirement ($)</label>
                <input
                  type="number"
                  min="0"
                  step="5"
                  className="form-input"
                  value={newTable.min_spend}
                  onChange={e => setNewTable({ ...newTable, min_spend: parseFloat(e.target.value) || 0 })}
                />
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Table
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
