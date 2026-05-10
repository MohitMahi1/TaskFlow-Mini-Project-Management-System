# 🗓️ LeaveSync — Employee Leave Management System

![LeaveSync Banner](https://img.shields.io/badge/LeaveSync-Employee%20Leave%20Management-4F46E5?style=for-the-badge)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)
![MySQL](https://img.shields.io/badge/MySQL-00000F?style=for-the-badge&logo=mysql&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)

> A professional, full-stack Employee Leave Management System built for small companies (~50 employees). Automates the entire leave request and approval workflow with role-based access for Employees and Managers.

---

## 📌 Table of Contents

- [About the Project](#-about-the-project)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Database Schema](#-database-schema)
- [API Endpoints](#-api-endpoints)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Running the Project](#-running-the-project)
- [Role-Based Access](#-role-based-access)
- [Screenshots](#-screenshots)
- [Author](#-author)

---

## 📖 About the Project

**LeaveSync** is a full-stack web application that streamlines employee leave management for small organizations. It replaces manual leave tracking with a clean, automated system where employees can apply for leave and managers can approve or reject requests — all in one place.

This project was built as a company assignment to demonstrate full-stack development skills using modern web technologies.

---

## ✨ Features

### 👤 Employee
- Secure Signup & Login with JWT Authentication
- Apply for leave (Vacation, Sick, Casual, Other)
- View personal leave balances with progress bars
- Track all submitted requests and their status
- Cancel pending leave requests
- View company-wide leave calendar

### 👔 Manager
- View and manage all employee leave requests
- Approve ✅ or Reject ❌ requests with comments
- View all employee leave balances
- Dashboard with key stats (pending, approved, rejected)
- Full team leave calendar view
- Filter requests by status, employee name, leave type

### 🔐 Security
- JWT-based authentication
- Role-based route protection (Employee vs Manager)
- Bcrypt password hashing
- Protected API endpoints with role verification

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React.js (Vite) | UI Framework |
| Tailwind CSS | Styling |
| Axios | API Communication |
| jwt-decode | JWT Token Decoding |
| React Hot Toast | Notifications |
| Lucide React | Icons |

### Backend
| Technology | Purpose |
|---|---|
| Python 3.10+ | Programming Language |
| FastAPI | Backend Framework |
| Uvicorn | ASGI Server |
| SQLAlchemy | ORM |
| PyMySQL | MySQL Driver |
| Passlib (bcrypt) | Password Hashing |
| Python-Jose | JWT Generation & Verification |
| Python-dotenv | Environment Variables |
| Pydantic v2 | Data Validation |

### Database
| Technology | Purpose |
|---|---|
| MySQL | Relational Database |

### IDE
| Tool | Purpose |
|---|---|
| VS code | Backend Development IDE |

---

## 📁 Project Structure

```
leave-management/
│
├── backend/                          # FastAPI Backend
│   ├── main.py                       # App entry point + CORS setup
│   ├── database.py                   # MySQL connection + SQLAlchemy session
│   ├── models.py                     # SQLAlchemy database models
│   ├── schemas.py                    # Pydantic request/response schemas
│   ├── auth.py                       # JWT + bcrypt logic
│   ├── dependencies.py               # Route protection dependencies
│   ├── .env                          # Environment variables
│   ├── requirements.txt              # Python dependencies
│   └── routes/
│       ├── auth_routes.py            # /auth/signup, /auth/login
│       ├── leave_routes.py           # Employee leave APIs
│       └── manager_routes.py         # Manager APIs
│
└── frontend/                         # React Frontend
    └── src/
        ├── App.jsx                   # All routes defined here
        ├── api/
        │   └── axios.js              # Axios instance + JWT interceptor
        ├── context/
        │   └── AuthContext.jsx       # Global auth state
        ├── components/
        │   ├── Navbar.jsx
        │   ├── Sidebar.jsx
        │   ├── ProtectedRoute.jsx
        │   ├── LeaveStatusBadge.jsx
        │   └── LoadingSpinner.jsx
        └── pages/
            ├── Login.jsx
            ├── Signup.jsx
            ├── employee/
            │   ├── Dashboard.jsx
            │   ├── ApplyLeave.jsx
            │   ├── MyRequests.jsx
            │   └── Calendar.jsx
            └── manager/
                ├── Dashboard.jsx
                ├── AllRequests.jsx
                ├── Employees.jsx
                └── Calendar.jsx
```
---

## 🔌 API Endpoints

### Auth Routes
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/signup` | Public | Register new user |
| POST | `/auth/login` | Public | Login + get JWT token |

### Employee Routes
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/leaves/apply` | Employee | Submit leave request |
| GET | `/leaves/my-requests` | Employee | Get own leave requests |
| GET | `/leaves/balance` | Employee | Get leave balances |
| DELETE | `/leaves/cancel/{id}` | Employee | Cancel pending request |

### Manager Routes
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/manager/requests` | Manager | Get all leave requests |
| PUT | `/manager/approve/{id}` | Manager | Approve a request |
| PUT | `/manager/reject/{id}` | Manager | Reject with comment |
| GET | `/manager/employees` | Manager | Get all employees + balances |
| GET | `/manager/dashboard-stats` | Manager | Get dashboard statistics |

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:
- [Node.js](https://nodejs.org/) (v18+)
- [Python](https://www.python.org/) (v3.10+)
- [MySQL](https://www.mysql.com/) (v8.0+)
- [Git](https://git-scm.com/)

### Clone the Repository

```bash
git clone https://github.com/yourusername/leave-management.git
cd leave-management
```

---

## ⚙️ Environment Variables

Create a `.env` file inside the `backend/` folder:

```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=leave_management
DB_USER=root
DB_PASSWORD=yourpassword
SECRET_KEY=your_super_secret_key_here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440
```

Create a `.env` file inside the `frontend/` folder:

```env
VITE_API_URL=http://localhost:8000
```

---

## ▶️ Running the Project

### 1. Database Setup

```sql
-- Create the database in MySQL
CREATE DATABASE leave_management;
```

> All tables are auto-created by SQLAlchemy on backend startup.

### 2. Backend Setup

```bash
# Navigate to backend folder
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the backend server
uvicorn main:app --reload --port 8000
```

Backend will be running at: `http://localhost:8000`

API Docs available at: `http://localhost:8000/docs`

### 3. Frontend Setup

```bash
# Navigate to frontend folder
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

Frontend will be running at: `http://localhost:5173`

---

## 🔐 Role-Based Access

| Page / Feature | Employee | Manager |
|---|---|---|
| Login & Signup | ✅ | ✅ |
| Employee Dashboard | ✅ | ❌ |
| Apply for Leave | ✅ | ❌ |
| My Requests | ✅ | ❌ |
| Manager Dashboard | ❌ | ✅ |
| Approve / Reject Requests | ❌ | ✅ |
| View All Employees | ❌ | ✅ |
| Leave Calendar | ✅ | ✅ |

### How it Works

```
User logs in
     ↓
JWT token generated with role inside payload
     ↓
React decodes token → redirects based on role
     ↓
Employee → /employee/dashboard
Manager  → /manager/dashboard
     ↓
ProtectedRoute checks role on every page
     ↓
FastAPI verifies role on every API call
```

---

## 🔄 Leave Request Workflow

```
Employee submits leave request
           ↓
     Status: PENDING 🟡
           ↓
    Manager reviews request
           ↓
    ┌──────┴──────┐
Approves ✅      Rejects ❌
    ↓                ↓
Status: APPROVED  Status: REJECTED
Leave balance     Balance stays
  deducted        unchanged
    ↓                ↓
Employee sees     Employee sees
updated status    rejection comment
```

---

## 📦 Default Leave Balances (Per Employee on Signup)

| Leave Type | Total Days |
|---|---|
| 🏖️ Vacation | 12 days |
| 🤒 Sick Leave | 6 days |
| 😌 Casual Leave | 6 days |

---

## 👤 Author

**Your Name**
- GitHub: [@MohitMahi1](https://github.com/MohitMahi1)
- LinkedIn: [Mohit Kumar](https://www.linkedin.com/in/mohit-kumar-b37539232/)
- Email: mahi500mohit@gmail.com

---

## 📄 License

This project was built as a company assignment for learning and assessment purposes.

---

<p align="center">Built with ❤️ using React + FastAPI + MySQL</p>