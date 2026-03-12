import { createBrowserRouter } from 'react-router';
import LandingPage from './pages/LandingPage';
import OnboardingLayout from './pages/onboarding/OnboardingLayout';
import IndustryStep from './pages/onboarding/IndustryStep';
import SkillsStep from './pages/onboarding/SkillsStep';
import ExperienceStep from './pages/onboarding/ExperienceStep';
import AvailabilityStep from './pages/onboarding/AvailabilityStep';
import ProfileStep from './pages/onboarding/ProfileStep';
import CompleteStep from './pages/onboarding/CompleteStep';
import DashboardLayout from './pages/dashboard/DashboardLayout';
import HomePage from './pages/dashboard/HomePage';
import MatchesPage from './pages/dashboard/MatchesPage';
import MessagesPage from './pages/dashboard/MessagesPage';
import TeamPage from './pages/dashboard/TeamPage';
import SettingsPage from './pages/dashboard/SettingsPage';
import IncubatorsPage from './pages/dashboard/IncubatorsPage';
import IncubatorDetailsPage from './pages/dashboard/IncubatorDetailsPage';
import ProfileDetailsPage from './pages/dashboard/ProfileDetailsPage';
import LaunchStudioPage from './pages/dashboard/LaunchStudioPage';
import AdminLayout from './pages/dashboard/AdminLayout';
import AdminDashboardPageNew from './pages/dashboard/AdminDashboardPageNew';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import IncubatorLoginPage from './pages/incubator/IncubatorLoginPage';
import IncubatorRegisterPage from './pages/incubator/IncubatorRegisterPage';
import IncubatorPortalPage from './pages/incubator/IncubatorPortalPage';
import { RequireAuth } from './components/auth/RequireAuth';
import { RequireGuest } from './components/auth/RequireGuest';
import { RequireIncubatorAuth } from './components/auth/RequireIncubatorAuth';

function ProtectedOnboardingLayout() {
  return (
    <RequireAuth>
      <OnboardingLayout />
    </RequireAuth>
  );
}

function ProtectedDashboardLayout() {
  return (
    <RequireAuth>
      <DashboardLayout />
    </RequireAuth>
  );
}

function GuestLoginPage() {
  return (
    <RequireGuest>
      <LoginPage />
    </RequireGuest>
  );
}

function GuestRegisterPage() {
  return (
    <RequireGuest>
      <RegisterPage />
    </RequireGuest>
  );
}

function ProtectedIncubatorPortalPage() {
  return (
    <RequireIncubatorAuth>
      <IncubatorPortalPage />
    </RequireIncubatorAuth>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    Component: LandingPage,
  },
  {
    path: '/auth/login',
    Component: GuestLoginPage,
  },
  {
    path: '/auth/register',
    Component: GuestRegisterPage,
  },
  {
    path: '/incubator/login',
    Component: IncubatorLoginPage,
  },
  {
    path: '/incubator/register',
    Component: IncubatorRegisterPage,
  },
  {
    path: '/incubator/portal',
    Component: ProtectedIncubatorPortalPage,
  },
  {
    path: '/onboarding',
    Component: ProtectedOnboardingLayout,
    children: [
      { path: 'industry', Component: IndustryStep },
      { path: 'skills', Component: SkillsStep },
      { path: 'experience', Component: ExperienceStep },
      { path: 'availability', Component: AvailabilityStep },
      { path: 'profile', Component: ProfileStep },
      { path: 'complete', Component: CompleteStep },
    ],
  },
  {
    path: '/admin',
    Component: AdminLayout,
    children: [
      { index: true, Component: AdminDashboardPageNew },
    ],
  },
  {
    path: '/dashboard',
    Component: ProtectedDashboardLayout,
    children: [
      { index: true, Component: HomePage },
      { path: 'matches', Component: MatchesPage },
      { path: 'profile/:id', Component: ProfileDetailsPage },
      { path: 'messages', Component: MessagesPage },
      { path: 'team', Component: TeamPage },
      { path: 'launches', Component: LaunchStudioPage },
      { path: 'launches/:id', Component: LaunchStudioPage },
      { path: 'incubators', Component: IncubatorsPage },
      { path: 'incubators/:id', Component: IncubatorDetailsPage },
      { path: 'settings', Component: SettingsPage },
    ],
  },
]);
