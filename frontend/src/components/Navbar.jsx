import { useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Menu } from "lucide-react";

const titleMap = {
  "/admin/dashboard": "Dashboard",
  "/admin/projects": "Projects",
  "/admin/tasks": "All Tasks",
  "/admin/members": "Team Members",
  "/member/dashboard": "Dashboard",
  "/member/tasks": "My Tasks",
  "/member/projects": "Projects",
};

const Navbar = ({ onOpenSidebar }) => {
  const { user } = useAuth();
  const { pathname } = useLocation();

  // Handle dynamic routes
  let title = titleMap[pathname];
  if (!title) {
    if (pathname.startsWith("/admin/projects/")) title = "Project Details";
    else if (pathname.startsWith("/member/projects/")) title = "Project Details";
    else title = "TaskFlow";
  }

  const initials = (user?.name || "U").split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();

  return (
    <header className="sticky top-0 z-20 bg-card/80 backdrop-blur-md border-b border-border h-16 flex items-center justify-between px-4 md:px-6">
      <div className="flex items-center gap-4">
        <button 
          onClick={onOpenSidebar} 
          className="md:hidden p-2 -ml-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <Menu size={20} />
        </button>
        <h2 className="text-lg md:text-xl font-semibold text-foreground truncate max-w-[200px] sm:max-w-none">
          {title}
        </h2>
      </div>

      <div className="flex items-center gap-3">
        <div className="text-right hidden sm:block">
          <p className="text-sm font-medium text-foreground leading-tight">{user?.name}</p>
          <span className="text-[10px] uppercase tracking-wide bg-accent text-accent-foreground px-2 py-0.5 rounded-full font-semibold">
            {user?.role}
          </span>
        </div>
        <div className="h-9 w-9 md:h-10 md:w-10 rounded-full gradient-primary flex items-center justify-center text-white font-semibold text-xs md:text-sm shadow-sm">
          {initials}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
