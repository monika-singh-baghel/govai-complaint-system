import React from "react";
import { Link } from "react-router-dom";
import { StatusBadge, PriorityBadge } from "@/components/shared/StatusBadge";
import { Card, CardContent } from "@/components/ui/card";
import { Brain, MapPin, Calendar } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { apiFetch, ComplaintRecord } from "@/lib/utils";

const MyComplaints: React.FC = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = React.useState<ComplaintRecord[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!user) return;
    apiFetch<{ complaints: ComplaintRecord[] }>(`/api/complaints/my/${user.id}`, {}, user)
      .then((data) => setComplaints(data.complaints))
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">My Complaints</h1>
        <p className="text-muted-foreground text-sm mt-0.5">{complaints.length} complaints filed</p>
      </div>

      <div className="space-y-3">
        {!loading && complaints.length === 0 && (
          <Card className="glass-card">
            <CardContent className="p-8 text-center text-muted-foreground text-sm">No complaints submitted yet.</CardContent>
          </Card>
        )}
        {complaints.map((c, i) => (
          <motion.div key={c.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
            <Link to={`/citizen/complaints/${c._id}`}>
              <Card className="glass-card hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-mono text-muted-foreground">{c._id.slice(-6)}</span>
                        <StatusBadge status={c.status} />
                        <PriorityBadge priority={c.priority} />
                      </div>
                      <h3 className="font-medium text-foreground truncate">{c.title}</h3>
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{c.location}</span>
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(c.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    {c.aiUrgencyScore && (
                      <div className="flex flex-col items-center gap-0.5 shrink-0">
                        <Brain className="w-4 h-4 text-primary" />
                        <span className="text-xs font-bold text-foreground">{c.aiUrgencyScore}</span>
                        <span className="text-[10px] text-muted-foreground">Urgency</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default MyComplaints;
