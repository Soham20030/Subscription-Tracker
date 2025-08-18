import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import apiService from '../services/api';
import SubscriptionForm from '../components/SubscriptionForm';

const Dashboard = () => {
  const { user } = useAuth();
  const [subscriptions, setSubscriptions] = useState([]);
  const [upcomingRenewals, setUpcomingRenewals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [subscriptionsRes, renewalsRes] = await Promise.all([
        apiService.getSubscriptions(),
        apiService.getUpcomingRenewals(30)
      ]);
      
      setSubscriptions(subscriptionsRes.subscriptions);
      setUpcomingRenewals(renewalsRes.renewals);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSubscription = async (id) => {
    if (window.confirm('Are you sure you want to delete this subscription?')) {
      try {
        await apiService.deleteSubscription(id);
        loadData(); // Reload the data
      } catch (error) {
        setError(error.message);
      }
    }
  };

  const handleEditSubscription = (subscription) => {
    setEditingSubscription(subscription);
    setShowForm(true);
  };

  const handleFormSuccess = () => {
    loadData(); // Reload data after successful form submission
    setEditingSubscription(null);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

const calculateStats = () => {
  let totalMonthly = 0;
  
  subscriptions.forEach(sub => {
    // Parse cost as float and validate
    const cost = parseFloat(sub.cost);
    if (isNaN(cost)) {
      console.warn('Invalid cost found:', sub.cost, 'for subscription:', sub.name);
      return; // Skip this subscription
    }

    let monthlyAmount = cost;
    const billingCycle = (sub.billing_cycle || '').toLowerCase();
    const customCycleDays = sub.custom_cycle_days;

    if (billingCycle === 'yearly') {
      monthlyAmount = cost / 12;
    } else if (billingCycle === 'custom') {
      const days = parseInt(customCycleDays);
      if (!isNaN(days) && days > 0) {
        monthlyAmount = (cost / days) * 30.44; // Average days per month
      } else {
        console.warn('Invalid custom cycle days:', customCycleDays, 'for subscription:', sub.name);
        // Fallback to treating as monthly
        monthlyAmount = cost;
      }
    }

    totalMonthly += monthlyAmount;
  });

  const totalYearly = totalMonthly * 12;
  return { totalMonthly, totalYearly };
};


  const { totalMonthly, totalYearly } = calculateStats();

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="container">
      <h1>Welcome back, {user?.first_name}! 👋</h1>
      
      {error && <div className="error">{error}</div>}
      
      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <h3>📊 Total Subscriptions</h3>
          <div className="stat-value">{subscriptions.length}</div>
          <p>Active subscriptions</p>
        </div>
        
        <div className="stat-card">
          <h3>💰 Monthly Spending</h3>
          <div className="stat-value">{formatCurrency(totalMonthly)}</div>
          <p>Estimated monthly cost</p>
        </div>
        
        <div className="stat-card">
          <h3>📅 Yearly Spending</h3>
          <div className="stat-value">{formatCurrency(totalYearly)}</div>
          <p>Estimated yearly cost</p>
        </div>
        
        <div className="stat-card">
          <h3>⏰ Upcoming Renewals</h3>
          <div className="stat-value">{upcomingRenewals.length}</div>
          <p>Next 30 days</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <div className="card-header">
          <h2>🎯 Quick Actions</h2>
          <button 
            className="btn btn-primary"
            onClick={() => setShowForm(true)}
          >
            + Add New Subscription
          </button>
        </div>
        <p>Manage your subscriptions, track spending, and never miss a renewal!</p>
      </div>

      {/* Upcoming Renewals */}
      {upcomingRenewals.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h2>⏰ Upcoming Renewals (Next 30 Days)</h2>
          </div>
          <div className="grid">
            {upcomingRenewals.slice(0, 5).map((subscription) => (
              <div key={subscription.id} className="subscription-card">
                <div className="subscription-header">
                  <div className="subscription-info">
                    <h3>{subscription.name}</h3>
                    {subscription.category_name && (
                      <span 
                        className="subscription-category"
                        style={{ backgroundColor: subscription.category_color }}
                      >
                        {subscription.category_name}
                      </span>
                    )}
                  </div>
                  <div className="cost-highlight">
                    {formatCurrency(subscription.cost)}
                  </div>
                </div>
                <div className="subscription-details">
                  <div className="detail-item">
                    <span className="detail-label">Next Payment</span>
                    <span className="detail-value">
                      {new Date(subscription.next_billing_date).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Billing Cycle</span>
                    <span className="detail-value">{subscription.billing_cycle}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Subscriptions */}
      <div className="card">
        <div className="card-header">
          <h2>📋 Your Subscriptions ({subscriptions.length})</h2>
          <button 
            className="btn btn-primary"
            onClick={() => setShowForm(true)}
          >
            + Add New
          </button>
        </div>
        
        {subscriptions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <h3>No subscriptions yet</h3>
            <p>Add your first subscription to start tracking your recurring expenses!</p>
            <button 
              className="btn btn-primary"
              onClick={() => setShowForm(true)}
            >
              Add Your First Subscription
            </button>
          </div>
        ) : (
          <div className="grid">
            {subscriptions.map((subscription) => (
              <div key={subscription.id} className="subscription-card">
                <div className="subscription-header">
                  <div className="subscription-info">
                    <h3>{subscription.name}</h3>
                    {subscription.category_name && (
                      <span 
                        className="subscription-category"
                        style={{ backgroundColor: subscription.category_color }}
                      >
                        {subscription.category_name}
                      </span>
                    )}
                  </div>
                  <div className="subscription-actions">
                    <button 
                      className="btn btn-secondary"
                      onClick={() => handleEditSubscription(subscription)}
                    >
                      Edit
                    </button>
                    <button 
                      className="btn btn-danger"
                      onClick={() => handleDeleteSubscription(subscription.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
                
                <div className="subscription-details">
                  <div className="detail-item">
                    <span className="detail-label">Cost</span>
                    <span className="detail-value cost-highlight">
                      {formatCurrency(subscription.cost)}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Billing Cycle</span>
                    <span className="detail-value">{subscription.billing_cycle}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Next Payment</span>
                    <span className="detail-value">
                      {new Date(subscription.next_billing_date).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Start Date</span>
                    <span className="detail-value">
                      {new Date(subscription.start_date).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                
                {subscription.description && (
                  <div style={{ marginTop: '1rem', padding: '0.75rem', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
                    <span className="detail-label">Description</span>
                    <p style={{ margin: '0.25rem 0 0 0' }}>{subscription.description}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Subscription Form Modal */}
      <SubscriptionForm
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setEditingSubscription(null);
        }}
        subscription={editingSubscription}
        onSuccess={handleFormSuccess}
      />
    </div>
  );
};

export default Dashboard;
