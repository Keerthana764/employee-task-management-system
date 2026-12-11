import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function AdminDashboard() {
    const navigate = useNavigate();

    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "null");
    const userRole = user?.role;

    const authConfig = useMemo(() => ({
        headers: {
            Authorization: `Bearer ${token}`
        }
    }), [token]);

    const [employees, setEmployees] = useState([]);
    const [pendingEmployees, setPendingEmployees] = useState([]);
    const [tasks, setTasks] = useState([]);

    const [taskData, setTaskData] = useState({
        title: "",
        description: "",
        assignedTo: ""
    });

    const [loading, setLoading] = useState(true);
    const [taskLoading, setTaskLoading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // Fetch all registered employees and pending employees
    const fetchEmployees = useCallback(async () => {
        try {
            const [employeesResponse, pendingResponse] =
                await Promise.all([
                    api.get("/admin/employees", authConfig),
                    api.get("/admin/pending", authConfig)
                ]);

            setEmployees(employeesResponse.data.employees || []);
            setPendingEmployees(
                pendingResponse.data.employees || []
            );

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to fetch employee details."
            );
        }
    }, [authConfig]);

    // Fetch all tasks with their latest status
    const fetchAllTasks = useCallback(async () => {
        try {
            const response = await api.get(
                "/tasks/all",
                authConfig
            );

            setTasks(response.data.tasks || []);

        } catch (error) {
            console.error(
                "Task status refresh failed:",
                error.response?.data || error.message
            );
        }
    }, [authConfig]);

    // Initial loading and automatic task status refresh
    useEffect(() => {
        if (!token || userRole !== "admin") {
            navigate("/login", { replace: true });
            return undefined;
        }

        const initialLoad = setTimeout(async () => {
            await Promise.all([
                fetchEmployees(),
                fetchAllTasks()
            ]);

            setLoading(false);
        }, 0);

        // Automatically fetch updated task statuses every 5 seconds
        const intervalId = setInterval(() => {
            fetchAllTasks();
        }, 5000);

        // Stop polling when the admin leaves the dashboard
        return () => {
            clearTimeout(initialLoad);
            clearInterval(intervalId);
        };

    }, [fetchAllTasks, fetchEmployees, navigate, token, userRole]);

    // Approve employee
    const handleApprove = async (employeeId) => {
        setError("");
        setMessage("");

        try {
            await api.put(
                `/admin/approve/${employeeId}`,
                {},
                authConfig
            );

            setMessage("Employee approved successfully!");

            await fetchEmployees();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to approve employee."
            );
        }
    };

    // Handle task form input
    const handleTaskChange = (e) => {
        const { name, value } = e.target;

        setTaskData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Assign task to employee
    const handleAssignTask = async (e) => {
        e.preventDefault();

        setError("");
        setMessage("");

        if (!taskData.assignedTo) {
            setError("Please select an employee.");
            return;
        }

        setTaskLoading(true);

        try {
            await api.post(
                "/tasks",
                taskData,
                authConfig
            );

            setMessage("Task assigned successfully!");

            setTaskData({
                title: "",
                description: "",
                assignedTo: ""
            });

            // Immediately fetch the newly assigned task
            await fetchAllTasks();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to assign task."
            );
        } finally {
            setTaskLoading(false);
        }
    };

    // Delete task
    const handleDeleteTask = async (taskId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmed) return;

        setError("");
        setMessage("");

        try {
            await api.delete(`/tasks/${taskId}`, authConfig);

            setMessage("Task deleted successfully!");

            // Refresh task list immediately
            await fetchAllTasks();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to delete task."
            );
        }
    };


    // Logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login", { replace: true });
    };

    // Task summary counts
    const pendingCount = tasks.filter(
        (task) => task.status === "Pending"
    ).length;

    const inProgressCount = tasks.filter(
        (task) => task.status === "In Progress"
    ).length;

    const completedCount = tasks.filter(
        (task) => task.status === "Completed"
    ).length;

    if (loading) {
        return (
            <div className="dashboard-loading">
                Loading Admin Dashboard...
            </div>
        );
    }

    return (
        <div className="dashboard-container">

            {/* Dashboard Header */}
            <header className="dashboard-header">
                <div>
                    <h1>Admin Dashboard</h1>
                    <p>
                        Welcome, {user?.name || "Admin"}
                    </p>
                </div>

                <button
                    className="logout-button"
                    onClick={handleLogout}
                >
                    Logout
                </button>
            </header>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            {message && (
                <div className="success-message">
                    {message}
                </div>
            )}

            {/* Summary Cards */}
            <section className="summary-grid">

                <div className="summary-card">
                    <h3>Total Employees</h3>
                    <h2>{employees.length}</h2>
                </div>

                <div className="summary-card">
                    <h3>Pending Approvals</h3>
                    <h2>{pendingEmployees.length}</h2>
                </div>

                <div className="summary-card">
                    <h3>Approved Employees</h3>
                    <h2>
                        {employees.filter(
                            (employee) => employee.isApproved
                        ).length}
                    </h2>
                </div>

                <div className="summary-card">
                    <h3>Total Tasks</h3>
                    <h2>{tasks.length}</h2>
                </div>

            </section>

            {/* Pending Employee Approvals */}
            <section className="dashboard-section">
                <h2>Pending Employee Approvals</h2>

                {pendingEmployees.length === 0 ? (
                    <p>No pending employee approvals.</p>
                ) : (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Registration Date</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {pendingEmployees.map((employee) => (
                                    <tr key={employee._id}>
                                        <td>{employee.name}</td>
                                        <td>{employee.email}</td>
                                        <td>
                                            {employee.createdAt
                                                ? new Date(
                                                    employee.createdAt
                                                ).toLocaleDateString()
                                                : "-"}
                                        </td>
                                        <td>
                                            <button
                                                className="approve-button"
                                                onClick={() =>
                                                    handleApprove(employee._id)
                                                }
                                            >
                                                Approve
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {/* All Employees */}
            <section className="dashboard-section">
                <h2>All Employees</h2>

                {employees.length === 0 ? (
                    <p>No employees registered yet.</p>
                ) : (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Approval Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {employees.map((employee) => (
                                    <tr key={employee._id}>
                                        <td>{employee.name}</td>
                                        <td>{employee.email}</td>
                                        <td>
                                            <span
                                                className={
                                                    employee.isApproved
                                                        ? "status-approved"
                                                        : "status-pending"
                                                }
                                            >
                                                {employee.isApproved
                                                    ? "Approved"
                                                    : "Pending"}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {/* Assign Task */}
            <section className="dashboard-section">
                <h2>Assign Task to Employee</h2>

                <form
                    className="task-form"
                    onSubmit={handleAssignTask}
                >
                    <div>
                        <label>Task Title</label>
                        <input
                            type="text"
                            name="title"
                            placeholder="Enter task title"
                            value={taskData.title}
                            onChange={handleTaskChange}
                            required
                        />
                    </div>

                    <div>
                        <label>Task Description</label>
                        <textarea
                            name="description"
                            placeholder="Enter task description"
                            value={taskData.description}
                            onChange={handleTaskChange}
                            required
                        />
                    </div>

                    <div>
                        <label>Select Employee</label>
                        <select
                            name="assignedTo"
                            value={taskData.assignedTo}
                            onChange={handleTaskChange}
                            required
                        >
                            <option value="">
                                Select an approved employee
                            </option>

                            {employees
                                .filter(
                                    (employee) => employee.isApproved
                                )
                                .map((employee) => (
                                    <option
                                        key={employee._id}
                                        value={employee._id}
                                    >
                                        {employee.name} ({employee.email})
                                    </option>
                                ))}
                        </select>
                    </div>

                    <button
                        type="submit"
                        disabled={taskLoading}
                    >
                        {taskLoading
                            ? "Assigning..."
                            : "Assign Task"}
                    </button>
                </form>
            </section>

            {/* All Assigned Tasks and Live Status */}
            <section className="dashboard-section">
                <div className="dashboard-header">
                    <div>
                        <h2>Assigned Tasks</h2>
                        <p>
                            Task statuses update automatically every 5 seconds.
                        </p>
                    </div>
                </div>

                <div className="summary-grid">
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
                </div>

                {tasks.length === 0 ? (
                    <p>No tasks assigned yet.</p>
                ) : (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Task</th>
                                    <th>Description</th>
                                    <th>Assigned Employee</th>
                                    <th>Email</th>
                                    <th>Status</th>
                                    <th>Assigned Date</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {tasks.map((task) => (
                                    <tr key={task._id}>
                                        <td>{task.title}</td>
                                        <td>{task.description}</td>

                                        <td>
                                            {task.assignedTo?.name || "Unknown"}
                                        </td>

                                        <td>
                                            {task.assignedTo?.email || "-"}
                                        </td>

                                        <td>
                                            <span
                                                className={
                                                    task.status === "Completed"
                                                        ? "status-approved"
                                                        : task.status === "In Progress"
                                                            ? "status-in-progress"
                                                            : "status-pending"
                                                }
                                            >
                                                {task.status}
                                            </span>
                                        </td>

                                        <td>
                                            {task.createdAt
                                                ? new Date(
                                                    task.createdAt
                                                ).toLocaleDateString()
                                                : "-"}
                                        </td>
                                        <td>
                                            <button
                                                onClick={() => handleDeleteTask(task._id)}
                                                className="btn btn-danger"
                                            >
                                                Delete
                                            </button>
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

export default AdminDashboard;
