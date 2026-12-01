import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { MarketingLayout } from '@/layouts/MarketingLayout';
import { GuestRoute, ProtectedRoute, SessionLoading } from '@/features/auth/RouteGuards';
import HomePage from '@/pages/HomePage';
import { BILLING_ENABLED } from '@/config/features';

const TemplatesPage = lazy(() => import('@/pages/TemplatesPage'));
const LanguagesPage = lazy(() => import('@/pages/LanguagesPage'));
const PricingPage = lazy(() => import('@/pages/PricingPage'));
const FaqPage = lazy(() => import('@/pages/FaqPage'));
const LegalPage = lazy(() => import('@/pages/LegalPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('@/pages/auth/ResetPasswordPage'));

const DashboardPage = lazy(() => import('@/pages/account/DashboardPage'));
const BiodataListPage = lazy(() => import('@/pages/account/BiodataListPage'));
const NewBiodataPage = lazy(() => import('@/pages/account/NewBiodataPage'));
const BiodataDetailPage = lazy(() => import('@/pages/account/BiodataDetailPage'));
const AccountSettingsPage = lazy(() => import('@/pages/account/AccountSettingsPage'));
const BillingPage = lazy(() => import('@/pages/account/BillingPage'));

export default function App() {
  return (
    <Suspense fallback={<SessionLoading />}>
      <Routes>
        <Route element={<MarketingLayout />}>
          <Route index element={<HomePage />} />
          <Route path="templates" element={<TemplatesPage />} />
          <Route path="languages" element={<LanguagesPage />} />
          <Route path="pricing" element={BILLING_ENABLED ? <PricingPage /> : <Navigate to="/" replace />} />
          <Route path="faq" element={<FaqPage />} />
          <Route path="privacy" element={<LegalPage kind="privacy" />} />
          <Route path="terms" element={<LegalPage kind="terms" />} />

          {/* Signed-in users are sent on to the dashboard (or where they were heading). */}
          <Route element={<GuestRoute />}>
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
          </Route>
          {/* Reachable either way: a signed-in user may also have forgotten their password. */}
          <Route path="forgot-password" element={<ForgotPasswordPage />} />
          <Route path="reset-password" element={<ResetPasswordPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="biodata" element={<BiodataListPage />} />
            <Route path="biodata/new" element={<NewBiodataPage />} />
            <Route path="biodata/:id" element={<BiodataDetailPage />} />
            <Route path="account" element={<Navigate to="/dashboard" replace />} />
            <Route path="account/settings" element={<AccountSettingsPage />} />
            <Route path="account/billing" element={BILLING_ENABLED ? <BillingPage /> : <Navigate to="/dashboard" replace />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
