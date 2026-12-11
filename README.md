
# Employee Task Management System

A MERN stack web application that helps administrators manage employees, assign tasks, and monitor task progress.

Employees can register, wait for admin approval, view their assigned tasks, and update their task status.

## Features

### Admin Portal
- Default admin login.
- View all registered employees.
- Approve employee registrations.
- Assign tasks to approved employees.
- View all assigned tasks.
- Monitor employee task progress.
- Delete tasks when they are no longer required.
- Automatically refresh task statuses.

### Employee Portal
- Employee registration.
- Login after admin approval.
- View assigned tasks.
- Update task status:
  - Pending
  - In Progress
  - Completed

### Authentication and Security
- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based access control.
- Protected frontend routes.
- Protected backend APIs.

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
employee-task-management/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.jsx
│   └── package.json
│
├── .gitignore
└── README.md
```

## Prerequisites

Install the following before running the project:

- Node.js
- npm
- MongoDB Atlas account or MongoDB server
- Git

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd employee-task-management
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder using `.env.example` as a reference.

Configure your MongoDB connection string, JWT secret, port, and admin credentials.

Start the backend:

```bash
npm run dev
```

### 3. Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file using the frontend `.env.example`.

Start the frontend:

```bash
npm run dev
```

### 4. Access the Application

Frontend: http://localhost:5173

Backend: http://localhost:5000

## Application Workflow

1. Employee registers an account.
2. Admin views the registration.
3. Admin approves the employee.
4. Approved employee logs in.
5. Admin assigns a task.
6. Employee views the assigned task.
7. Employee updates the task status.
8. Admin monitors the latest task status.

## Task Status

- Pending
- In Progress
- Completed

## API Overview

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| POST | /api/auth/approval-status | Public |
| GET | /api/admin/employees | Admin |
| GET | /api/admin/pending | Admin |
| PUT | /api/admin/approve/:id | Admin |
| POST | /api/tasks | Admin |
| GET | /api/tasks/all | Admin |
| DELETE | /api/tasks/:id | Admin |
| GET | /api/tasks/my-tasks | Employee |
| PUT | /api/tasks/:id/status | Employee |

## Future Improvements

- Search and filter tasks.
- Task deadlines and priorities.
- Email notifications.
- Dashboard analytics.
- Deployment to cloud hosting.

## Author

Developed as a MERN Stack project.
