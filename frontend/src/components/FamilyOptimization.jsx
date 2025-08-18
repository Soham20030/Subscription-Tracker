import React from 'react';

const FamilyOptimization = ({ optimizations }) => {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  if (optimizations.length === 0) {
    return (
      <div className="card">
        <h3>💡 Family Plan Optimization</h3>
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <p>No family plan savings opportunities found.</p>
          <small>Add popular services like Netflix, Spotify, or YouTube Premium to see potential savings!</small>
        </div>
      </div>
    );
  }

  const totalMonthlySavings = optimizations.reduce((total, opt) => total + opt.monthlySavings, 0);
  const totalYearlySavings = optimizations.reduce((total, opt) => total + opt.yearlySavings, 0);

  return (
    <div className="card">
      <h3>💡 Family Plan Optimization</h3>
      <div className="savings-summary">
        <div style={{ marginBottom: '1rem', padding: '1rem', backgroundColor: '#e8f5e8', borderRadius: '4px' }}>
          <strong>Potential Savings:</strong>
          <div>Monthly: {formatCurrency(totalMonthlySavings)}</div>
          <div>Yearly: {formatCurrency(totalYearlySavings)}</div>
        </div>
      </div>

      <div className="optimization-list">
        {optimizations.map((opt, index) => (
          <div key={index} className="optimization-item" style={{ 
            marginBottom: '1rem', 
            padding: '1rem', 
            border: '1px solid #ddd', 
            borderRadius: '4px' 
          }}>
            <h4>{opt.serviceName}</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', marginTop: '0.5rem' }}>
              <div>
                <strong>Current Cost:</strong> {formatCurrency(opt.currentCost)}
              </div>
              <div>
                <strong>Family Plan Cost per User:</strong> {formatCurrency(opt.familyCostPerUser)}
              </div>
              <div style={{ color: '#27ae60' }}>
                <strong>Monthly Savings:</strong> {formatCurrency(opt.monthlySavings)}
              </div>
              <div style={{ color: '#27ae60' }}>
                <strong>Yearly Savings:</strong> {formatCurrency(opt.yearlySavings)}
              </div>
            </div>
            <div style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: '#666' }}>
              Family plan: {formatCurrency(opt.familyPlanCost)} for up to {opt.maxUsers} users
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FamilyOptimization;
