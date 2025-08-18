import React from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const BillingCycleChart = ({ billingCycleBreakdown }) => {
  const cycles = Object.keys(billingCycleBreakdown);

  if (cycles.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <p>No billing cycle data available</p>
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
    labels: cycles.map(cycle => cycle.charAt(0).toUpperCase() + cycle.slice(1)),
    datasets: [
      {
        label: 'Monthly Amount (₹)',
        data: cycles.map(cycle => billingCycleBreakdown[cycle].amount),
        backgroundColor: 'rgba(52, 152, 219, 0.8)',
        borderColor: 'rgba(52, 152, 219, 1)',
        borderWidth: 1,
      },
      {
        label: 'Number of Subscriptions',
        data: cycles.map(cycle => billingCycleBreakdown[cycle].count),
        backgroundColor: 'rgba(155, 89, 182, 0.8)',
        borderColor: 'rgba(155, 89, 182, 1)',
        borderWidth: 1,
        yAxisID: 'y1',
      },
    ],
  };

  const options = {
    responsive: true,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: 'Billing Cycle'
        }
      },
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        title: {
          display: true,
          text: 'Monthly Amount (₹)'
        }
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        title: {
          display: true,
          text: 'Number of Subscriptions'
        },
        grid: {
          drawOnChartArea: false,
        },
      },
    },
    plugins: {
      legend: {
        position: 'top',
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            if (context.datasetIndex === 0) {
              return `Monthly Amount: ${formatCurrency(context.parsed.y)}`;
            } else {
              return `Subscriptions: ${context.parsed.y}`;
            }
          }
        }
      }
    },
  };

  return (
    <div>
      <h3>Spending by Billing Cycle</h3>
      <Bar data={data} options={options} />
    </div>
  );
};

export default BillingCycleChart;
