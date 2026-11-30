import type { BillingOverview } from '@vivahcraft/shared';
import { api } from './http';

/**
 * Billing data comes only from the API, which derives the plan from verified payment records.
 * TODO(payments): add createOrder / verifyPayment here when the Razorpay endpoints exist.
 */
export const billingKey = ['billing'] as const;

export const billingService = {
  overview: () => api<BillingOverview>('GET', '/billing'),
};
