import React, { useState, useEffect } from 'react';
import apiService from '../services/api';

const SubscriptionForm = ({ isOpen, onClose, subscription = null, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    cost: '',
    billing_cycle: 'monthly',
    custom_cycle_days: '',
    start_date: '',
    category_id: ''
  });
  
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen) {
      loadCategories();
      
      // If editing, populate form with existing data
      if (subscription) {
        setFormData({
          name: subscription.name || '',
          description: subscription.description || '',
          cost: subscription.cost || '',
          billing_cycle: subscription.billing_cycle || 'monthly',
          custom_cycle_days: subscription.custom_cycle_days || '',
          start_date: subscription.start_date || '',
          category_id: subscription.category_id || ''
        });
      } else {
        // Reset form for new subscription
        setFormData({
          name: '',
          description: '',
          cost: '',
          billing_cycle: 'monthly',
          custom_cycle_days: '',
          start_date: new Date().toISOString().split('T')[0], // Today's date
          category_id: ''
        });
      }
    }
  }, [isOpen, subscription]);

  const loadCategories = async () => {
    try {
      const response = await apiService.getCategories();
      setCategories(response);
    } catch (error) {
      setError('Failed to load categories');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      // Basic validation
      if (!formData.name || !formData.cost || !formData.start_date) {
        throw new Error('Please fill in all required fields');
      }

      if (formData.billing_cycle === 'custom' && !formData.custom_cycle_days) {
        throw new Error('Please specify custom cycle days');
      }

      const submitData = {
        ...formData,
        cost: parseFloat(formData.cost),
        custom_cycle_days: formData.custom_cycle_days ? parseInt(formData.custom_cycle_days) : null,
        category_id: formData.category_id ? parseInt(formData.category_id) : null
      };

      if (subscription) {
        // Edit existing subscription
        await apiService.updateSubscription(subscription.id, submitData);
      } else {
        // Create new subscription
        await apiService.createSubscription(submitData);
      }

      onSuccess();
      onClose();
    } catch (error) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{subscription ? 'Edit Subscription' : 'Add New Subscription'}</h2>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        {error && <div className="error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., Netflix, Spotify"
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Optional description"
              rows="3"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Cost (₹) *</label>
              <input
                type="number"
                name="cost"
                value={formData.cost}
                onChange={handleChange}
                placeholder="199"
                min="0"
                step="0.01"
                required
              />
            </div>

            <div className="form-group">
              <label>Category</label>
              <select
                name="category_id"
                value={formData.category_id}
                onChange={handleChange}
              >
                <option value="">Select Category</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Billing Cycle *</label>
              <select
                name="billing_cycle"
                value={formData.billing_cycle}
                onChange={handleChange}
                required
              >
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
                <option value="custom">Custom</option>
              </select>
            </div>

            {formData.billing_cycle === 'custom' && (
              <div className="form-group">
                <label>Custom Days *</label>
                <input
                  type="number"
                  name="custom_cycle_days"
                  value={formData.custom_cycle_days}
                  onChange={handleChange}
                  placeholder="30"
                  min="1"
                  required
                />
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Start Date *</label>
            <input
              type="date"
              name="start_date"
              value={formData.start_date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isLoading}>
              {isLoading ? 'Saving...' : (subscription ? 'Update' : 'Add')} Subscription
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SubscriptionForm;
