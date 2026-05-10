import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Clock, AlertTriangle, ListTodo, FolderKanban, ArrowRight } from "lucide-react";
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

const StatCard = ({ icon: Icon, label, value, tone }) => {
  const tones = {
    primary: "bg-accent text-accent-foreground",
    warning: "bg-warning/10 text-warning",
    success: "bg-success/10 text-success",
    destructive: "bg-destructive/10 text-destructive",
  };
  return (
    <div className="bg-card rounded-xl p-5 shadow-card border border-border flex items-center gap-4 hover:shadow-soft transition group">
      <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${tones[tone]} transition-transform group-hover:scale-110`}>
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold">{value}</p>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [sRes, tRes, pRes] = await Promise.all([
          api.get("/dashboard/stats"),
          api.get("/tasks/my-tasks"),
          api.get("/projects/"),
        ]);
        setStats(sRes.data);
        setTasks(tRes.data);
        setProjects(pRes.data.slice(0, 4));
      } catch {
        setStats({});
        setTasks([]);
        setProjects([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner /></div>;

  const s = stats || {};
  const today = new Date().toISOString().split("T")[0];
  const overdueTasks = tasks.filter(t => t.due_date && new Date(t.due_date) < new Date() && t.status !== "done");
  const recentTasks = tasks.slice(0, 5);

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{greet()}, {user?.name} 👋</h1>
          <p className="text-muted-foreground text-sm mt-1">Here's a summary of your work.</p>
        </div>
        <Link to="/member/tasks" className="inline-flex items-center gap-2 gradient-primary text-white px-4 py-2.5 rounded-lg font-medium shadow-soft hover:opacity-95 transition">
          <ListTodo size={18} /> View My Tasks
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FolderKanban} label="My Projects" value={s.total_projects ?? 0} tone="primary" />
        <StatCard icon={ListTodo} label="Total Tasks" value={s.total_tasks ?? 0} tone="primary" />
        <StatCard icon={Clock} label="In Progress" value={s.tasks_in_progress ?? 0} tone="warning" />
        <StatCard icon={CheckCircle2} label="Completed" value={s.tasks_done ?? 0} tone="success" />
      </div>

      {/* Overdue Alert */}
      {overdueTasks.length > 0 && (
        <div className="bg-destructive/5 border border-destructive/20 rounded-xl p-4 flex items-start gap-3 animate-fade-in">
          <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-destructive">{overdueTasks.length} overdue task{overdueTasks.length > 1 ? "s" : ""}!</p>
            <p className="text-xs text-muted-foreground mt-0.5">{overdueTasks.map(t => t.title).join(", ")}</p>
          </div>
        </div>
      )}

      {/* Completion bar */}
      {s.total_tasks > 0 && (
        <div className="bg-card rounded-xl p-5 shadow-card border border-border">
          <div className="flex justify-between items-center mb-2">
            <h4 className="font-semibold">Your Progress</h4>
            <span className="text-sm text-muted-foreground">{Math.round((s.tasks_done / s.total_tasks) * 100)}% complete</span>
          </div>
          <div className="h-3 bg-muted rounded-full overflow-hidden">
            <div className="h-full gradient-primary rounded-full transition-all duration-700" style={{ width: `${Math.round((s.tasks_done / s.total_tasks) * 100)}%` }} />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground mt-2">
            <span>{s.tasks_done} done</span>
            <span>{s.tasks_todo} todo • {s.tasks_in_progress} in progress</span>
          </div>
        </div>
      )}

      {/* My Tasks */}
      <div className="table-container">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <h3 className="font-semibold">My Recent Tasks</h3>
          <Link to="/member/tasks" className="text-sm text-primary font-medium hover:underline flex items-center gap-1">
            View All <ArrowRight size={14} />
          </Link>
        </div>
        {recentTasks.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[600px]">
              <thead className="bg-muted/50 text-muted-foreground text-xs uppercase tracking-wider">
                <tr>
                  <th className="text-left px-5 py-3 font-medium">Task</th>
                  <th className="text-left px-5 py-3 font-medium">Project</th>
                  <th className="text-left px-5 py-3 font-medium">Priority</th>
                  <th className="text-left px-5 py-3 font-medium">Status</th>
                  <th className="text-left px-5 py-3 font-medium">Due Date</th>
                </tr>
              </thead>
              <tbody>
                {recentTasks.map(t => (
                  <tr key={t.id} className="border-t border-border hover:bg-muted/30 transition-colors">
                    <td className="px-5 py-3 font-medium">{t.title}</td>
                    <td className="px-5 py-3 text-muted-foreground">{t.project_name}</td>
                    <td className="px-5 py-3"><PriorityBadge priority={t.priority} /></td>
                    <td className="px-5 py-3"><TaskStatusBadge status={t.status} /></td>
                    <td className="px-5 py-3">
                      {t.due_date ? (
                        <span className={`text-xs ${new Date(t.due_date) < new Date() && t.status !== "done" ? "text-destructive font-semibold" : "text-muted-foreground"}`}>{new Date(t.due_date).toLocaleString(undefined, {dateStyle: 'medium', timeStyle: 'short'})}</span>
                      ) : <span className="text-muted-foreground">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState title="No tasks assigned" description="You have no tasks yet. Check back soon!" />}
      </div>

      {/* My Projects */}
      {projects.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-lg">My Projects</h3>
            <Link to="/member/projects" className="text-sm text-primary font-medium hover:underline">View All</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {projects.map(p => (
              <Link key={p.id} to={`/member/projects/${p.id}`} className="group">
                <div className="bg-card rounded-xl p-5 shadow-card border border-border hover:shadow-soft transition-all hover:border-primary/30">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold group-hover:text-primary transition-colors">{p.name}</h4>
                    <span className={`text-[10px] uppercase px-2 py-0.5 rounded-full font-semibold ${p.status === "active" ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"}`}>{p.status}</span>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">{p.description || "No description"}</p>
                  <div className="flex gap-4 text-xs text-muted-foreground mt-3 pt-3 border-t border-border">
                    <span className="flex items-center gap-1"><ListTodo size={12} /> {p.task_count} tasks</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
