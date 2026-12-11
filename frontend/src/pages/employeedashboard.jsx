import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function EmployeeDashboard() {
    const navigate = useNavigate();

    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [updatingTask, setUpdatingTask] = useState(null);

    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "null");
    const userRole = user?.role;

    const authConfig = useMemo(() => ({
        headers: {
            Authorization: `Bearer ${token}`
        }
    }), [token]);

    // Fetch tasks assigned to the logged-in employee
    const fetchTasks = useCallback(async () => {
        try {
            setError("");

            const response = await api.get(
                "/tasks/my-tasks",
                authConfig
            );

            setTasks(response.data.tasks || []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load your tasks."
            );
        } finally {
            setLoading(false);
        }
    }, [authConfig]);

    useEffect(() => {
        if (!token || userRole !== "employee") {
            navigate("/login", { replace: true });
            return undefined;
        }

        const initialLoad = setTimeout(() => {
            fetchTasks();
        }, 0);

        return () => clearTimeout(initialLoad);
    }, [fetchTasks, navigate, token, userRole]);

    // Update task status
    const handleStatusChange = async (taskId, status) => {
        try {
            setUpdatingTask(taskId);
            setError("");
            setMessage("");

            const response = await api.put(
                `/tasks/${taskId}/status`,
                { status },
                authConfig
            );

            // Update the changed task in React state
            setTasks(previousTasks =>
                previousTasks.map(task =>
                    task._id === taskId
                        ? { ...task, status: response.data.task.status }
                        : task
                )
            );

            setMessage("Task status updated successfully.");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update task status."
            );
        } finally {
            setUpdatingTask(null);
        }
    };

    // Logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login");
    };

    if (loading) {
        return <p className="dashboard-loading">Loading your tasks...</p>;
    }

    const pendingCount = tasks.filter(
        task => task.status === "Pending"
    ).length;

    const inProgressCount = tasks.filter(
        task => task.status === "In Progress"
    ).length;

    const completedCount = tasks.filter(
        task => task.status === "Completed"
    ).length;

    return (
        <div className="dashboard-container">

            {/* Header */}
            <header className="dashboard-header">
                <div>
                    <h1>Employee Dashboard</h1>
                    <p>Welcome, {user?.name}</p>
                </div>

                <button
                    className="logout-button"
                    onClick={handleLogout}
                >
                    Logout
                </button>
            </header>

            {error && (
                <div className="error-message">{error}</div>
            )}

            {message && (
                <div className="success-message">{message}</div>
            )}

            {/* Task summary */}
            <section className="summary-grid">

                <div className="summary-card">
                    <h3>Total Tasks</h3>
                    <h2>{tasks.length}</h2>
                </div>

                <div className="summary-card">
                    <h3>Pending</h3>
                    <h2>{pendingCount}</h2>
                </div>

                <div className="summary-card">
                    <h3>In Progress</h3>
                    <h2>{inProgressCount}</h2>
                </div>

                <div className="summary-card">
                    <h3>Completed</h3>
                    <h2>{completedCount}</h2>
                </div>

            </section>

            {/* Assigned tasks */}
            <section className="dashboard-section">

                <div className="task-section-header">
                    <div>
                        <h2>My Assigned Tasks</h2>
                        <p>View and update your work progress.</p>
                    </div>

                    <button
                        className="refresh-button"
                        onClick={fetchTasks}
                    >
                        Refresh Tasks
                    </button>
                </div>

                {tasks.length === 0 ? (
                    <div className="empty-tasks">
                        <h3>No tasks assigned yet</h3>
                        <p>
                            Your assigned tasks will appear here
                            once the administrator assigns them.
                        </p>
                    </div>
                ) : (

                    <div className="task-grid">

                        {tasks.map(task => (

                            <div className="task-card" key={task._id}>

                                <div className="task-card-header">
                                    <h3>{task.title}</h3>

                                    <span className={
                                        task.status === "Completed"
                                            ? "status-approved"
                                            : task.status === "In Progress"
                                            ? "status-progress"
                                            : "status-pending"
                                    }>
                                        {task.status}
                                    </span>
                                </div>

                                <p className="task-description">
                                    {task.description}
                                </p>

                                <p className="task-date">
                                    Assigned on: {
                                        new Date(
                                            task.createdAt
                                        ).toLocaleDateString()
                                    }
                                </p>

                                <label>Update Task Status</label>

                                <select
                                    value={task.status}
                                    onChange={e =>
                                        handleStatusChange(
                                            task._id,
                                            e.target.value
                                        )
                                    }
                                    disabled={updatingTask === task._id}
                                >
                                    <option value="Pending">Pending</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Completed">Completed</option>
                                </select>

                                {updatingTask === task._id && (
                                    <p className="task-updating">
                                        Updating...
                                    </p>
                                )}

                            </div>

                        ))}

                    </div>
                )}

            </section>

        </div>
    );
}

export default EmployeeDashboard;
