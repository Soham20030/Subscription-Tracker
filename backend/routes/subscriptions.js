import express from 'express';
import {
  createSubscription,
  getSubscriptions,
  getSubscriptionById,
  updateSubscription,
  deleteSubscription,
  getUpcomingRenewals
} from '../controllers/subscriptionController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// All subscription routes require authentication
router.use(authenticateToken);

// Subscription CRUD routes
router.post('/', createSubscription);
router.get('/', getSubscriptions);
router.get('/renewals', getUpcomingRenewals);
router.get('/:id', getSubscriptionById);
router.put('/:id', updateSubscription);
router.delete('/:id', deleteSubscription);

export default router;
