import React, { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';

// Layout
import AppLayout from './components/layout/AppLayout';

// Member 1 – Module A pages
import ResourceListPage   from './pages/resources/ResourceListPage';
import ResourceDetailPage from './pages/resources/ResourceDetailPage';
import ResourceFormPage   from './pages/resources/ResourceFormPage';
import AdminResourcesPage from './pages/resources/AdminResourcesPage';

// Stub pages for other members (they replace these)
const Dashboard   = () => <div className="p-6"><h1 className="text-2xl font-bold text-gray-900">Dashboard</h1><p className="text-gray-500 mt-1 text-sm">Coming soon – overview widget.</p></div>;
const Bookings    = () => <div className="p-6"><h1 className="text-2xl font-bold text-gray-900">My Bookings</h1><p className="text-gray-500 mt-1 text-sm">Member 2 implements booking module here.</p></div>;
const Tickets     = () => <div className="p-6"><h1 className="text-2xl font-bold text-gray-900">My Tickets</h1><p className="text-gray-500 mt-1 text-sm">Member 3 implements ticketing module here.</p></div>;
const Notifs      = () => <div className="p-6"><h1 className="text-2xl font-bold text-gray-900">Notifications</h1><p className="text-gray-500 mt-1 text-sm">Member 4 implements notifications here.</p></div>;
const Settings    = () => <div className="p-6"><h1 className="text-2xl font-bold text-gray-900">Settings</h1></div>;
const LoginPage   = () => <div className="flex items-center justify-center min-h-screen bg-gray-50"><p className="text-gray-500">Login – Member 4</p></div>;
const NotFound    = () => <div className="flex flex-col items-center justify-center min-h-screen"><p className="text-5xl mb-4">🏛️</p><h2 className="text-xl font-bold text-gray-700">Page not found</h2><a href="/resources" className="text-indigo-600 text-sm mt-2 hover:underline">Go to Resources →</a></div>;

// Guards
function PrivateRoute({ children }) {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div className="flex items-center justify-center h-screen"><div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"/></div>;
  return user ? children : <Navigate to="/login" replace />;
}
function AdminRoute({ children }) {
  const { user, isAdmin, loading } = useContext(AuthContext);
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/resources" replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<Navigate to="/resources" replace />} />
      <Route element={<PrivateRoute><AppLayout /></PrivateRoute>}>
        {/* Member 1 – Module A */}
        <Route path="/resources"             element={<ResourceListPage />} />
        <Route path="/resources/:id"         element={<ResourceDetailPage />} />
        <Route path="/admin/resources"       element={<AdminRoute><AdminResourcesPage /></AdminRoute>} />
        <Route path="/admin/resources/new"   element={<AdminRoute><ResourceFormPage /></AdminRoute>} />
        <Route path="/admin/resources/:id/edit" element={<AdminRoute><ResourceFormPage /></AdminRoute>} />
        {/* Other members */}
        <Route path="/dashboard"    element={<Dashboard />} />
        <Route path="/bookings/*"   element={<Bookings />} />
        <Route path="/tickets/*"    element={<Tickets />} />
        <Route path="/notifications" element={<Notifs />} />
        <Route path="/settings"     element={<Settings />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
