import apiService from './api';

class AnalyticsService {
  async getSpendingAnalytics(userId) {
    try {
      const response = await apiService.getSubscriptions();
      const subscriptions = response.subscriptions;

      return this.calculateAnalytics(subscriptions);
    } catch (error) {
      throw error;
    }
  }

  calculateAnalytics(subscriptions) {
    // Calculate monthly spending by category
    const categorySpending = {};
    const billingCycleBreakdown = {};
    let totalMonthly = 0;
    let totalYearly = 0;

    subscriptions.forEach(sub => {
      // Convert all costs to monthly for comparison
      let monthlyAmount = sub.cost;
      if (sub.billing_cycle === 'yearly') {
        monthlyAmount = sub.cost / 12;
      } else if (sub.billing_cycle === 'custom' && sub.custom_cycle_days) {
        monthlyAmount = (sub.cost / sub.custom_cycle_days) * 30.44;
      }

      totalMonthly += monthlyAmount;

      // Category breakdown
      const categoryName = sub.category_name || 'Other';
      if (!categorySpending[categoryName]) {
        categorySpending[categoryName] = {
          amount: 0,
          color: sub.category_color || '#95a5a6',
          count: 0
        };
      }
      categorySpending[categoryName].amount += monthlyAmount;
      categorySpending[categoryName].count += 1;

      // Billing cycle breakdown
      if (!billingCycleBreakdown[sub.billing_cycle]) {
        billingCycleBreakdown[sub.billing_cycle] = {
          amount: 0,
          count: 0
        };
      }
      billingCycleBreakdown[sub.billing_cycle].amount += monthlyAmount;
      billingCycleBreakdown[sub.billing_cycle].count += 1;
    });

    totalYearly = totalMonthly * 12;

    return {
      totalMonthly,
      totalYearly,
      totalSubscriptions: subscriptions.length,
      categorySpending,
      billingCycleBreakdown,
      subscriptions
    };
  }

  // Family Plan Optimization
  calculateFamilyOptimization(subscriptions) {
    const optimizations = [];

    // Common services with family plans
    const familyServices = {
      'Netflix': { individual: 199, family: 649, maxUsers: 4 },
      'Spotify': { individual: 119, family: 179, maxUsers: 6 },
      'YouTube Premium': { individual: 129, family: 189, maxUsers: 6 },
      'Amazon Prime': { individual: 1499, family: 1499, maxUsers: 6 }, // yearly
      'Apple Music': { individual: 99, family: 149, maxUsers: 6 }
    };

    subscriptions.forEach(sub => {
      const serviceName = sub.name;
      if (familyServices[serviceName]) {
        const service = familyServices[serviceName];
        const costPerUser = service.family / service.maxUsers;
        
        if (sub.cost > costPerUser) {
          const savings = sub.cost - costPerUser;
          optimizations.push({
            serviceName,
            currentCost: sub.cost,
            familyCostPerUser: costPerUser,
            monthlySavings: savings,
            yearlySavings: savings * 12,
            familyPlanCost: service.family,
            maxUsers: service.maxUsers
          });
        }
      }
    });

    return optimizations;
  }
}

export default new AnalyticsService();
