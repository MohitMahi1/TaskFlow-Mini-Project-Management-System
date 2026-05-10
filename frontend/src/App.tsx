import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import NotFound from "./pages/NotFound";

// Admin pages
import AdminDashboard from "./pages/admin/Dashboard";
import AdminProjects from "./pages/admin/Projects";
import AdminProjectDetail from "./pages/admin/ProjectDetail";
import AdminTasks from "./pages/admin/Tasks";
import AdminMembers from "./pages/admin/Members";

// Member pages
import MemberDashboard from "./pages/member/Dashboard";
import MemberMyTasks from "./pages/member/MyTasks";
import MemberProjects from "./pages/member/Projects";
import MemberProjectDetail from "./pages/member/ProjectDetail";

const App = () => {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            borderRadius: "10px",
            background: "hsl(220 30% 12%)",
            color: "#fff",
            fontSize: "14px",
          },
          success: { iconTheme: { primary: "hsl(152 69% 40%)", secondary: "#fff" } },
          error: { iconTheme: { primary: "hsl(0 72% 51%)", secondary: "#fff" } },
        }}
      />
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Admin Routes */}
          <Route path="/admin" element={<ProtectedRoute requiredRole="admin"><Layout /></ProtectedRoute>}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="projects" element={<AdminProjects />} />
            <Route path="projects/:id" element={<AdminProjectDetail />} />
            <Route path="tasks" element={<AdminTasks />} />
            <Route path="members" element={<AdminMembers />} />
          </Route>

          {/* Member Routes */}
          <Route path="/member" element={<ProtectedRoute requiredRole="member"><Layout /></ProtectedRoute>}>
            <Route path="dashboard" element={<MemberDashboard />} />
            <Route path="tasks" element={<MemberMyTasks />} />
            <Route path="projects" element={<MemberProjects />} />
            <Route path="projects/:id" element={<MemberProjectDetail />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </>
  );
};

export default App;
