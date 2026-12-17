import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function AdminDashboard() {
    const navigate = useNavigate();

    const token = sessionStorage.getItem("token");
    const user = JSON.parse(sessionStorage.getItem("user") || "null");

    const authConfig = useMemo(() => ({
        headers: {
            Authorization: `Bearer ${token}`
        }
    }), [token]);

    const [employees, setEmployees] = useState([]);

    const [taskData, setTaskData] = useState({
        title: "",
        description: "",
        assignedTo: ""
    });

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [tasks, setTasks] = useState([]);

    // Fetch tasks for admin
    const fetchTasks = useCallback(async () => {
        try {
            const response = await api.get(
                "/tasks/all",
                authConfig
            );

            setTasks(response.data.tasks || []);

        } catch {
            setError("Unable to fetch assigned tasks.");
        }
    }, [authConfig]);

    // Get registered employees
    const fetchEmployees = useCallback(async () => {
        try {
            const response = await api.get(
                "/admin/employees",
                authConfig
            );

            setEmployees(response.data.employees || []);

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to load employees."
            );
        }
    }, [authConfig]);

    // Check admin login
    useEffect(() => {
        if (!token || user?.role !== "admin") {
            navigate("/login", { replace: true });
            return;
        }

        const loadDashboard = async () => {
            await Promise.all([fetchEmployees(), fetchTasks()]);
        };

        void loadDashboard();

        const intervalId = setInterval(() => {
            void loadDashboard();
        }, 5000);

        const handleFocus = () => {
            void loadDashboard();
        };

        window.addEventListener("focus", handleFocus);

        return () => {
            clearInterval(intervalId);
            window.removeEventListener("focus", handleFocus);
        };
    }, [fetchEmployees, fetchTasks, navigate, token, user?.role]);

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

            fetchEmployees();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to approve employee."
            );
        }
    };

    // Handle task form input
    const handleChange = (e) => {
        const { name, value } = e.target;

        setTaskData({
            ...taskData,
            [name]: value
        });
    };

    // Assign task
    const handleAssignTask = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");
        setLoading(true);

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

            fetchTasks();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to assign task."
            );
        } finally {
            setLoading(false);
        }
    };

    // Logout
    const handleLogout = () => {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");

        navigate("/login", { replace: true });
    };

    return (
        <div className="dashboard-container">

            <header className="dashboard-header">
                <div>
                    <h1>Admin Dashboard</h1>
                    <p>Welcome, {user?.name || "Admin"}</p>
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

            {/* Employee Registration Section */}
            <section className="dashboard-section">
                <h2>Registered Employees</h2>

                {employees.length === 0 ? (
                    <p>No employees registered yet.</p>
                ) : (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {employees.map((employee) => (
                                    <tr key={employee._id}>
                                        <td>{employee.name}</td>
                                        <td>{employee.email}</td>

                                        <td>
                                            {employee.isApproved
                                                ? "Approved"
                                                : "Pending"}
                                        </td>

                                        <td>
                                            {!employee.isApproved && (
                                                <button
                                                    className="approve-button"
                                                    onClick={() =>
                                                        handleApprove(employee._id)
                                                    }
                                                >
                                                    Approve
                                                </button>
                                            )}

                                            {employee.isApproved && (
                                                <span>Approved</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {/* Assign Task Section */}
            <section className="dashboard-section">
                <h2>Assign Task</h2>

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
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div>
                        <label>Task Description</label>

                        <textarea
                            name="description"
                            placeholder="Enter task description"
                            value={taskData.description}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div>
                        <label>Select Employee</label>

                        <select
                            name="assignedTo"
                            value={taskData.assignedTo}
                            onChange={handleChange}
                            required
                        >
                            <option value="">
                                Select an employee
                            </option>

                            {employees
                                .filter(employee => employee.isApproved)
                                .map(employee => (
                                    <option
                                        key={employee._id}
                                        value={employee._id}
                                    >
                                        {employee.name}
                                    </option>
                                ))}
                        </select>
                    </div>

                    <button type="submit" disabled={loading}>
                        {loading ? "Assigning..." : "Assign Task"}
                    </button>
                </form>
            </section>

            {/* Assigned Tasks */}
            <section className="dashboard-section">
                <h2>Assigned Tasks</h2>

                {tasks.length === 0 ? (
                    <p>No tasks assigned yet.</p>
                ) : (
                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>Task Title</th>
                                    <th>Employee</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {tasks.map((task) => (
                                    <tr key={task._id}>
                                        <td>{task.title}</td>

                                        <td>
                                            {task.assignedTo?.name || "Unknown"}
                                        </td>

                                        <td>{task.status}</td>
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
