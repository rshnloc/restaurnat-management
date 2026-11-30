import React, { useState } from 'react';
import {
  BookOpen,
  Plus,
  Trash2,
  DollarSign,
  Clock,
  Flame,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Tag
} from 'lucide-react';
import type { MenuItem, MenuCategory } from '../types';

interface MenuViewProps {
  menu: MenuItem[];
  categories: MenuCategory[];
  onToggleAvailability: (id: number) => Promise<void>;
  onCreateMenuItem: (item: Omit<MenuItem, 'id'>) => Promise<void>;
  onDeleteMenuItem: (id: number) => Promise<void>;
}

export const MenuView: React.FC<MenuViewProps> = ({
  menu,
  categories,
  onToggleAvailability,
  onCreateMenuItem,
  onDeleteMenuItem,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const [newItem, setNewItem] = useState<{
    name: string;
    description: string;
    category: string;
    price: number;
    cost_price: number;
    prep_time_minutes: number;
    calories: number;
    allergens: string;
    is_vegan: boolean;
    is_vegetarian: boolean;
    is_gluten_free: boolean;
  }>({
    name: '',
    description: '',
    category: 'Mains',
    price: 18.0,
    cost_price: 5.5,
    prep_time_minutes: 15,
    calories: 450,
    allergens: '',
    is_vegan: false,
    is_vegetarian: false,
    is_gluten_free: false,
  });

  const categoryNames = ['All', ...categories.map(c => c.name)];

  const filteredItems = menu.filter(item => {
    const matchesCat = activeCategory === 'All' || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.name.trim()) return;
    await onCreateMenuItem({
      ...newItem,
      is_available: true,
    });
    setShowModal(false);
    setNewItem({
      name: '',
      description: '',
      category: 'Mains',
      price: 18.0,
      cost_price: 5.5,
      prep_time_minutes: 15,
      calories: 450,
      allergens: '',
      is_vegan: false,
      is_vegetarian: false,
      is_gluten_free: false,
    });
  };

  return (
    <div className="view-container">
      {/* Top Search & Filter Bar */}
      <div className="view-actions-bar">
        <div className="tabs-filter">
          {categoryNames.map(cat => (
            <button
              key={cat}
              className={`filter-btn ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="action-tools">
          <input
            type="text"
            className="form-input search-input"
            placeholder="Search dish or ingredients..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={16} /> Add Recipe Dish
          </button>
        </div>
      </div>

      {/* Menu Table Catalog */}
      <div className="panel">
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Dish / Description</th>
                <th>Category</th>
                <th>Selling Price</th>
                <th>Food Cost</th>
                <th>Margin</th>
                <th>Prep Time</th>
                <th>Dietary / Allergens</th>
                <th>Availability</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map(item => {
                const profit = item.price - (item.cost_price || 0);
                const marginPct = item.price > 0 ? Math.round((profit / item.price) * 100) : 0;
                return (
                  <tr key={item.id} className={!item.is_available ? 'row-disabled' : ''}>
                    <td>
                      <div className="dish-name font-bold">{item.name}</div>
                      <div className="dish-desc text-muted">{item.description}</div>
                    </td>
                    <td>
                      <span className="badge badge-secondary">{item.category}</span>
                    </td>
                    <td className="font-bold text-success">${item.price.toFixed(2)}</td>
                    <td className="text-muted">${(item.cost_price || 0).toFixed(2)}</td>
                    <td>
                      <span className={`badge ${marginPct >= 65 ? 'badge-available' : 'badge-warning'}`}>
                        {marginPct}%
                      </span>
                    </td>
                    <td>
                      <span className="prep-time-text">
                        <Clock size={12} className="inline-icon" /> {item.prep_time_minutes}m
                      </span>
                    </td>
                    <td>
                      <div className="dietary-tags">
                        {item.is_vegan && <span className="tag tag-green">Vegan</span>}
                        {item.is_vegetarian && <span className="tag tag-green">Veg</span>}
                        {item.is_gluten_free && <span className="tag tag-blue">GF</span>}
                        {item.allergens ? (
                          <span className="tag tag-orange" title={`Allergens: ${item.allergens}`}>
                            {item.allergens}
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td>
                      <button
                        className={`badge-toggle ${item.is_available ? 'toggle-on' : 'toggle-off'}`}
                        onClick={() => onToggleAvailability(item.id)}
                      >
                        {item.is_available ? (
                          <>
                            <CheckCircle2 size={13} /> Available
                          </>
                        ) : (
                          <>
                            <XCircle size={13} /> Sold Out
                          </>
                        )}
                      </button>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        className="btn btn-danger btn-sm"
                        title="Delete Dish"
                        onClick={() => onDeleteMenuItem(item.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Dish Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content modal-lg">
            <h3 className="modal-title">Create Menu Item</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Dish Name</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="e.g. Lobster Ravioli"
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
                    {categories.map(c => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Description & Plating Notes</label>
                <textarea
                  className="form-textarea"
                  rows={2}
                  placeholder="Ingredients, presentation, and preparation method..."
                  value={newItem.description}
                  onChange={e => setNewItem({ ...newItem, description: e.target.value })}
                />
              </div>

              <div className="form-grid-4">
                <div className="form-group">
                  <label className="form-label">Selling Price ($)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    required
                    className="form-input"
                    value={newItem.price}
                    onChange={e => setNewItem({ ...newItem, price: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Target Food Cost ($)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    className="form-input"
                    value={newItem.cost_price}
                    onChange={e => setNewItem({ ...newItem, cost_price: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Prep Time (min)</label>
                  <input
                    type="number"
                    min="1"
                    className="form-input"
                    value={newItem.prep_time_minutes}
                    onChange={e => setNewItem({ ...newItem, prep_time_minutes: parseInt(e.target.value) || 10 })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Calories (kcal)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    value={newItem.calories}
                    onChange={e => setNewItem({ ...newItem, calories: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Allergens (comma-separated)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Dairy, Gluten, Shellfish, Tree Nuts"
                  value={newItem.allergens}
                  onChange={e => setNewItem({ ...newItem, allergens: e.target.value })}
                />
              </div>

              <div className="form-checkbox-row">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={newItem.is_vegetarian}
                    onChange={e => setNewItem({ ...newItem, is_vegetarian: e.target.checked })}
                  />
                  <span>Vegetarian</span>
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={newItem.is_vegan}
                    onChange={e => setNewItem({ ...newItem, is_vegan: e.target.checked })}
                  />
                  <span>Vegan</span>
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={newItem.is_gluten_free}
                    onChange={e => setNewItem({ ...newItem, is_gluten_free: e.target.checked })}
                  />
                  <span>Gluten-Free</span>
                </label>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Dish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
