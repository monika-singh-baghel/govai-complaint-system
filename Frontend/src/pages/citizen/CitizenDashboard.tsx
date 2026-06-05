import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { motion } from "framer-motion";
import { PlusCircle, FileText, AlertTriangle, CheckCircle, Clock, ArrowRight, Brain } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { apiFetch, ComplaintRecord } from "@/lib/utils";

const CitizenDashboard: React.FC = () => {
  const { user } = useAuth();
  const [myComplaints, setMyComplaints] = React.useState<ComplaintRecord[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!user) return;
    apiFetch<{ complaints: ComplaintRecord[] }>(`/api/complaints/my/${user.id}`, {}, user)
      .then((data) => setMyComplaints(data.complaints))
      .finally(() => setLoading(false));
  }, [user]);

  const active = myComplaints.filter((c) => c.status !== "resolved");
  const resolved = myComplaints.filter((c) => c.status === "resolved");

  const stats = [
    { label: "Total Complaints", value: myComplaints.length, icon: FileText, color: "text-primary" },
    { label: "Active", value: active.length, icon: Clock, color: "text-warning" },
    { label: "High Priority", value: myComplaints.filter((c) => c.priority === "critical" || c.priority === "high").length, icon: AlertTriangle, color: "text-destructive" },
    { label: "Resolved", value: resolved.length, icon: CheckCircle, color: "text-success" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading font-bold text-foreground">
            Welcome, {user?.name?.split(" ")[0]}
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">Track and manage your complaints</p>
        </div>
        <Link to="/citizen/new">
          <Button>
            <PlusCircle className="w-4 h-4 mr-2" />
            New Complaint
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="glass-card">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <s.icon className={`w-5 h-5 ${s.color}`} />
                </div>
                <p className="text-2xl font-heading font-bold text-foreground">{s.value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card className="glass-card">
        <CardContent className="p-0">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h2 className="font-heading font-semibold text-foreground">Recent Complaints</h2>
            <Link to="/citizen/complaints" className="text-sm text-primary hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-border">
            {!loading && myComplaints.length === 0 && (
              <div className="p-6 text-sm text-muted-foreground">No complaints filed yet.</div>
            )}
            {myComplaints.slice(0, 3).map((c) => (
              <Link
                key={c._id}
                to={`/citizen/complaints/${c._id}`}
                className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-sm text-foreground truncate">{c.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{c._id.slice(-6)} · {c.category}</p>
                </div>
                <div className="flex items-center gap-3 ml-4">
                  {c.aiUrgencyScore && (
                    <div className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground">
                      <Brain className="w-3.5 h-3.5" />
                      {c.aiUrgencyScore}
                    </div>
                  )}
                  <StatusBadge status={c.status} />
                </div>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CitizenDashboard;
