import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import { currentUser, requireAuth } from '../middleware/requireAuth';
import { getBilling } from '../services/billing';

export const billingRouter = Router();
billingRouter.use(requireAuth);

billingRouter.get('/', asyncHandler(async (req, res) => {
  res.json({ data: await getBilling(currentUser(req).id) });
}));

// TODO(payments): POST /api/payments/create-order, /verify and /webhook (Razorpay) will write
// Payment rows with status "captured" only after server-side signature verification.
