import Subscription from '../models/Subscription.js';

export const createSubscription = async (req, res) => {
  try {
    const userId = req.user.id;
    const subscriptionData = req.body;

    // Basic validation
    const { name, cost, billing_cycle, start_date } = subscriptionData;
    
    if (!name || !cost || !billing_cycle || !start_date) {
      return res.status(400).json({ 
        error: 'Name, cost, billing cycle, and start date are required' 
      });
    }

    if (billing_cycle === 'custom' && !subscriptionData.custom_cycle_days) {
      return res.status(400).json({ 
        error: 'Custom cycle days required for custom billing cycle' 
      });
    }

    const subscription = await Subscription.create(userId, subscriptionData);

    res.status(201).json({
      message: 'Subscription created successfully',
      subscription
    });

  } catch (error) {
    console.error('Create subscription error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getSubscriptions = async (req, res) => {
  try {
    const userId = req.user.id;
    const subscriptions = await Subscription.findByUserId(userId);

    res.json({
      subscriptions,
      count: subscriptions.length
    });

  } catch (error) {
    console.error('Get subscriptions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getSubscriptionById = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const subscription = await Subscription.findById(id, userId);

    if (!subscription) {
      return res.status(404).json({ error: 'Subscription not found' });
    }

    res.json({ subscription });

  } catch (error) {
    console.error('Get subscription error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateSubscription = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const updateData = req.body;

    // Check if subscription exists and belongs to user
    const existingSubscription = await Subscription.findById(id, userId);
    if (!existingSubscription) {
      return res.status(404).json({ error: 'Subscription not found' });
    }

    const updatedSubscription = await Subscription.update(id, userId, updateData);

    res.json({
      message: 'Subscription updated successfully',
      subscription: updatedSubscription
    });

  } catch (error) {
    console.error('Update subscription error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteSubscription = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const deletedSubscription = await Subscription.delete(id, userId);

    if (!deletedSubscription) {
      return res.status(404).json({ error: 'Subscription not found' });
    }

    res.json({
      message: 'Subscription deleted successfully',
      subscription: deletedSubscription
    });

  } catch (error) {
    console.error('Delete subscription error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getUpcomingRenewals = async (req, res) => {
  try {
    const userId = req.user.id;
    const { days = 30 } = req.query;

    const renewals = await Subscription.getUpcomingRenewals(userId, parseInt(days));

    res.json({
      renewals,
      count: renewals.length
    });

  } catch (error) {
    console.error('Get renewals error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
