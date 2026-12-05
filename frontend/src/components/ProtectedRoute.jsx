import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute() {
    const { user, loading } = useAuth();

    // Wait until authentication check finishes
    if (loading) {
        return (
            <div className="auth-loading">
                <div className="loading-spinner"></div>
                <p>Checking authentication...</p>
            </div>
        );
    }

    // Redirect unauthenticated users
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Allow authenticated users
    return <Outlet />;
}

export default ProtectedRoute;