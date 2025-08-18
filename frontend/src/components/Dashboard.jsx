import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import apiService from '../services/api';

const Dashboard = () => {
  const { user } = useAuth();
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadSubscriptions();
  }, []);

  const loadSubscriptions = async () => {
    try {
      setLoading(true);
      const response = await apiService.getSubscriptions();
      setSubscriptions(response.subscriptions);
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
        loadSubscriptions(); // Reload the list
      } catch (error) {
        setError(error.message);
      }
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  const calculateTotalMonthly = () => {
    return subscriptions.reduce((total, sub) => {
      let monthlyAmount = sub.cost;
      if (sub.billing_cycle === 'yearly') {
        monthlyAmount = sub.cost / 12;
      }
      return total + monthlyAmount;
    }, 0);
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="container">
      <h1>Welcome back, {user?.first_name}! 👋</h1>
      
      {error && <div className="error">{error}</div>}
      
      {/* Summary Cards */}
      <div className="grid grid-2">
        <div className="card">
          <h3>📊 Quick Stats</h3>
          <p><strong>Total Subscriptions:</strong> {subscriptions.length}</p>
          <p><strong>Monthly Spending:</strong> {formatCurrency(calculateTotalMonthly())}</p>
        </div>
        
        <div className="card">
          <h3>🎯 Quick Actions</h3>
          <button className="btn btn-primary">+ Add New Subscription</button>
        </div>
      </div>

      {/* Subscriptions List */}
      <div className="card">
        <div className="card-header">
          <h2>Your Subscriptions</h2>
          <button className="btn btn-primary">+ Add New</button>
        </div>
        
        {subscriptions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <p>No subscriptions found. Add your first subscription to get started!</p>
          </div>
        ) : (
          <div className="grid">
            {subscriptions.map((subscription) => (
              <div key={subscription.id} className="card">
                <div className="card-header">
                  <div>
                    <h3>{subscription.name}</h3>
                    <p style={{ color: subscription.category_color }}>
                      {subscription.category_name}
                    </p>
                  </div>
                  <div>
                    <button 
                      className="btn btn-secondary"
                      style={{ marginRight: '0.5rem' }}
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
                
                <p><strong>Cost:</strong> {formatCurrency(subscription.cost)}</p>
                <p><strong>Billing:</strong> {subscription.billing_cycle}</p>
                <p><strong>Next Payment:</strong> {new Date(subscription.next_billing_date).toLocaleDateString()}</p>
                {subscription.description && (
                  <p><strong>Description:</strong> {subscription.description}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
