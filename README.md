# Employee Task Management System

A simple MERN Stack web application with separate Admin and Employee portals. Administrators can manage employee registrations, approve employee access and assign tasks. Employees can view their assigned tasks and update their task status.

## Features

### Admin Portal
- Default admin login.
- View registered employees.
- Approve employee registrations.
- Assign tasks to approved employees.
- View all assigned tasks.
- View employee task status.

### Employee Portal
- Employee registration.
- Login only after admin approval.
- View assigned tasks.
- Update task status:
  - Pending
  - In Progress
  - Completed

### Authentication
- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based access control.
- Protected routes and APIs.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| API Communication | Axios |
| Routing | React Router |

## Project Structure

```text
employee-task-management-system/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── adminController.js
│   │   └── taskController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   └── Task.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── adminRoutes.js
│   │   └── taskRoutes.js
│   ├── scripts/
│   │   └── createAdmin.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

## Prerequisites

Install the following:

- Node.js
- npm
- MongoDB Atlas account or MongoDB server
- Git

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Keerthana764/employee-task-management-system.git

cd employee-task-management-system
```

### 2. Backend Setup

Open a terminal:

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder using `backend/.env.example` as a reference:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
ADMIN_EMAIL=admin@taskmanagement.com
ADMIN_PASSWORD=12345
```

Start the backend (the default admin account is automatically created on startup if `ADMIN_EMAIL` and `ADMIN_PASSWORD` are set, or you can run `npm run create-admin` manually):

```bash
npm run dev
```

The backend runs at:

http://localhost:5000

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` folder using `frontend/.env.example` as a reference:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend runs at:

http://localhost:5173

### Default Admin Credentials

- **Email:** `admin@taskmanagement.com`
- **Password:** `12345`

> **Note:** Newly registered employees require admin approval before they can log in. Log in with the admin account above to approve pending employee registrations.

## Application Workflow

1. Employee registers an account.
2. Admin views registered employees.
3. Admin approves employee access.
4. Approved employee logs in.
5. Admin assigns a task to the employee.
6. Employee views the assigned task.
7. Employee updates the task status.
8. Admin views the updated task status.

## Task Status

| Status | Description |
|---|---|
| Pending | Task has not been started. |
| In Progress | Employee is working on the task. |
| Completed | Employee has completed the task. |

## API Endpoints

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/approval-status` | Public |

### Admin

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/admin/employees` | Admin |
| GET | `/api/admin/pending` | Admin |
| PUT | `/api/admin/approve/:id` | Admin |
| POST | `/api/tasks` | Admin |
| GET | `/api/tasks/all` | Admin |

### Employee

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/tasks/my-tasks` | Employee |
| PUT | `/api/tasks/:id/status` | Employee |


