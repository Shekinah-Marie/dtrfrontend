import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import Users from "./pages/Users";
import DutyCalendar from "./pages/DutyCalendar";
import DTRDashboard from "./pages/DTRDashboard";
import AttendanceScan from "./pages/AttendanceScan"; // ✅ ADD THIS
import "./index.css";

function App() {
  return (
    <Routes>

      {/* Redirect root → login */}
      <Route path="/" element={<Navigate to="/login" />} />

      {/* Login page */}
      <Route path="/login" element={<Login />} />

      {/* ✅ PUBLIC KIOSK ROUTE */}
      <Route path="/scan" element={<AttendanceScan />} />

      {/* Protected Dashboard */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route path="/dashboard/dtr" element={<DTRDashboard />} />
      {/* Protected Calendar */}
      <Route
        path="/dashboard/calendar"
        element={
          <ProtectedRoute>
            <DutyCalendar />
          </ProtectedRoute>
        }
      />

      {/* Protected DTR */}
      <Route
        path="/admin/dtr"
        element={
          <ProtectedRoute>
            <DTRDashboard />
          </ProtectedRoute>
        }
      />

      {/* Protected Users */}
      <Route
        path="/dashboard/users"
        element={
          <ProtectedRoute>
            <Users />
          </ProtectedRoute>
        }
      />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/login" />} />

    </Routes>
  );
}

export default App;