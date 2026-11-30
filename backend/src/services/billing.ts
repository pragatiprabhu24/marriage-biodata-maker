import type { BillingOverview, PaymentRecord, PlanConfig } from '@vivahcraft/shared';
import { prisma } from '../db';
import { env } from '../config/env';

/**
 * Plan is derived only from server-side payment records (status "captured", written after
 * Razorpay signature verification). Nothing the browser sends can change it.
 */
export async function getBilling(userId: string): Promise<BillingOverview> {
  const payments = await prisma.payment.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  const now = new Date();

  const activeCreator = payments.find((p) => p.status === 'captured' && p.planId === 'creator' && p.validUntil && p.validUntil > now);
  const premium = payments.some((p) => p.status === 'captured' && p.planId === 'premium');

  let plan: PlanConfig['id'] = 'free';
  if (activeCreator) plan = 'creator';
  else if (premium) plan = 'premium';

  return {
    plan,
    planValidUntil: activeCreator?.validUntil?.toISOString() ?? null,
    paymentsEnabled: env.paymentsEnabled,
    payments: payments.map<PaymentRecord>((p) => ({
      id: p.id,
      planId: p.planId as PaymentRecord['planId'],
      amountPaise: p.amountPaise,
      currency: p.currency,
      status: p.status as PaymentRecord['status'],
      createdAt: p.createdAt.toISOString(),
      validUntil: p.validUntil?.toISOString() ?? null,
    })),
  };
}

export async function getPlan(userId: string) {
  return (await getBilling(userId)).plan;
}
