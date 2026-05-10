import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FolderKanban, Users, ListTodo } from "lucide-react";
import api from "@/api/axios";
import LoadingSpinner from "@/components/LoadingSpinner";
import EmptyState from "@/components/EmptyState";

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/projects/");
        setProjects(res.data);
      } catch { setProjects([]); } finally { setLoading(false); }
    })();
  }, []);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner /></div>;

  return (
    <div className="space-y-6 max-w-7xl">
      <div>
        <h1 className="text-2xl font-bold">My Projects</h1>
        <p className="text-muted-foreground text-sm mt-1">Projects you are a member of ({projects.length})</p>
      </div>

      {projects.length === 0 ? (
        <div className="bg-card rounded-xl border border-border">
          <EmptyState title="No projects yet" description="You haven't been added to any projects yet. Ask your admin." />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map(p => (
            <Link key={p.id} to={`/member/projects/${p.id}`} className="group">
              <div className="bg-card rounded-xl p-5 shadow-card border border-border hover:shadow-soft transition-all hover:border-primary/30 h-full flex flex-col">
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
                <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">{p.description || "No description"}</p>
                <div className="flex items-center gap-4 text-xs text-muted-foreground pt-3 border-t border-border">
                  <span className="flex items-center gap-1"><Users size={12} /> {p.member_count} members</span>
                  <span className="flex items-center gap-1"><ListTodo size={12} /> {p.task_count} tasks</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Projects;
