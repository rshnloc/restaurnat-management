import React, { useState } from 'react';
import {
  Users,
  Plus,
  Clock,
  DollarSign,
  Mail,
  Phone,
  Briefcase,
  Calendar,
  CheckCircle,
  Play
} from 'lucide-react';
import type { Staff, StaffShift, StaffRole } from '../types';

interface StaffViewProps {
  staff: Staff[];
  shifts: StaffShift[];
  onCreateStaff: (staff: Omit<Staff, 'id'>) => Promise<void>;
  onCreateShift: (shift: Omit<StaffShift, 'id'>) => Promise<void>;
}

export const StaffView: React.FC<StaffViewProps> = ({
  staff,
  shifts,
  onCreateStaff,
  onCreateShift,
}) => {
  const [activeTab, setActiveTab] = useState<'roster' | 'shifts'>('roster');
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [showShiftModal, setShowShiftModal] = useState(false);

  const [newStaff, setNewStaff] = useState({
    staff_code: '',
    full_name: '',
    email: '',
    phone: '',
    role: 'SERVER' as StaffRole,
    hourly_rate: 19.5,
    status: 'ACTIVE' as const,
    hired_date: '2026-12-01',
  });

  const [newShift, setNewShift] = useState({
    staff_id: 1,
    shift_date: '2026-12-01',
    clock_in: '16:00',
    clock_out: '23:30',
    break_minutes: 30,
    tips_collected: 85.0,
    status: 'COMPLETED' as const,
  });

  const handleStaffSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaff.full_name.trim()) return;
    await onCreateStaff(newStaff);
    setShowStaffModal(false);
    setNewStaff({
      staff_code: '',
      full_name: '',
      email: '',
      phone: '',
      role: 'SERVER',
      hourly_rate: 19.5,
      status: 'ACTIVE',
      hired_date: '2026-12-01',
    });
  };

  const handleShiftSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onCreateShift(newShift);
    setShowShiftModal(false);
  };

  const getRoleBadge = (role: StaffRole) => {
    switch (role) {
      case 'MANAGER':
        return <span className="badge badge-primary">Manager</span>;
      case 'HEAD_CHEF':
        return <span className="badge badge-warning">Head Chef</span>;
      case 'LINE_COOK':
        return <span className="badge badge-info">Line Cook</span>;
      case 'SERVER':
        return <span className="badge badge-success">Server</span>;
      case 'BARTENDER':
        return <span className="badge badge-secondary">Bartender</span>;
      default:
        return <span className="badge">{role}</span>;
    }
  };

  return (
    <div className="view-container">
      {/* View Switcher */}
      <div className="view-actions-bar">
        <div className="tabs-filter">
          <button
            className={`filter-btn ${activeTab === 'roster' ? 'active' : ''}`}
            onClick={() => setActiveTab('roster')}
          >
            Staff Directory ({staff.length})
          </button>
          <button
            className={`filter-btn ${activeTab === 'shifts' ? 'active' : ''}`}
            onClick={() => setActiveTab('shifts')}
          >
            Clock-in & Shift Records ({shifts.length})
          </button>
        </div>

        {activeTab === 'roster' ? (
          <button className="btn btn-primary" onClick={() => setShowStaffModal(true)}>
            <Plus size={16} /> Add Team Member
          </button>
        ) : (
          <button className="btn btn-primary" onClick={() => setShowShiftModal(true)}>
            <Plus size={16} /> Log Shift Record
          </button>
        )}
      </div>

      {activeTab === 'roster' ? (
        <div className="grid-cards">
          {staff.map(member => (
            <div key={member.id} className="card staff-card">
              <div className="staff-header">
                <div>
                  <h4 className="staff-name font-bold">{member.full_name}</h4>
                  <div className="staff-code text-muted">{member.staff_code}</div>
                </div>
                {getRoleBadge(member.role)}
              </div>

              <div className="staff-details">
                <div className="staff-detail-row">
                  <Mail size={13} className="inline-icon text-muted" />
                  <span>{member.email}</span>
                </div>
                <div className="staff-detail-row">
                  <Phone size={13} className="inline-icon text-muted" />
                  <span>{member.phone}</span>
                </div>
                <div className="staff-detail-row">
                  <DollarSign size={13} className="inline-icon text-muted" />
                  <span>Wage: <strong>${member.hourly_rate.toFixed(2)}/hr</strong></span>
                </div>
                <div className="staff-detail-row">
                  <Calendar size={13} className="inline-icon text-muted" />
                  <span className="text-muted">Hired: {member.hired_date}</span>
                </div>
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
                  <th>Employee</th>
                  <th>Role</th>
                  <th>Shift Date</th>
                  <th>Clock-in</th>
                  <th>Clock-out</th>
                  <th>Break Time</th>
                  <th>Tips Collected</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {shifts.map(shift => (
                  <tr key={shift.id}>
                    <td className="font-bold">{shift.full_name || `Staff #${shift.staff_id}`}</td>
                    <td>
                      <span className="badge badge-secondary">{shift.role || 'Staff'}</span>
                    </td>
                    <td>{shift.shift_date}</td>
                    <td>
                      <Clock size={12} className="inline-icon" /> {shift.clock_in}
                    </td>
                    <td>{shift.clock_out || 'Active'}</td>
                    <td>{shift.break_minutes} mins</td>
                    <td className="font-bold text-success">${shift.tips_collected.toFixed(2)}</td>
                    <td>
                      <span className="badge badge-success">{shift.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Staff Modal */}
      {showStaffModal && (
        <div className="modal-overlay">
          <div className="modal-content modal-lg">
            <h3 className="modal-title">Add Restaurant Staff Member</h3>
            <form onSubmit={handleStaffSubmit}>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Employee ID Code</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. EMP-108"
                    className="form-input"
                    value={newStaff.staff_code}
                    onChange={e => setNewStaff({ ...newStaff, staff_code: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rachel Green"
                    className="form-input"
                    value={newStaff.full_name}
                    onChange={e => setNewStaff({ ...newStaff, full_name: e.target.value })}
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
                    value={newStaff.email}
                    onChange={e => setNewStaff({ ...newStaff, email: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone (Demo)</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={newStaff.phone}
                    onChange={e => setNewStaff({ ...newStaff, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select
                    className="form-select"
                    value={newStaff.role}
                    onChange={e => setNewStaff({ ...newStaff, role: e.target.value as StaffRole })}
                  >
                    <option value="MANAGER">Manager</option>
                    <option value="HEAD_CHEF">Head Chef</option>
                    <option value="LINE_COOK">Line Cook</option>
                    <option value="SERVER">Server</option>
                    <option value="BARTENDER">Bartender</option>
                    <option value="HOST">Host</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Hourly Rate ($)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="15"
                    className="form-input"
                    value={newStaff.hourly_rate}
                    onChange={e => setNewStaff({ ...newStaff, hourly_rate: parseFloat(e.target.value) || 18.0 })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Hire Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={newStaff.hired_date}
                    onChange={e => setNewStaff({ ...newStaff, hired_date: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowStaffModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Staff Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Shift Modal */}
      {showShiftModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="modal-title">Log Shift Attendance</h3>
            <form onSubmit={handleShiftSubmit}>
              <div className="form-group">
                <label className="form-label">Select Team Member</label>
                <select
                  className="form-select"
                  value={newShift.staff_id}
                  onChange={e => setNewShift({ ...newShift, staff_id: parseInt(e.target.value) || 1 })}
                >
                  {staff.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.full_name} ({s.role})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={newShift.shift_date}
                    onChange={e => setNewShift({ ...newShift, shift_date: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Clock In</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newShift.clock_in}
                    onChange={e => setNewShift({ ...newShift, clock_in: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Clock Out</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newShift.clock_out}
                    onChange={e => setNewShift({ ...newShift, clock_out: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Break (mins)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={newShift.break_minutes}
                    onChange={e => setNewShift({ ...newShift, break_minutes: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Tips Collected ($)</label>
                  <input
                    type="number"
                    step="0.5"
                    className="form-input"
                    value={newShift.tips_collected}
                    onChange={e => setNewShift({ ...newShift, tips_collected: parseFloat(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowShiftModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Shift
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
