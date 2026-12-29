import { Navigate, Route, Routes } from 'react-router-dom';
import { GuestRoute } from './components/routes/GuestRoute';
import { ProtectedRoute } from './components/routes/ProtectedRoute';
import { RootRedirect } from './components/routes/RootRedirect';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ClientDashboardPage } from './pages/client/ClientDashboardPage';
import { ClientTicketDetailPage } from './pages/client/ClientTicketDetailPage';
import { ClientTicketsPage } from './pages/client/ClientTicketsPage';
import { CreateTicketPage } from './pages/client/CreateTicketPage';
import { ForbiddenPage } from './pages/errors/ForbiddenPage';
import { NotFoundPage } from './pages/errors/NotFoundPage';
import { TechnicianDashboardPage } from './pages/technician/TechnicianDashboardPage';
import { TechnicianTicketDetailPage } from './pages/technician/TechnicianTicketDetailPage';
import { TechnicianTicketsPage } from './pages/technician/TechnicianTicketsPage';

export function App() {
  return (
    <Routes>
      {/* Root redirect without flash screen */}
      <Route path="/" element={<RootRedirect />} />

      {/* Public guest routes */}
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* CLIENT protected space */}
      <Route element={<ProtectedRoute allowedRole="CLIENT" />}>
        <Route
          path="/client"
          element={<Navigate to="/client/dashboard" replace />}
        />
        <Route path="/client/dashboard" element={<ClientDashboardPage />} />
        <Route path="/client/tickets" element={<ClientTicketsPage />} />
        <Route path="/client/tickets/create" element={<CreateTicketPage />} />
        <Route
          path="/client/tickets/:id"
          element={<ClientTicketDetailPage />}
        />
      </Route>

      {/* TECHNICIAN protected space */}
      <Route element={<ProtectedRoute allowedRole="TECHNICIAN" />}>
        <Route
          path="/technician"
          element={<Navigate to="/technician/dashboard" replace />}
        />
        <Route
          path="/technician/dashboard"
          element={<TechnicianDashboardPage />}
        />
        <Route
          path="/technician/tickets"
          element={<TechnicianTicketsPage />}
        />
        <Route
          path="/technician/tickets/:id"
          element={<TechnicianTicketDetailPage />}
        />
      </Route>

      {/* Shared error screens */}
      <Route path="/403" element={<ForbiddenPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
