import { useEffect, useState } from "react";
import api from "@/api/axios";
import LoadingSpinner from "@/components/LoadingSpinner";
import EmptyState from "@/components/EmptyState";
import TaskStatusBadge from "@/components/TaskStatusBadge";
import PriorityBadge from "@/components/PriorityBadge";

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      let url = "/tasks/";
      const params = [];
      if (statusFilter) params.push(`status=${statusFilter}`);
      if (priorityFilter) params.push(`priority=${priorityFilter}`);
      if (params.length) url += "?" + params.join("&");
      const res = await api.get(url);
      setTasks(res.data);
    } catch { setTasks([]); } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [statusFilter, priorityFilter]);

  const handleStatusChange = async (taskId, newStatus) => {
    try { await api.put(`/tasks/${taskId}`, { status: newStatus }); load(); } catch {}
  };

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">All Tasks</h1>
          <p className="text-muted-foreground text-sm mt-1">{tasks.length} tasks across all projects</p>
        </div>
        <div className="flex gap-3">
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-lg border border-input bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition">
            <option value="">All Status</option>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>
          <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)} className="px-3 py-2 rounded-lg border border-input bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition">
            <option value="">All Priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>
      </div>

      {loading ? <div className="flex justify-center py-20"><LoadingSpinner /></div> : tasks.length === 0 ? (
        <div className="bg-card rounded-xl border border-border"><EmptyState title="No tasks found" description="Try changing your filters or create new tasks." /></div>
      ) : (
        <div className="table-container">
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[800px]">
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
                {tasks.map(t => (
                  <tr key={t.id} className="border-t border-border hover:bg-muted/30 transition-colors">
                    <td className="px-5 py-3">
                      <p className="font-medium">{t.title}</p>
                      {t.description && <p className="text-xs text-muted-foreground truncate max-w-[250px]">{t.description}</p>}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">{t.project_name}</td>
                    <td className="px-5 py-3 text-muted-foreground">{t.assignee_name || "—"}</td>
                    <td className="px-5 py-3"><PriorityBadge priority={t.priority} /></td>
                    <td className="px-5 py-3">
                      <select value={t.status} onChange={e => handleStatusChange(t.id, e.target.value)} className="text-xs px-2 py-1 rounded border border-border bg-background focus:outline-none cursor-pointer">
                        <option value="todo">To Do</option>
                        <option value="in_progress">In Progress</option>
                        <option value="done">Done</option>
                      </select>
                    </td>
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
        </div>
      )}
    </div>
  );
};

export default Tasks;
