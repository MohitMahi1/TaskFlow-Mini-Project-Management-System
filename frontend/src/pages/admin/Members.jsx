import { useEffect, useState } from "react";
import api from "@/api/axios";
import LoadingSpinner from "@/components/LoadingSpinner";
import EmptyState from "@/components/EmptyState";
import { CheckCircle2, Clock, AlertTriangle, ListTodo } from "lucide-react";

const Members = () => {
  const [members, setMembers] = useState([]);
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [mRes, sRes] = await Promise.all([
          api.get("/dashboard/members"),
          api.get("/dashboard/member-stats"),
        ]);
        setMembers(mRes.data);
        setStats(sRes.data);
      } catch { setMembers([]); setStats([]); } finally { setLoading(false); }
    })();
  }, []);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner /></div>;

  const statsMap = {};
  stats.forEach(s => { statsMap[s.user.id] = s; });

  return (
    <div className="space-y-6 max-w-7xl">
      <div>
        <h1 className="text-2xl font-bold">Team Members</h1>
        <p className="text-muted-foreground text-sm mt-1">{members.length} total members</p>
      </div>

      {members.length === 0 ? (
        <div className="bg-card rounded-xl border border-border">
          <EmptyState title="No members yet" description="Members will appear here after they sign up." />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {members.map(m => {
            const s = statsMap[m.id] || { total_tasks: 0, tasks_done: 0, tasks_in_progress: 0, tasks_overdue: 0 };
            const pct = s.total_tasks > 0 ? Math.round((s.tasks_done / s.total_tasks) * 100) : 0;
            return (
              <div key={m.id} className="bg-card rounded-xl p-5 shadow-card border border-border hover:shadow-soft transition-all">
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-11 w-11 rounded-full gradient-primary flex items-center justify-center text-white font-semibold">
                    {m.name.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{m.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{m.email}</p>
                  </div>
                  <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-semibold ${m.role === "admin" ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"}`}>{m.role}</span>
                </div>
                {m.role === "member" && (
                  <>
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      <div className="bg-muted/50 rounded-lg p-2 text-center">
                        <p className="text-lg font-bold">{s.total_tasks}</p>
                        <p className="text-[10px] text-muted-foreground">Total Tasks</p>
                      </div>
                      <div className="bg-success/5 rounded-lg p-2 text-center">
                        <p className="text-lg font-bold text-success">{s.tasks_done}</p>
                        <p className="text-[10px] text-muted-foreground">Done</p>
                      </div>
                      <div className="bg-warning/5 rounded-lg p-2 text-center">
                        <p className="text-lg font-bold text-warning">{s.tasks_in_progress}</p>
                        <p className="text-[10px] text-muted-foreground">In Progress</p>
                      </div>
                      <div className="bg-destructive/5 rounded-lg p-2 text-center">
                        <p className="text-lg font-bold text-destructive">{s.tasks_overdue}</p>
                        <p className="text-[10px] text-muted-foreground">Overdue</p>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs text-muted-foreground mb-1">
                        <span>Completion</span><span>{pct}%</span>
                      </div>
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className="h-full gradient-primary rounded-full transition-all" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Members;
