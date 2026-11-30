import type { LanguageCode } from './languages';
import type { PlanConfig } from './plans';
import type { BiodataContent } from './biodata';

/** Response shapes shared by the API and the web client. */

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  hasPassword: boolean;
  hasGoogle: boolean;
  /** Changes whenever the photo changes; use as a cache-busting query param. Null when no photo. */
  avatarVersion: string | null;
  preferredUiLanguage: LanguageCode | null;
  preferredBiodataLanguage: LanguageCode | null;
  plan: PlanConfig['id'];
}

export interface BiodataSummary {
  id: string;
  title: string;
  language: LanguageCode;
  templateId: string;
  downloads: number;
  createdAt: string;
  updatedAt: string;
  content: BiodataContent;
  /** Changes whenever the biodata photo changes; use as a cache-busting query param. Null when no photo. */
  photoVersion: string | null;
}

export interface DashboardStats {
  savedBiodata: number;
  totalDownloads: number;
  plan: PlanConfig['id'];
}

export interface PaymentRecord {
  id: string;
  planId: PlanConfig['id'];
  amountPaise: number;
  currency: string;
  status: 'created' | 'captured' | 'failed' | 'refunded';
  createdAt: string;
  validUntil: string | null;
}

export interface BillingOverview {
  plan: PlanConfig['id'];
  /** Set when the plan comes from a time-limited subscription. */
  planValidUntil: string | null;
  paymentsEnabled: boolean;
  payments: PaymentRecord[];
}

export interface AuthProviders {
  google: boolean;
}
