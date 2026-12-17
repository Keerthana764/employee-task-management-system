
import { useState } from "react";
import {
    Link,
    useNavigate,
    useLocation
} from "react-router-dom";

import api from "../services/api";

function Login() {
    const navigate = useNavigate();
    const location = useLocation();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [success, setSuccess] = useState(
        location.state?.message || ""
    );

    const [loading, setLoading] = useState(false);
    const [checking, setChecking] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");
        setLoading(true);

        try {
            const response = await api.post(
                "/auth/login",
                formData
            );

            const { token, user } = response.data;

            sessionStorage.setItem("token", token);
            sessionStorage.setItem(
                "user",
                JSON.stringify(user)
            );

            if (user.role === "admin") {
                navigate("/admin", { replace: true });
            } else {
                navigate("/employee", { replace: true });
            }

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Login failed. Please check your credentials."
            );
        } finally {
            setLoading(false);
        }
    };

    const fillDemoAdmin = () => {
        setFormData({
            email: "admin@taskmanagement.com",
            password: "12345"
        });
        setError("");
        setSuccess("");
    };

    const checkApproval = async () => {
        if (!formData.email.trim()) {
            setError("Please enter your registered email address.");
            setSuccess("");
            return;
        }

        setError("");
        setSuccess("");
        setChecking(true);

        try {
            const response = await api.post(
                "/auth/approval-status",
                { email: formData.email }
            );

            setSuccess(response.data.message);

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to check approval status."
            );
        } finally {
            setChecking(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2>Employee Task Management</h2>

                <p>Login to access your dashboard.</p>

                {success && (
                    <div className="success-message">
                        {success}
                    </div>
                )}

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div>
                        <label>Email Address</label>
                        <input
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div>
                        <label>Password</label>
                        <input
                            type="password"
                            name="password"
                            placeholder="Enter your password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>
                </form>

                <button
                    type="button"
                    className="check-button"
                    onClick={checkApproval}
                    disabled={checking}
                >
                    {checking
                        ? "Checking..."
                        : "Check Approval Status"}
                </button>

                <div className="demo-credentials">
                    <p className="demo-title">Demo Admin Credentials</p>
                    <p>Email: <strong>admin@taskmanagement.com</strong></p>
                    <p>Password: <strong>12345</strong></p>
                    <button
                        type="button"
                        className="demo-fill-button"
                        onClick={fillDemoAdmin}
                    >
                        Use Demo Admin
                    </button>
                </div>

                <p className="auth-footer">
                    New employee? Not registered yet?{" "}
                    <Link to="/register">Register here</Link>, wait for admin approval, and then login.
                </p>
            </div>
        </div>
    );
}

export default Login;
