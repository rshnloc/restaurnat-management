import React from 'react';
import {
  DollarSign,
  TrendingUp,
  ShoppingBag,
  Layers,
  AlertTriangle,
  Calendar,
  Users,
  Star,
  Clock,
  Sparkles
} from 'lucide-react';
import type { DashboardOverview, SalesBreakdown } from '../types';

interface DashboardViewProps {
  overview: DashboardOverview | null;
  salesBreakdown: SalesBreakdown | null;
  onNavigateTab: (tab: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  overview,
  salesBreakdown,
  onNavigateTab,
}) => {
  return (
    <div className="view-container">
      {/* KPI Cards Row */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Gross Revenue Today</span>
            <span className="stat-val">${overview?.gross_sales?.toFixed(2) || '0.00'}</span>
            <span className="stat-subtext">
              <TrendingUp size={12} className="text-success inline-icon" />
              Tax: ${overview?.total_tax?.toFixed(2) || '0.00'} | Tips: ${overview?.total_tips?.toFixed(2) || '0.00'}
            </span>
          </div>
          <div className="stat-icon-wrapper">
            <DollarSign size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Table Occupancy</span>
            <span className="stat-val">
              {overview?.occupied_tables || 0} / {overview?.total_tables || 0}
            </span>
            <span className="stat-subtext">
              {overview?.available_tables || 0} Available | {overview?.reserved_tables || 0} Reserved
            </span>
          </div>
          <div className="stat-icon-wrapper">
            <Layers size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Active Kitchen Orders</span>
            <span className="stat-val">{overview?.active_orders || 0}</span>
            <span className="stat-subtext">
              <Clock size={12} className="inline-icon" /> {overview?.pending_kitchen_items || 0} dishes in queue
            </span>
          </div>
          <div className="stat-icon-wrapper">
            <ShoppingBag size={24} />
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Inventory Health</span>
            <span className={`stat-val ${(overview?.low_stock_count || 0) > 0 ? 'text-warning' : 'text-success'}`}>
              {overview?.low_stock_count || 0} Alerts
            </span>
            <span className="stat-subtext">
              {(overview?.low_stock_count || 0) > 0 ? 'Restock recommended' : 'All stock above min levels'}
            </span>
          </div>
          <div className="stat-icon-wrapper">
            <AlertTriangle size={24} />
          </div>
        </div>
      </div>

      {/* Secondary Metrics */}
      <div className="metrics-banner">
        <div className="metric-pill" onClick={() => onNavigateTab('reservations')}>
          <Calendar size={16} />
          <span>{overview?.confirmed_reservations || 0} Upcoming Bookings</span>
        </div>
        <div className="metric-pill" onClick={() => onNavigateTab('staff')}>
          <Users size={16} />
          <span>{overview?.active_staff || 0} Staff Active</span>
        </div>
        <div className="metric-pill" onClick={() => onNavigateTab('feedback')}>
          <Star size={16} className="text-warning" />
          <span>{overview?.average_rating || 5.0} / 5.0 Rating ({overview?.total_reviews || 0} Reviews)</span>
        </div>
      </div>

      {/* Sales Analytics Panels */}
      <div className="dashboard-grid-dual">
        {/* Category Revenue Breakdown */}
        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">Sales by Menu Category</h3>
            <span className="badge badge-primary">Live POS Data</span>
          </div>

          <div className="category-bars">
            {salesBreakdown?.by_category?.length ? (
              salesBreakdown.by_category.map((cat, idx) => {
                const maxRev = Math.max(...salesBreakdown.by_category.map(c => c.category_revenue)) || 1;
                const pct = Math.min(100, Math.round((cat.category_revenue / maxRev) * 100));
                return (
                  <div key={idx} className="progress-item">
                    <div className="progress-label">
                      <span>{cat.category}</span>
                      <span className="font-bold">
                        ${cat.category_revenue.toFixed(2)} ({cat.total_quantity} sold)
                      </span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${pct}%` }}></div>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="empty-message">No sales recorded yet today.</p>
            )}
          </div>
        </div>

        {/* Top Selling Items */}
        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">Top Selling Dishes</h3>
            <span className="badge badge-secondary">
              <Sparkles size={12} className="inline-icon" /> Popular
            </span>
          </div>

          <div className="top-sellers-list">
            {salesBreakdown?.top_selling_items?.length ? (
              salesBreakdown.top_selling_items.map((item, idx) => (
                <div key={idx} className="top-seller-row">
                  <div className="seller-rank">{idx + 1}</div>
                  <div className="seller-details">
                    <div className="seller-name">{item.name}</div>
                    <div className="seller-count">{item.total_sold} orders served</div>
                  </div>
                  <div className="seller-revenue">${item.item_revenue.toFixed(2)}</div>
                </div>
              ))
            ) : (
              <p className="empty-message">No top items to display yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
