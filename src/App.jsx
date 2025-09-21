import "../style.css";
import KYCScreen from "./KYCScreen";
import { ImageKitProvider } from "@imagekit/react";
import Login from "./Login";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Route, Routes, Navigate } from "react-router-dom";
import Dashboard from "./Dahboard";
import GeneratePassCode from "./PassScreen";

// 🔹 Protected Route wrapper
function ProtectedRoute({ children }) {
  const { token } = useAuth();
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function AppRoutes() {
  const { token } = useAuth();

  return (
    <Routes>
      {/* Default redirect based on token */}
      <Route
        path="/"
        element={
          token ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />
        }
      />

      {/* Public Route */}
      <Route path="/login" element={<Login />} />

      {/* Protected Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/kycs"
        element={
          <ProtectedRoute>
            <KYCScreen />
          </ProtectedRoute>
        }
      />

      <Route path="/passes"
        element={<ProtectedRoute>
          <GeneratePassCode />
        </ProtectedRoute>} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <ImageKitProvider urlEndpoint="https://ik.imagekit.io/2hx4hg3hz/safelink/">
        <GeneratePassCode />
      </ImageKitProvider>
    </AuthProvider>
  );
}

export default App;
