import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import analyticsService from '../services/analyticsService';
import SpendingByCategory from '../components/charts/SpendingByCategory';
import BillingCycleChart from '../components/charts/BillingCycleChart';
import FamilyOptimization from '../components/FamilyOptimization';

const Analytics = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [familyOptimization, setFamilyOptimization] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const analyticsData = await analyticsService.getSpendingAnalytics(user?.id);
      const optimizations = analyticsService.calculateFamilyOptimization(analyticsData.subscriptions);
      
      setAnalytics(analyticsData);
      setFamilyOptimization(optimizations);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  if (loading) return <div className="loading">Loading analytics...</div>;

  if (error) {
    return (
      <div className="container">
        <div className="error">Error loading analytics: {error}</div>
      </div>
    );
  }

  if (!analytics || analytics.totalSubscriptions === 0) {
    return (
      <div className="container">
        <h1>📊 Analytics</h1>
        <div className="card">
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <h3>No subscription data available</h3>
            <p>Add some subscriptions to see your spending analytics!</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <h1>📊 Analytics Dashboard</h1>

      {/* Summary Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <h3>💰 Monthly Spending</h3>
          <div className="stat-value">{formatCurrency(analytics.totalMonthly)}</div>
          <p>Total monthly costs</p>
        </div>
        
        <div className="stat-card">
          <h3>📅 Yearly Projection</h3>
          <div className="stat-value">{formatCurrency(analytics.totalYearly)}</div>
          <p>Estimated yearly costs</p>
        </div>
        
        <div className="stat-card">
          <h3>📋 Active Subscriptions</h3>
          <div className="stat-value">{analytics.totalSubscriptions}</div>
          <p>Total subscriptions</p>
        </div>
        
        <div className="stat-card">
          <h3>💡 Categories</h3>
          <div className="stat-value">{Object.keys(analytics.categorySpending).length}</div>
          <p>Spending categories</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-2">
        <div className="card">
          <SpendingByCategory categorySpending={analytics.categorySpending} />
        </div>
        
        <div className="card">
          <BillingCycleChart billingCycleBreakdown={analytics.billingCycleBreakdown} />
        </div>
      </div>

      {/* Family Optimization */}
      <FamilyOptimization optimizations={familyOptimization} />

      {/* Quick Insights */}
      <div className="card">
        <h3>🔍 Quick Insights</h3>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' }}>
          <div>
            <h4>Most Expensive Category</h4>
            <p>
              {Object.keys(analytics.categorySpending).reduce((max, cat) => 
                analytics.categorySpending[cat].amount > analytics.categorySpending[max]?.amount ? cat : max, 
                Object.keys(analytics.categorySpending)[0]
              )}
            </p>
          </div>
          <div>
            <h4>Average Subscription Cost</h4>
            <p>{formatCurrency(analytics.totalMonthly / analytics.totalSubscriptions)}</p>
          </div>
          <div>
            <h4>Most Common Billing</h4>
            <p>
              {Object.keys(analytics.billingCycleBreakdown).reduce((max, cycle) => 
                analytics.billingCycleBreakdown[cycle].count > analytics.billingCycleBreakdown[max]?.count ? cycle : max,
                Object.keys(analytics.billingCycleBreakdown)[0]
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
