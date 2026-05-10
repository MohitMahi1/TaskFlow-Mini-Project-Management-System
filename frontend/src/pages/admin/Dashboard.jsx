import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FolderKanban, ListTodo, Users, AlertTriangle, CheckCircle2, Clock, ArrowRight } from "lucide-react";
import api from "@/api/axios";
import { useAuth } from "@/context/AuthContext";
import LoadingSpinner from "@/components/LoadingSpinner";
import EmptyState from "@/components/EmptyState";
import TaskStatusBadge from "@/components/TaskStatusBadge";
import PriorityBadge from "@/components/PriorityBadge";

const greet = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good Morning";
  if (h < 18) return "Good Afternoon";
  return "Good Evening";
};

const StatCard = ({ icon: Icon, label, value, tone, to }) => {
  const tones = {
    primary: "bg-accent text-accent-foreground",
    warning: "bg-warning/10 text-warning",
    success: "bg-success/10 text-success",
    destructive: "bg-destructive/10 text-destructive",
    secondary: "bg-secondary/10 text-secondary",
  };
  const inner = (
    <div className="bg-card rounded-xl p-5 shadow-card border border-border flex items-center gap-4 hover:shadow-soft transition group">
      <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${tones[tone]} transition-transform group-hover:scale-110`}>
        <Icon className="h-6 w-6" />
      </div>
      <div className="flex-1">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold">{value}</p>
      </div>
      {to && <ArrowRight size={16} className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />}
    </div>
  );
  return to ? <Link to={to}>{inner}</Link> : inner;
};

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [statsRes, tasksRes, projectsRes] = await Promise.all([
          api.get("/dashboard/stats"),
          api.get("/tasks/"),
          api.get("/projects/"),
        ]);
        setStats(statsRes.data);
        setRecentTasks(tasksRes.data.slice(0, 6));
        setProjects(projectsRes.data.slice(0, 5));
      } catch {
        setStats({});
        setRecentTasks([]);
        setProjects([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner /></div>;

  const s = stats || {};

  const completionRate = s.total_tasks > 0 ? Math.round((s.tasks_done / s.total_tasks) * 100) : 0;

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{greet()}, {user?.name} 🚀</h1>
          <p className="text-muted-foreground text-sm mt-1">Here's what's happening across your projects.</p>
        </div>
        <Link to="/admin/projects" className="inline-flex items-center gap-2 gradient-primary text-white px-4 py-2.5 rounded-lg font-medium shadow-soft hover:opacity-95 transition">
          <FolderKanban size={18} /> View Projects
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FolderKanban} label="Total Projects" value={s.total_projects ?? 0} tone="primary" to="/admin/projects" />
        <StatCard icon={ListTodo} label="Total Tasks" value={s.total_tasks ?? 0} tone="secondary" to="/admin/tasks" />
        <StatCard icon={Users} label="Team Members" value={s.total_members ?? 0} tone="success" to="/admin/members" />
        <StatCard icon={AlertTriangle} label="Overdue Tasks" value={s.overdue_tasks ?? 0} tone="destructive" />
      </div>

      {/* Progress Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-card rounded-xl p-5 shadow-card border border-border">
          <h4 className="font-semibold mb-3">Task Completion</h4>
          <div className="relative h-3 bg-muted rounded-full overflow-hidden mb-2">
            <div className="h-full gradient-primary rounded-full transition-all duration-500" style={{ width: `${completionRate}%` }} />
          </div>
          <p className="text-sm text-muted-foreground">{completionRate}% complete — {s.tasks_done ?? 0} of {s.total_tasks ?? 0} tasks</p>
        </div>
        <div className="bg-card rounded-xl p-5 shadow-card border border-border flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-warning/10 flex items-center justify-center">
            <Clock className="h-6 w-6 text-warning" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">In Progress</p>
            <p className="text-2xl font-bold">{s.tasks_in_progress ?? 0}</p>
          </div>
        </div>
        <div className="bg-card rounded-xl p-5 shadow-card border border-border flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-success/10 flex items-center justify-center">
            <CheckCircle2 className="h-6 w-6 text-success" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Completed</p>
            <p className="text-2xl font-bold">{s.tasks_done ?? 0}</p>
          </div>
        </div>
      </div>

      {/* Recent Tasks */}
      <div className="table-container">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <h3 className="font-semibold">Recent Tasks</h3>
          <Link to="/admin/tasks" className="text-sm text-primary font-medium hover:underline">View All</Link>
        </div>
        {recentTasks.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[700px]">
              <thead className="bg-muted/50 text-muted-foreground text-xs uppercase tracking-wider">
                <tr>
                  <th className="text-left px-5 py-3 font-medium">Task</th>
                  <th className="text-left px-5 py-3 font-medium">Project</th>
                  <th className="text-left px-5 py-3 font-medium">Assigned To</th>
                  <th className="text-left px-5 py-3 font-medium">Priority</th>
                  <th className="text-left px-5 py-3 font-medium">Status</th>
                  <th className="text-left px-5 py-3 font-medium">Due Date</th>
                </tr>
              </thead>
              <tbody>
                {recentTasks.map((t) => (
                  <tr key={t.id} className="border-t border-border hover:bg-muted/30 transition-colors">
                    <td className="px-5 py-3 font-medium max-w-[200px] truncate">{t.title}</td>
                    <td className="px-5 py-3 text-muted-foreground">{t.project_name}</td>
                    <td className="px-5 py-3 text-muted-foreground">{t.assignee_name || "—"}</td>
                    <td className="px-5 py-3"><PriorityBadge priority={t.priority} /></td>
                    <td className="px-5 py-3"><TaskStatusBadge status={t.status} /></td>
                    <td className="px-5 py-3 text-muted-foreground">{t.due_date ? new Date(t.due_date).toLocaleString(undefined, {dateStyle: 'medium', timeStyle: 'short'}) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState title="No tasks yet" description="Create a project and start adding tasks." />}
      </div>

      {/* Active Projects */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-lg">Active Projects</h3>
          <Link to="/admin/projects" className="text-sm text-primary font-medium hover:underline">View All</Link>
        </div>
        {projects.length ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((p) => (
              <Link key={p.id} to={`/admin/projects/${p.id}`} className="group">
                <div className="bg-card rounded-xl p-5 shadow-card border border-border hover:shadow-soft transition-all hover:border-primary/30">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold group-hover:text-primary transition-colors truncate">{p.name}</h4>
                    <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-semibold ${
                      p.status === "active" ? "bg-success/10 text-success" : p.status === "completed" ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"
                    }`}>{p.status}</span>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{p.description || "No description"}</p>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Users size={12} /> {p.member_count} members</span>
                    <span className="flex items-center gap-1"><ListTodo size={12} /> {p.task_count} tasks</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : <div className="bg-card rounded-xl border border-border"><EmptyState title="No projects yet" description="Create your first project to get started." /></div>}
      </div>
    </div>
  );
};

export default Dashboard;
