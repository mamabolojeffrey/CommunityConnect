import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, profile, loading } = useAuth();

  if (loading) return <div className="page-loading">Loading your account...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (!profile) return <div className="page"><div className="alert error">Your user profile could not be loaded. Please contact the administrator.</div></div>;
  if (adminOnly && profile.role !== "admin") return <Navigate to="/dashboard" replace />;

  return children;
}
