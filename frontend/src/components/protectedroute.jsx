
import { Navigate } from "react-router-dom";

function ProtectedRoute({ children, allowedRole }) {
    const token = sessionStorage.getItem("token");
    const user = JSON.parse(sessionStorage.getItem("user") || "null");

    // Check whether the user is logged in
    if (!token || !user) {
        return <Navigate to="/login" replace />;
    }

    // Check whether the user has the required role
    if (user.role !== allowedRole) {
        return (
            <Navigate
                to={user.role === "admin" ? "/admin" : "/employee"}
                replace
            />
        );
    }

    return children;
}

export default ProtectedRoute;
