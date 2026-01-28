import { createBrowserRouter, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { PrivateRoute } from '@/components/common/PrivateRoute';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

// Lazy load pages
const Home = lazy(() => import('@/pages/Home'));
const Login = lazy(() => import('@/pages/Login'));
const Register = lazy(() => import('@/pages/Register'));
const ForgotPassword = lazy(() => import('@/pages/ForgotPassword'));
const ResetPassword = lazy(() => import('@/pages/ResetPassword'));
const EntryList = lazy(() => import('@/pages/EntryList'));
const EntryDetail = lazy(() => import('@/pages/EntryDetail'));
const EntryCreate = lazy(() => import('@/pages/EntryCreate'));
const EntryEdit = lazy(() => import('@/pages/EntryEdit'));
const MapPage = lazy(() => import('@/pages/MapPage'));
const CalendarPage = lazy(() => import('@/pages/CalendarPage'));
const SearchResult = lazy(() => import('@/pages/SearchResult'));
const SubscriptionCenter = lazy(() => import('@/pages/SubscriptionCenter'));
const About = lazy(() => import('@/pages/About'));
const Contact = lazy(() => import('@/pages/Contact'));
const Terms = lazy(() => import('@/pages/Terms'));
const Privacy = lazy(() => import('@/pages/Privacy'));
const UserCenter = lazy(() => import('@/pages/user/UserCenter'));
const Profile = lazy(() => import('@/pages/user/Profile'));
const MyEntries = lazy(() => import('@/pages/user/MyEntries'));
const MyFavorites = lazy(() => import('@/pages/user/MyFavorites'));
const Notifications = lazy(() => import('@/pages/user/Notifications'));
const AdminLayout = lazy(() => import('@/pages/admin/AdminLayout'));
const AdminDashboard = lazy(() => import('@/pages/admin/Dashboard'));
const AdminReviews = lazy(() => import('@/pages/admin/Reviews'));
const AdminReports = lazy(() => import('@/pages/admin/Reports'));
const AdminUsers = lazy(() => import('@/pages/admin/Users'));
const NotFound = lazy(() => import('@/pages/NotFound'));

const PageLoading = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
  </div>
);

const withSuspense = (Component: React.ComponentType) => (
  <ErrorBoundary>
    <Suspense fallback={<PageLoading />}>
      <Component />
    </Suspense>
  </ErrorBoundary>
);

export const router = createBrowserRouter([
  { path: '/', element: withSuspense(Home) },
  { path: '/login', element: withSuspense(Login) },
  { path: '/register', element: withSuspense(Register) },
  { path: '/forgot-password', element: withSuspense(ForgotPassword) },
  { path: '/reset-password', element: withSuspense(ResetPassword) },
  { path: '/entries', element: withSuspense(EntryList) },
  { path: '/entry/:id', element: withSuspense(EntryDetail) },
  { 
    path: '/contribute', 
    element: <PrivateRoute>{withSuspense(EntryCreate)}</PrivateRoute> 
  },
  { 
    path: '/entry/:id/edit', 
    element: <PrivateRoute>{withSuspense(EntryEdit)}</PrivateRoute> 
  },
  { path: '/map', element: withSuspense(MapPage) },
  { path: '/calendar', element: withSuspense(CalendarPage) },
  { path: '/search', element: withSuspense(SearchResult) },
  { path: '/subscribe', element: withSuspense(SubscriptionCenter) },
  { path: '/about', element: withSuspense(About) },
  { path: '/contact', element: withSuspense(Contact) },
  { path: '/terms', element: withSuspense(Terms) },
  { path: '/privacy', element: withSuspense(Privacy) },
  {
    path: '/user',
    element: <PrivateRoute>{withSuspense(UserCenter)}</PrivateRoute>,
    children: [
      { index: true, element: <Navigate to="/user/profile" replace /> },
      { path: 'profile', element: withSuspense(Profile) },
      { path: 'entries', element: withSuspense(MyEntries) },
      { path: 'favorites', element: withSuspense(MyFavorites) },
      { path: 'notifications', element: withSuspense(Notifications) },
    ],
  },
  {
    path: '/admin',
    element: <PrivateRoute requiredRole="admin">{withSuspense(AdminLayout)}</PrivateRoute>,
    children: [
      { index: true, element: withSuspense(AdminDashboard) },
      { path: 'reviews', element: withSuspense(AdminReviews) },
      { path: 'reports', element: withSuspense(AdminReports) },
      { path: 'users', element: withSuspense(AdminUsers) },
    ],
  },
  { path: '/404', element: withSuspense(NotFound) },
  { path: '*', element: <Navigate to="/404" replace /> },
]);
