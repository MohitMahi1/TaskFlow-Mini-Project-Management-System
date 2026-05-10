import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "@/api/axios";
import LoadingSpinner from "@/components/LoadingSpinner";
import EmptyState from "@/components/EmptyState";
import TaskStatusBadge from "@/components/TaskStatusBadge";
import PriorityBadge from "@/components/PriorityBadge";

const MyTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const url = statusFilter ? `/tasks/my-tasks?status=${statusFilter}` : "/tasks/my-tasks";
      const res = await api.get(url);
      setTasks(res.data);
    } catch { setTasks([]); } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [statusFilter]);

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
      toast.success("Status updated!");
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to update status");
    }
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">My Tasks</h1>
          <p className="text-muted-foreground text-sm mt-1">{tasks.length} task{tasks.length !== 1 ? "s" : ""} assigned to you</p>
        </div>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-input bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
        >
          <option value="">All Status</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><LoadingSpinner /></div>
      ) : tasks.length === 0 ? (
        <div className="bg-card rounded-xl border border-border">
          <EmptyState title="No tasks found" description="You have no tasks assigned matching this filter." />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {tasks.map(t => {
            const isOverdue = t.due_date && new Date(t.due_date) < new Date() && t.status !== "done";
            return (
              <div key={t.id} className={`bg-card rounded-xl p-5 shadow-card border transition-all hover:shadow-soft ${isOverdue ? "border-destructive/30 bg-destructive/2" : "border-border"}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">{t.title}</h3>
                      {isOverdue && <span className="text-[10px] bg-destructive/10 text-destructive px-2 py-0.5 rounded-full font-semibold">OVERDUE</span>}
                    </div>
                    {t.description && <p className="text-sm text-muted-foreground mb-2">{t.description}</p>}
                    <div className="flex flex-wrap items-center gap-2">
                      <PriorityBadge priority={t.priority} />
                      <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{t.project_name}</span>
                      {t.due_date && (
                        <span className={`text-xs px-2 py-0.5 rounded-full ${isOverdue ? "text-destructive font-semibold" : "text-muted-foreground"}`}>
                          Due: {new Date(t.due_date).toLocaleString(undefined, {dateStyle: 'medium', timeStyle: 'short'})}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex-shrink-0">
                    <label className="text-xs font-medium text-muted-foreground block mb-1">Update Status</label>
                    <select
                      value={t.status}
                      onChange={e => handleStatusChange(t.id, e.target.value)}
                      className="px-3 py-1.5 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition cursor-pointer"
                    >
                      <option value="todo">To Do</option>
                      <option value="in_progress">In Progress</option>
                      <option value="done">Done</option>
                    </select>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyTasks;
