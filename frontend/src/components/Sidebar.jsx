import { NavLink, useLocation } from "react-router-dom";
import { LayoutDashboard, FolderKanban, ListTodo, Users, LogOut, Rocket, X, ClipboardList } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useEffect } from "react";

const adminLinks = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/projects", label: "Projects", icon: FolderKanban },
  { to: "/admin/tasks", label: "All Tasks", icon: ListTodo },
  { to: "/admin/members", label: "Members", icon: Users },
];

const memberLinks = [
  { to: "/member/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/member/tasks", label: "My Tasks", icon: ClipboardList },
  { to: "/member/projects", label: "Projects", icon: FolderKanban },
];

const Sidebar = ({ isOpen, onClose }) => {
  const { role, logout } = useAuth();
  const { pathname } = useLocation();
  const links = role === "admin" ? adminLinks : memberLinks;

  // Close sidebar when route changes on mobile
  useEffect(() => {
    onClose();
  }, [pathname]);

  return (
    <>
      {/* Backdrop for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 md:hidden"
          onClick={onClose}
        />
      )}

      <aside className={`fixed left-0 top-0 h-screen w-60 bg-sidebar border-r border-sidebar-border flex-col z-50 transition-transform duration-300 ease-in-out md:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="px-6 py-6 flex items-center justify-between border-b border-sidebar-border">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg gradient-primary flex items-center justify-center">
              <Rocket className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg text-sidebar-foreground leading-tight">TaskFlow</h1>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{role}</p>
            </div>
          </div>
          <button onClick={onClose} className="md:hidden text-muted-foreground hover:text-foreground">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-soft"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                }`
              }
            >
              <Icon className="h-4.5 w-4.5" size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-sidebar-border">
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
