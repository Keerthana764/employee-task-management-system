import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function EmployeeDashboard() {
    const navigate = useNavigate();

    const token = sessionStorage.getItem("token");
    const user = JSON.parse(sessionStorage.getItem("user") || "null");

    const authConfig = useMemo(() => ({
        headers: {
            Authorization: `Bearer ${token}`
        }
    }), [token]);

    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // Update task status
    const handleStatusChange = async (taskId, status) => {
        setError("");
        setMessage("");

        try {
            await api.put(
                `/tasks/${taskId}/status`,
                { status },
                authConfig
            );

            // Update task status on the page
            setTasks((prevTasks) =>
                prevTasks.map((task) =>
                    task._id === taskId
                        ? { ...task, status }
                        : task
                )
            );

            setMessage("Task status updated successfully!");

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to update task status."
            );
        }
    };

    // Logout
    const handleLogout = () => {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");

        navigate("/login", { replace: true });
    };

    // Check employee login and fetch tasks
    useEffect(() => {
        if (!token || user?.role !== "employee") {
            navigate("/login", { replace: true });
            return;
        }

        let isActive = true;

        const loadTasks = async () => {
            try {
                const response = await api.get(
                    "/tasks/my-tasks",
                    authConfig
                );

                if (isActive) {
                    setTasks(response.data.tasks || []);
                }
            } catch (error) {
                if (isActive) {
                    setError(
                        error.response?.data?.message ||
                        "Unable to fetch tasks."
                    );
                }
            } finally {
                if (isActive) {
                    setLoading(false);
                }
            }
        };

        void loadTasks();

        const intervalId = setInterval(() => {
            void loadTasks();
        }, 5000);

        const handleFocus = () => {
            void loadTasks();
        };

        window.addEventListener("focus", handleFocus);

        return () => {
            isActive = false;
            clearInterval(intervalId);
            window.removeEventListener("focus", handleFocus);
        };
    }, [authConfig, navigate, token, user?.role]);

    return (
        <div className="dashboard-container employee-dashboard">

            <header className="dashboard-header">
                <div>
                    <h1>Employee Dashboard</h1>
                    <p>Welcome, {user?.name || "Employee"}</p>
                </div>

                <button className="logout-button" onClick={handleLogout}>
                    Logout
                </button>
            </header>

            {message && (
                <div className="success-message">
                    {message}
                </div>
            )}

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            <section className="dashboard-section">
                <h2>My Assigned Tasks</h2>

                {loading ? (
                    <p>Loading tasks...</p>
                ) : tasks.length === 0 ? (
                    <p>No tasks assigned yet.</p>
                ) : (
                    <div className="table-wrapper employee-task-table">
                        <table>
                            <thead>
                                <tr>
                                    <th>Task Title</th>
                                    <th>Description</th>
                                    <th>Status</th>
                                    <th>Update Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {tasks.map((task) => (
                                    <tr key={task._id}>
                                        <td>
                                            <strong>{task.title}</strong>
                                        </td>
                                        <td className="task-description-cell">
                                            {task.description}
                                        </td>
                                        <td>
                                            <span className={`status-badge status-${task.status.toLowerCase().replace(/\s+/g, "-")}`}>
                                                {task.status}
                                            </span>
                                        </td>
                                        <td>
                                            <select
                                                className="task-status-select"
                                                value={task.status}
                                                onChange={(e) =>
                                                    handleStatusChange(
                                                        task._id,
                                                        e.target.value
                                                    )
                                                }
                                            >
                                                <option value="Pending">Pending</option>
                                                <option value="In Progress">In Progress</option>
                                                <option value="Completed">Completed</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

        </div>
    );
}

export default EmployeeDashboard;
