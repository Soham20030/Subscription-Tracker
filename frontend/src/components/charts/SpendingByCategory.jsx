import React from 'react';
import { Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const SpendingByCategory = ({ categorySpending }) => {
  const categories = Object.keys(categorySpending);
  
  if (categories.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <p>No spending data available</p>
      </div>
    );
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  const data = {
    labels: categories,
    datasets: [
      {
        data: categories.map(cat => categorySpending[cat].amount),
        backgroundColor: categories.map(cat => categorySpending[cat].color),
        borderColor: categories.map(cat => categorySpending[cat].color),
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom',
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const category = categories[context.dataIndex];
            const amount = categorySpending[category].amount;
            const count = categorySpending[category].count;
            return `${category}: ${formatCurrency(amount)} (${count} subscriptions)`;
          }
        }
      }
    },
  };

  return (
    <div>
      <h3>Monthly Spending by Category</h3>
      <div style={{ maxWidth: '400px', margin: '0 auto' }}>
        <Pie data={data} options={options} />
      </div>
      
      {/* Category breakdown table */}
      <div style={{ marginTop: '2rem' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', padding: '0.5rem', borderBottom: '1px solid #ddd' }}>Category</th>
              <th style={{ textAlign: 'right', padding: '0.5rem', borderBottom: '1px solid #ddd' }}>Amount</th>
              <th style={{ textAlign: 'right', padding: '0.5rem', borderBottom: '1px solid #ddd' }}>Subscriptions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map(category => (
              <tr key={category}>
                <td style={{ padding: '0.5rem', borderBottom: '1px solid #eee' }}>
                  <span 
                    style={{ 
                      display: 'inline-block', 
                      width: '12px', 
                      height: '12px', 
                      backgroundColor: categorySpending[category].color, 
                      marginRight: '8px' 
                    }}
                  ></span>
                  {category}
                </td>
                <td style={{ textAlign: 'right', padding: '0.5rem', borderBottom: '1px solid #eee' }}>
                  {formatCurrency(categorySpending[category].amount)}
                </td>
                <td style={{ textAlign: 'right', padding: '0.5rem', borderBottom: '1px solid #eee' }}>
                  {categorySpending[category].count}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SpendingByCategory;
