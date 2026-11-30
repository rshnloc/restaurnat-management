import React, { useState } from 'react';
import {
  HeartHandshake,
  Plus,
  Star,
  Award,
  DollarSign,
  Mail,
  Phone,
  MessageSquare,
  Gift
} from 'lucide-react';
import type { Customer, Feedback } from '../types';

interface CustomersFeedbackViewProps {
  customers: Customer[];
  feedback: Feedback[];
  onCreateCustomer: (customer: Omit<Customer, 'id' | 'registered_at'>) => Promise<void>;
  onSubmitFeedback: (feedback: Omit<Feedback, 'id' | 'created_at'>) => Promise<void>;
}

export const CustomersFeedbackView: React.FC<CustomersFeedbackViewProps> = ({
  customers,
  feedback,
  onCreateCustomer,
  onSubmitFeedback,
}) => {
  const [subTab, setSubTab] = useState<'crm' | 'reviews'>('crm');
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);

  const [newCust, setNewCust] = useState({
    customer_code: '',
    full_name: '',
    email: '',
    phone: '',
    tier: 'BRONZE' as const,
    loyalty_points: 0,
    total_spent: 0,
    notes: '',
  });

  const [newReview, setNewReview] = useState({
    customer_name: 'Demo Guest',
    food_rating: 5,
    service_rating: 5,
    ambiance_rating: 5,
    comments: '',
  });

  const handleCustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCust.full_name.trim()) return;
    await onCreateCustomer(newCust);
    setShowCustomerModal(false);
    setNewCust({
      customer_code: '',
      full_name: '',
      email: '',
      phone: '',
      tier: 'BRONZE',
      loyalty_points: 0,
      total_spent: 0,
      notes: '',
    });
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmitFeedback(newReview);
    setShowReviewModal(false);
    setNewReview({
      customer_name: 'Demo Guest',
      food_rating: 5,
      service_rating: 5,
      ambiance_rating: 5,
      comments: '',
    });
  };

  const getTierBadge = (tier: string) => {
    switch (tier) {
      case 'PLATINUM':
        return <span className="badge badge-primary">Platinum VIP</span>;
      case 'GOLD':
        return <span className="badge badge-warning">Gold Member</span>;
      case 'SILVER':
        return <span className="badge badge-info">Silver</span>;
      default:
        return <span className="badge badge-secondary">Bronze</span>;
    }
  };

  return (
    <div className="view-container">
      {/* Action Header */}
      <div className="view-actions-bar">
        <div className="tabs-filter">
          <button
            className={`filter-btn ${subTab === 'crm' ? 'active' : ''}`}
            onClick={() => setSubTab('crm')}
          >
            Loyalty & VIP Customers ({customers.length})
          </button>
          <button
            className={`filter-btn ${subTab === 'reviews' ? 'active' : ''}`}
            onClick={() => setSubTab('reviews')}
          >
            Guest Reviews & Feedback ({feedback.length})
          </button>
        </div>

        {subTab === 'crm' ? (
          <button className="btn btn-primary" onClick={() => setShowCustomerModal(true)}>
            <Plus size={16} /> Enroll Customer
          </button>
        ) : (
          <button className="btn btn-primary" onClick={() => setShowReviewModal(true)}>
            <Plus size={16} /> Log Guest Review
          </button>
        )}
      </div>

      {subTab === 'crm' ? (
        <div className="panel">
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Membership ID</th>
                  <th>Customer Name</th>
                  <th>Contact Information</th>
                  <th>Tier Status</th>
                  <th>Loyalty Points</th>
                  <th>Lifetime Spend</th>
                  <th>Preferences / Notes</th>
                  <th>Member Since</th>
                </tr>
              </thead>
              <tbody>
                {customers.map(c => (
                  <tr key={c.id}>
                    <td className="font-mono text-muted">{c.customer_code}</td>
                    <td className="font-bold">{c.full_name}</td>
                    <td>
                      <div className="contact-info-cell">
                        <span>
                          <Mail size={12} className="inline-icon" /> {c.email}
                        </span>
                        <span className="text-muted">
                          <Phone size={12} className="inline-icon" /> {c.phone}
                        </span>
                      </div>
                    </td>
                    <td>{getTierBadge(c.tier)}</td>
                    <td>
                      <span className="font-bold text-success">
                        <Gift size={13} className="inline-icon" /> {c.loyalty_points} pts
                      </span>
                    </td>
                    <td className="font-bold">${c.total_spent.toFixed(2)}</td>
                    <td className="text-muted">{c.notes || '-'}</td>
                    <td>{c.registered_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid-cards">
          {feedback.map(f => (
            <div key={f.id} className="card feedback-card">
              <div className="feedback-header">
                <span className="font-bold">{f.customer_name}</span>
                <span className="text-muted" style={{ fontSize: '0.8rem' }}>
                  {f.created_at}
                </span>
              </div>

              <div className="rating-row">
                <div className="rating-badge">
                  <span>Food:</span>
                  <div className="stars-wrapper">
                    {Array.from({ length: f.food_rating }).map((_, i) => (
                      <Star key={i} size={13} className="star-filled" />
                    ))}
                  </div>
                </div>
                <div className="rating-badge">
                  <span>Service:</span>
                  <div className="stars-wrapper">
                    {Array.from({ length: f.service_rating }).map((_, i) => (
                      <Star key={i} size={13} className="star-filled" />
                    ))}
                  </div>
                </div>
                <div className="rating-badge">
                  <span>Ambiance:</span>
                  <div className="stars-wrapper">
                    {Array.from({ length: f.ambiance_rating }).map((_, i) => (
                      <Star key={i} size={13} className="star-filled" />
                    ))}
                  </div>
                </div>
              </div>

              <div className="feedback-comment">
                <MessageSquare size={14} className="inline-icon text-muted" />
                <span>"{f.comments || 'No comment provided.'}"</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Customer Modal */}
      {showCustomerModal && (
        <div className="modal-overlay">
          <div className="modal-content modal-lg">
            <h3 className="modal-title">Enroll Loyalty Customer</h3>
            <form onSubmit={handleCustSubmit}>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Customer Code</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CUST-1006"
                    className="form-input"
                    value={newCust.customer_code}
                    onChange={e => setNewCust({ ...newCust, customer_code: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Jane Doe"
                    className="form-input"
                    value={newCust.full_name}
                    onChange={e => setNewCust({ ...newCust, full_name: e.target.value })}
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
                    value={newCust.email}
                    onChange={e => setNewCust({ ...newCust, email: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone (Demo)</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={newCust.phone}
                    onChange={e => setNewCust({ ...newCust, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">VIP Tier</label>
                <select
                  className="form-select"
                  value={newCust.tier}
                  onChange={e => setNewCust({ ...newCust, tier: e.target.value as any })}
                >
                  <option value="BRONZE">Bronze</option>
                  <option value="SILVER">Silver</option>
                  <option value="GOLD">Gold</option>
                  <option value="PLATINUM">Platinum</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Dining Preferences & Allergy Notes</label>
                <textarea
                  className="form-textarea"
                  rows={2}
                  placeholder="Seating preferences, favorite wine, dietary restrictions..."
                  value={newCust.notes}
                  onChange={e => setNewCust({ ...newCust, notes: e.target.value })}
                />
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCustomerModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Enroll Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="modal-title">Record Guest Feedback</h3>
            <form onSubmit={handleReviewSubmit}>
              <div className="form-group">
                <label className="form-label">Guest Name</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  value={newReview.customer_name}
                  onChange={e => setNewReview({ ...newReview, customer_name: e.target.value })}
                />
              </div>

              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">Food (1-5)</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    className="form-input"
                    value={newReview.food_rating}
                    onChange={e => setNewReview({ ...newReview, food_rating: parseInt(e.target.value) || 5 })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Service (1-5)</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    className="form-input"
                    value={newReview.service_rating}
                    onChange={e => setNewReview({ ...newReview, service_rating: parseInt(e.target.value) || 5 })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Ambiance (1-5)</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    className="form-input"
                    value={newReview.ambiance_rating}
                    onChange={e => setNewReview({ ...newReview, ambiance_rating: parseInt(e.target.value) || 5 })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Comments</label>
                <textarea
                  className="form-textarea"
                  rows={3}
                  placeholder="Guest comments on meals, staff, or atmosphere..."
                  value={newReview.comments}
                  onChange={e => setNewReview({ ...newReview, comments: e.target.value })}
                />
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowReviewModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Submit Feedback
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
