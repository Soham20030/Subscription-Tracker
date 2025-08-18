import pool from '../config/database.js';

class Subscription {
  static async create(userId, subscriptionData) {
    try {
      const {
        name,
        description,
        cost,
        currency = 'INR',
        billing_cycle,
        custom_cycle_days,
        start_date,
        category_id
      } = subscriptionData;

      // Calculate next billing date using class name (not this)
      const nextBillingDate = Subscription.calculateNextBillingDate(start_date, billing_cycle, custom_cycle_days);

      const result = await pool.query(
        `INSERT INTO subscriptions 
         (user_id, name, description, cost, currency, billing_cycle, custom_cycle_days, 
          start_date, next_billing_date, category_id) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) 
         RETURNING *`,
        [userId, name, description, cost, currency, billing_cycle, custom_cycle_days, 
         start_date, nextBillingDate, category_id]
      );

      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async findByUserId(userId) {
    try {
      const result = await pool.query(
        `SELECT s.*, c.name as category_name, c.color as category_color 
         FROM subscriptions s 
         LEFT JOIN categories c ON s.category_id = c.id 
         WHERE s.user_id = $1 AND s.is_active = true 
         ORDER BY s.created_at DESC`,
        [userId]
      );
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  static async findById(id, userId) {
    try {
      const result = await pool.query(
        `SELECT s.*, c.name as category_name, c.color as category_color 
         FROM subscriptions s 
         LEFT JOIN categories c ON s.category_id = c.id 
         WHERE s.id = $1 AND s.user_id = $2`,
        [id, userId]
      );
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async update(id, userId, updateData) {
    try {
      const {
        name,
        description,
        cost,
        billing_cycle,
        custom_cycle_days,
        start_date,
        category_id
      } = updateData;

      // Recalculate next billing date using class name (not this)
      const nextBillingDate = Subscription.calculateNextBillingDate(start_date, billing_cycle, custom_cycle_days);

      const result = await pool.query(
        `UPDATE subscriptions 
         SET name = $1, description = $2, cost = $3, billing_cycle = $4, 
             custom_cycle_days = $5, start_date = $6, next_billing_date = $7, 
             category_id = $8, updated_at = CURRENT_TIMESTAMP
         WHERE id = $9 AND user_id = $10 
         RETURNING *`,
        [name, description, cost, billing_cycle, custom_cycle_days, 
         start_date, nextBillingDate, category_id, id, userId]
      );

      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  static async delete(id, userId) {
    try {
      const result = await pool.query(
        'UPDATE subscriptions SET is_active = false WHERE id = $1 AND user_id = $2 RETURNING *',
        [id, userId]
      );
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  static calculateNextBillingDate(startDate, billingCycle, customCycleDays) {
    const start = new Date(startDate);
    let nextBilling = new Date(start);

    switch (billingCycle) {
      case 'monthly':
        nextBilling.setMonth(nextBilling.getMonth() + 1);
        break;
      case 'yearly':
        nextBilling.setFullYear(nextBilling.getFullYear() + 1);
        break;
      case 'custom':
        if (customCycleDays) {
          nextBilling.setDate(nextBilling.getDate() + customCycleDays);
        }
        break;
      default:
        nextBilling.setMonth(nextBilling.getMonth() + 1);
    }

    return nextBilling.toISOString().split('T')[0]; // Return YYYY-MM-DD format
  }

  static async getUpcomingRenewals(userId, days = 30) {
    try {
      const result = await pool.query(
        `SELECT s.*, c.name as category_name, c.color as category_color 
         FROM subscriptions s 
         LEFT JOIN categories c ON s.category_id = c.id 
         WHERE s.user_id = $1 AND s.is_active = true 
         AND s.next_billing_date <= CURRENT_DATE + INTERVAL '${days} days'
         ORDER BY s.next_billing_date ASC`,
        [userId]
      );
      return result.rows;
    } catch (error) {
      throw error;
    }
  }
}

export default Subscription;
