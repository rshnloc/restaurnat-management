import React, { useState } from 'react';
import {
  Calendar,
  Plus,
  Users,
  CheckCircle,
  XCircle,
  Clock,
  Phone,
  Mail,
  MessageSquare
} from 'lucide-react';
import type { Reservation, DiningTable } from '../types';

interface ReservationsViewProps {
  reservations: Reservation[];
  tables: DiningTable[];
  onUpdateStatus: (id: number, status: string) => Promise<void>;
  onCreateReservation: (reservation: Omit<Reservation, 'id' | 'status' | 'created_at' | 'table_number' | 'table_location'>) => Promise<void>;
}

export const ReservationsView: React.FC<ReservationsViewProps> = ({
  reservations,
  tables,
  onUpdateStatus,
  onCreateReservation,
}) => {
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState<string>('ALL');

  const [newRes, setNewRes] = useState({
    customer_name: 'Alexander Demo',
    customer_email: 'alex.demo@example.com',
    customer_phone: '+1-555-0101',
    guest_count: 4,
    reservation_time: '2026-12-01 19:30',
    table_id: null as number | null,
    special_requests: 'Anniversary celebration, window table if possible',
  });

  const filteredReservations = reservations.filter(r => {
    if (filter === 'ALL') return true;
    return r.status === filter;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRes.customer_name.trim()) return;
    await onCreateReservation(newRes);
    setShowModal(false);
    setNewRes({
      customer_name: 'Alexander Demo',
      customer_email: 'alex.demo@example.com',
      customer_phone: '+1-555-0101',
      guest_count: 4,
      reservation_time: '2026-12-01 19:30',
      table_id: null,
      special_requests: '',
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return <span className="badge badge-info">Confirmed</span>;
      case 'SEATED':
        return <span className="badge badge-success">Seated</span>;
      case 'COMPLETED':
        return <span className="badge badge-secondary">Completed</span>;
      case 'CANCELLED':
        return <span className="badge badge-danger">Cancelled</span>;
      case 'NO_SHOW':
        return <span className="badge badge-warning">No Show</span>;
      default:
        return <span className="badge">{status}</span>;
    }
  };

  return (
    <div className="view-container">
      {/* Header Bar */}
      <div className="view-actions-bar">
        <div className="tabs-filter">
          {['ALL', 'CONFIRMED', 'SEATED', 'COMPLETED', 'CANCELLED'].map(st => (
            <button
              key={st}
              className={`filter-btn ${filter === st ? 'active' : ''}`}
              onClick={() => setFilter(st)}
            >
              {st}
            </button>
          ))}
        </div>

        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} /> New Reservation
        </button>
      </div>

      {/* Bookings Table */}
      <div className="panel">
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Guest (Demo Profile)</th>
                <th>Contact Info</th>
                <th>Booking Date & Time</th>
                <th>Party Size</th>
                <th>Assigned Table</th>
                <th>Special Notes</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReservations.map(res => (
                <tr key={res.id}>
                  <td>
                    <div className="font-bold">{res.customer_name}</div>
                    <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                      Ref: #{res.id}
                    </div>
                  </td>
                  <td>
                    <div className="contact-info-cell">
                      <span>
                        <Mail size={12} className="inline-icon" /> {res.customer_email}
                      </span>
                      <span className="text-muted">
                        <Phone size={12} className="inline-icon" /> {res.customer_phone}
                      </span>
                    </div>
                  </td>
                  <td>
                    <span className="font-medium">
                      <Clock size={12} className="inline-icon" /> {res.reservation_time}
                    </span>
                  </td>
                  <td>
                    <span className="font-bold">
                      <Users size={12} className="inline-icon" /> {res.guest_count} Guests
                    </span>
                  </td>
                  <td>
                    {res.table_number ? (
                      <span className="badge badge-secondary">{res.table_number}</span>
                    ) : (
                      <span className="text-muted">Unassigned</span>
                    )}
                  </td>
                  <td>
                    {res.special_requests ? (
                      <span className="special-notes-text">
                        <MessageSquare size={12} className="inline-icon" /> {res.special_requests}
                      </span>
                    ) : (
                      <span className="text-muted">-</span>
                    )}
                  </td>
                  <td>{getStatusBadge(res.status)}</td>
                  <td style={{ textAlign: 'right' }}>
                    {res.status === 'CONFIRMED' && (
                      <div className="action-button-group">
                        <button
                          className="btn btn-success btn-sm"
                          title="Seat Party"
                          onClick={() => onUpdateStatus(res.id, 'SEATED')}
                        >
                          Seat
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          title="Cancel Booking"
                          onClick={() => onUpdateStatus(res.id, 'CANCELLED')}
                        >
                          Cancel
                        </button>
                      </div>
                    )}

                    {res.status === 'SEATED' && (
                      <button
                        className="btn btn-primary btn-sm"
                        title="Mark Dinner Completed"
                        onClick={() => onUpdateStatus(res.id, 'COMPLETED')}
                      >
                        Complete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reservation Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content modal-lg">
            <h3 className="modal-title">Book Table Reservation</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">Customer Name</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={newRes.customer_name}
                    onChange={e => setNewRes({ ...newRes, customer_name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email (Demo)</label>
                  <input
                    type="email"
                    required
                    className="form-input"
                    value={newRes.customer_email}
                    onChange={e => setNewRes({ ...newRes, customer_email: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone (Demo)</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={newRes.customer_phone}
                    onChange={e => setNewRes({ ...newRes, customer_phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">Party Size</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    required
                    className="form-input"
                    value={newRes.guest_count}
                    onChange={e => setNewRes({ ...newRes, guest_count: parseInt(e.target.value) || 2 })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Reservation Timestamp</label>
                  <input
                    type="text"
                    required
                    placeholder="YYYY-MM-DD HH:MM"
                    className="form-input"
                    value={newRes.reservation_time}
                    onChange={e => setNewRes({ ...newRes, reservation_time: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Assign Table</label>
                  <select
                    className="form-select"
                    value={newRes.table_id || ''}
                    onChange={e =>
                      setNewRes({
                        ...newRes,
                        table_id: e.target.value ? parseInt(e.target.value) : null,
                      })
                    }
                  >
                    <option value="">Auto-Assign / Front Desk Discretion</option>
                    {tables.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.table_number} ({t.location} - {t.capacity} seats)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Special Dietary & Seating Requests</label>
                <textarea
                  className="form-textarea"
                  rows={2}
                  value={newRes.special_requests}
                  onChange={e => setNewRes({ ...newRes, special_requests: e.target.value })}
                />
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Confirm Reservation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
