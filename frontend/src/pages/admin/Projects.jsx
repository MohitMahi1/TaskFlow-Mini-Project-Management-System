import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Users, ListTodo, FolderKanban, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "@/api/axios";
import LoadingSpinner from "@/components/LoadingSpinner";
import EmptyState from "@/components/EmptyState";

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: "", description: "" });

  const load = async () => {
    try {
      const res = await api.get("/projects/");
      setProjects(res.data);
    } catch {
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Project name is required");
    setCreating(true);
    try {
      await api.post("/projects/", form);
      toast.success("Project created!");
      setForm({ name: "", description: "" });
      setShowCreate(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to create project");
    } finally {
      setCreating(false);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner /></div>;

  const active = projects.filter(p => p.status === "active");
  const completed = projects.filter(p => p.status === "completed");
  const archived = projects.filter(p => p.status === "archived");

  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Projects</h1>
          <p className="text-muted-foreground text-sm mt-1">{projects.length} total projects</p>
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="inline-flex items-center gap-2 gradient-primary text-white px-4 py-2.5 rounded-lg font-medium shadow-soft hover:opacity-95 transition"
        >
          <Plus size={18} /> New Project
        </button>
      </div>

      {/* Create Form */}
      {showCreate && (
        <form onSubmit={handleCreate} className="bg-card rounded-xl p-6 shadow-card border border-border animate-fade-in space-y-4">
          <h3 className="font-semibold text-lg">Create New Project</h3>
          <div>
            <label className="text-sm font-medium block mb-1.5">Project Name *</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
              placeholder="e.g. Website Redesign"
            />
          </div>
          <div>
            <label className="text-sm font-medium block mb-1.5">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-4 py-2.5 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition resize-none"
              rows={3}
              placeholder="Brief description of the project..."
            />
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={creating} className="gradient-primary text-white font-medium px-5 py-2 rounded-lg shadow-soft hover:opacity-95 transition disabled:opacity-60 flex items-center gap-2">
              {creating && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Project
            </button>
            <button type="button" onClick={() => setShowCreate(false)} className="px-5 py-2 rounded-lg border border-border text-muted-foreground hover:bg-muted transition">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Project Cards */}
      {projects.length === 0 ? (
        <div className="bg-card rounded-xl border border-border">
          <EmptyState title="No projects yet" description="Create your first project to start managing tasks." />
        </div>
      ) : (
        <>
          {active.length > 0 && (
            <div>
              <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground mb-3">Active ({active.length})</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {active.map((p) => <ProjectCard key={p.id} project={p} />)}
              </div>
            </div>
          )}
          {completed.length > 0 && (
            <div>
              <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground mb-3">Completed ({completed.length})</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {completed.map((p) => <ProjectCard key={p.id} project={p} />)}
              </div>
            </div>
          )}
          {archived.length > 0 && (
            <div>
              <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground mb-3">Archived ({archived.length})</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {archived.map((p) => <ProjectCard key={p.id} project={p} />)}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

const ProjectCard = ({ project: p }) => (
  <Link to={`/admin/projects/${p.id}`} className="group">
    <div className="bg-card rounded-xl p-5 shadow-card border border-border hover:shadow-soft transition-all hover:border-primary/30 h-full">
      <div className="flex items-start justify-between mb-2 gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-9 w-9 rounded-lg gradient-primary flex items-center justify-center flex-shrink-0">
            <FolderKanban className="h-4 w-4 text-white" />
          </div>
          <h4 className="font-semibold group-hover:text-primary transition-colors truncate">{p.name}</h4>
        </div>
        <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-semibold whitespace-nowrap ${
          p.status === "active" ? "bg-success/10 text-success" : p.status === "completed" ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"
        }`}>{p.status}</span>
      </div>
      <p className="text-sm text-muted-foreground line-clamp-2 mb-4 min-h-[40px]">{p.description || "No description"}</p>
      <div className="flex items-center gap-4 text-xs text-muted-foreground pt-3 border-t border-border">
        <span className="flex items-center gap-1"><Users size={12} /> {p.member_count} members</span>
        <span className="flex items-center gap-1"><ListTodo size={12} /> {p.task_count} tasks</span>
      </div>
    </div>
  </Link>
);

export default Projects;
