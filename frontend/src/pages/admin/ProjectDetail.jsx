import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Users, ListTodo, Plus, Trash2, Loader2, Edit3, UserPlus } from "lucide-react";
import toast from "react-hot-toast";
import api from "@/api/axios";
import { useAuth } from "@/context/AuthContext";
import LoadingSpinner from "@/components/LoadingSpinner";
import EmptyState from "@/components/EmptyState";
import PriorityBadge from "@/components/PriorityBadge";

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [allMembers, setAllMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddTask, setShowAddTask] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [creating, setCreating] = useState(false);
  const [taskForm, setTaskForm] = useState({ title: "", description: "", assigned_to: "", priority: "medium", due_date: "" });
  const [editForm, setEditForm] = useState({ name: "", description: "", status: "" });
  const [selectedMember, setSelectedMember] = useState("");

  const load = async () => {
    try {
      const [pRes, tRes] = await Promise.all([api.get(`/projects/${id}`), api.get(`/tasks/?project_id=${id}`)]);
      setProject(pRes.data);
      setTasks(tRes.data);
      setEditForm({ name: pRes.data.name, description: pRes.data.description || "", status: pRes.data.status });
      if (isAdmin) { const mRes = await api.get("/dashboard/members"); setAllMembers(mRes.data); }
    } catch { toast.error("Failed to load project"); } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [id]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) return toast.error("Task title is required");
    setCreating(true);
    try {
      await api.post("/tasks/", { ...taskForm, project_id: parseInt(id), assigned_to: taskForm.assigned_to ? parseInt(taskForm.assigned_to) : null, due_date: taskForm.due_date || null });
      toast.success("Task created!");
      setTaskForm({ title: "", description: "", assigned_to: "", priority: "medium", due_date: "" });
      setShowAddTask(false);
      load();
    } catch (err) { toast.error(err.response?.data?.detail || "Failed"); } finally { setCreating(false); }
  };

  const handleAddMember = async () => {
    if (!selectedMember) return toast.error("Select a member");
    try { await api.post(`/projects/${id}/members?user_id=${selectedMember}`); toast.success("Member added!"); setSelectedMember(""); setShowAddMember(false); load(); }
    catch (err) { toast.error(err.response?.data?.detail || "Failed"); }
  };

  const handleRemoveMember = async (userId) => {
    if (!confirm("Remove this member?")) return;
    try { await api.delete(`/projects/${id}/members/${userId}`); toast.success("Removed"); load(); }
    catch (err) { toast.error(err.response?.data?.detail || "Failed"); }
  };

  const handleUpdateProject = async (e) => {
    e.preventDefault();
    try { await api.put(`/projects/${id}`, editForm); toast.success("Updated!"); setShowEdit(false); load(); }
    catch (err) { toast.error(err.response?.data?.detail || "Failed"); }
  };

  const handleDeleteProject = async () => {
    if (!confirm("Delete this project and ALL its tasks?")) return;
    try { await api.delete(`/projects/${id}`); toast.success("Deleted"); navigate("/admin/projects"); }
    catch (err) { toast.error(err.response?.data?.detail || "Failed"); }
  };

  const handleDeleteTask = async (taskId) => {
    if (!confirm("Delete this task?")) return;
    try { await api.delete(`/tasks/${taskId}`); toast.success("Deleted"); load(); }
    catch (err) { toast.error(err.response?.data?.detail || "Failed"); }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try { await api.put(`/tasks/${taskId}`, { status: newStatus }); load(); }
    catch (err) { toast.error(err.response?.data?.detail || "Failed"); }
  };

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner /></div>;
  if (!project) return <EmptyState title="Project not found" />;

  const projectMembers = project.members || [];
  const availableMembers = allMembers.filter(m => !projectMembers.find(pm => pm.user_id === m.id));
  const todoTasks = tasks.filter(t => t.status === "todo");
  const inProgressTasks = tasks.filter(t => t.status === "in_progress");
  const doneTasks = tasks.filter(t => t.status === "done");

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <button onClick={() => navigate(isAdmin ? "/admin/projects" : "/member/projects")} className="mt-1 p-1.5 rounded-lg hover:bg-muted transition-colors"><ArrowLeft size={20} className="text-muted-foreground" /></button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold">{project.name}</h1>
              <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-semibold ${project.status === "active" ? "bg-success/10 text-success" : project.status === "completed" ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"}`}>{project.status}</span>
            </div>
            <p className="text-muted-foreground text-sm mt-1">{project.description || "No description"}</p>
            <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2">
              <span>Created by {project.creator_name}</span><span>•</span>
              <span className="flex items-center gap-1"><Users size={12} /> {project.member_count}</span>
              <span className="flex items-center gap-1"><ListTodo size={12} /> {tasks.length}</span>
            </div>
          </div>
        </div>
        {isAdmin && (
          <div className="flex gap-2">
            <button onClick={() => setShowEdit(!showEdit)} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-sm font-medium hover:bg-muted transition"><Edit3 size={14} /> Edit</button>
            <button onClick={handleDeleteProject} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-destructive/30 text-destructive text-sm font-medium hover:bg-destructive/10 transition"><Trash2 size={14} /> Delete</button>
          </div>
        )}
      </div>

      {showEdit && isAdmin && (
        <form onSubmit={handleUpdateProject} className="bg-card rounded-xl p-6 shadow-card border border-border animate-fade-in space-y-4">
          <h3 className="font-semibold">Edit Project</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className="text-sm font-medium block mb-1.5">Name</label><input value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} className="w-full px-4 py-2.5 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 transition" /></div>
            <div><label className="text-sm font-medium block mb-1.5">Status</label><select value={editForm.status} onChange={e => setEditForm({...editForm, status: e.target.value})} className="w-full px-4 py-2.5 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 transition"><option value="active">Active</option><option value="completed">Completed</option><option value="archived">Archived</option></select></div>
          </div>
          <div><label className="text-sm font-medium block mb-1.5">Description</label><textarea value={editForm.description} onChange={e => setEditForm({...editForm, description: e.target.value})} className="w-full px-4 py-2.5 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 transition resize-none" rows={3} /></div>
          <div className="flex gap-3">
            <button type="submit" className="gradient-primary text-white font-medium px-5 py-2 rounded-lg shadow-soft hover:opacity-95 transition">Save</button>
            <button type="button" onClick={() => setShowEdit(false)} className="px-5 py-2 rounded-lg border border-border text-muted-foreground hover:bg-muted transition">Cancel</button>
          </div>
        </form>
      )}

      {/* Members */}
      <div className="bg-card rounded-xl shadow-card border border-border">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <h3 className="font-semibold flex items-center gap-2"><Users size={16} /> Team ({projectMembers.length})</h3>
          {isAdmin && <button onClick={() => setShowAddMember(!showAddMember)} className="text-sm text-primary font-medium hover:underline flex items-center gap-1"><UserPlus size={14} /> Add</button>}
        </div>
        {showAddMember && isAdmin && (
          <div className="px-5 py-4 border-b border-border bg-muted/30 flex flex-wrap gap-3 items-end animate-fade-in">
            <div className="flex-1 min-w-[200px]">
              <select value={selectedMember} onChange={e => setSelectedMember(e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 transition">
                <option value="">Choose member...</option>
                {availableMembers.map(m => <option key={m.id} value={m.id}>{m.name} ({m.email})</option>)}
              </select>
            </div>
            <button onClick={handleAddMember} className="gradient-primary text-white font-medium px-5 py-2.5 rounded-lg shadow-soft hover:opacity-95 transition">Add</button>
          </div>
        )}
        {projectMembers.length > 0 ? (
          <div className="divide-y divide-border">{projectMembers.map(m => (
            <div key={m.id} className="px-5 py-3 flex items-center justify-between hover:bg-muted/30 transition-colors">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full gradient-primary flex items-center justify-center text-white text-xs font-semibold">{m.user_name.split(" ").map(n => n[0]).slice(0,2).join("").toUpperCase()}</div>
                <div><p className="text-sm font-medium">{m.user_name}</p><p className="text-xs text-muted-foreground">{m.user_email}</p></div>
              </div>
              {isAdmin && <button onClick={() => handleRemoveMember(m.user_id)} className="text-xs text-destructive hover:underline">Remove</button>}
            </div>
          ))}</div>
        ) : <div className="px-5 py-6 text-center text-sm text-muted-foreground">No members added yet.</div>}
      </div>

      {/* Tasks */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-lg">Tasks ({tasks.length})</h3>
          {isAdmin && <button onClick={() => setShowAddTask(!showAddTask)} className="inline-flex items-center gap-2 gradient-primary text-white px-4 py-2 rounded-lg font-medium shadow-soft hover:opacity-95 transition text-sm"><Plus size={16} /> Add Task</button>}
        </div>

        {showAddTask && isAdmin && (
          <form onSubmit={handleCreateTask} className="bg-card rounded-xl p-6 shadow-card border border-border animate-fade-in space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2"><label className="text-sm font-medium block mb-1.5">Title *</label><input value={taskForm.title} onChange={e => setTaskForm({...taskForm, title: e.target.value})} className="w-full px-4 py-2.5 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 transition" placeholder="Task title..." /></div>
              <div className="sm:col-span-2"><label className="text-sm font-medium block mb-1.5">Description</label><textarea value={taskForm.description} onChange={e => setTaskForm({...taskForm, description: e.target.value})} className="w-full px-4 py-2.5 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 transition resize-none" rows={2} /></div>
              <div><label className="text-sm font-medium block mb-1.5">Assign To</label><select value={taskForm.assigned_to} onChange={e => setTaskForm({...taskForm, assigned_to: e.target.value})} className="w-full px-4 py-2.5 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 transition"><option value="">Unassigned</option>{projectMembers.map(m => <option key={m.user_id} value={m.user_id}>{m.user_name}</option>)}</select></div>
              <div><label className="text-sm font-medium block mb-1.5">Priority</label><select value={taskForm.priority} onChange={e => setTaskForm({...taskForm, priority: e.target.value})} className="w-full px-4 py-2.5 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 transition"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select></div>
              <div><label className="text-sm font-medium block mb-1.5">Due Date & Time</label><input type="datetime-local" value={taskForm.due_date} onChange={e => setTaskForm({...taskForm, due_date: e.target.value})} className="w-full px-4 py-2.5 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 transition" /></div>
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={creating} className="gradient-primary text-white font-medium px-5 py-2 rounded-lg shadow-soft hover:opacity-95 transition disabled:opacity-60 flex items-center gap-2">{creating && <Loader2 className="h-4 w-4 animate-spin" />} Create</button>
              <button type="button" onClick={() => setShowAddTask(false)} className="px-5 py-2 rounded-lg border border-border text-muted-foreground hover:bg-muted transition">Cancel</button>
            </div>
          </form>
        )}

        {tasks.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <TaskColumn title="To Do" tasks={todoTasks} onStatusChange={handleStatusChange} onDelete={isAdmin ? handleDeleteTask : null} color="border-t-muted-foreground" />
            <TaskColumn title="In Progress" tasks={inProgressTasks} onStatusChange={handleStatusChange} onDelete={isAdmin ? handleDeleteTask : null} color="border-t-warning" />
            <TaskColumn title="Done" tasks={doneTasks} onStatusChange={handleStatusChange} onDelete={isAdmin ? handleDeleteTask : null} color="border-t-success" />
          </div>
        ) : <div className="bg-card rounded-xl border border-border"><EmptyState title="No tasks yet" /></div>}
      </div>
    </div>
  );
};

const TaskColumn = ({ title, tasks, onStatusChange, onDelete, color }) => (
  <div className={`bg-card rounded-xl shadow-card border border-border border-t-4 ${color}`}>
    <div className="px-4 py-3 border-b border-border"><h4 className="font-semibold text-sm flex items-center gap-2">{title} <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{tasks.length}</span></h4></div>
    <div className="p-3 space-y-2 max-h-[500px] overflow-y-auto">
      {tasks.length === 0 ? <p className="text-xs text-muted-foreground text-center py-4">No tasks</p> : tasks.map(t => (
        <div key={t.id} className="bg-background rounded-lg p-3 border border-border hover:shadow-sm transition-shadow">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h5 className="text-sm font-medium leading-tight">{t.title}</h5>
            {onDelete && <button onClick={() => onDelete(t.id)} className="text-muted-foreground hover:text-destructive transition-colors flex-shrink-0"><Trash2 size={12} /></button>}
          </div>
          {t.description && <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{t.description}</p>}
          <div className="flex items-center gap-2 mb-2">
            <PriorityBadge priority={t.priority} />
            {t.due_date && <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${new Date(t.due_date) < new Date() && t.status !== "done" ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground"}`}>{new Date(t.due_date).toLocaleString(undefined, {dateStyle: 'medium', timeStyle: 'short'})}</span>}
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-muted-foreground">{t.assignee_name || "Unassigned"}</span>
            <select value={t.status} onChange={e => onStatusChange(t.id, e.target.value)} className="text-[10px] px-2 py-0.5 rounded border border-border bg-background focus:outline-none cursor-pointer">
              <option value="todo">To Do</option><option value="in_progress">In Progress</option><option value="done">Done</option>
            </select>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default ProjectDetail;
