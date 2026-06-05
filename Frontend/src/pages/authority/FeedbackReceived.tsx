import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Star, CheckCircle, XCircle } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { apiFetch, ComplaintRecord } from "@/lib/utils";

const FeedbackReceived: React.FC = () => {
  const { user } = useAuth();
  const [complaintsWithFeedback, setComplaintsWithFeedback] = React.useState<ComplaintRecord[]>([]);

  React.useEffect(() => {
    if (!user) return;
    apiFetch<{ complaints: ComplaintRecord[] }>(`/api/complaints?role=authority&userId=${user.id}`, {}, user)
      .then((data) => setComplaintsWithFeedback(data.complaints.filter((complaint) => complaint.feedback)));
  }, [user]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">Feedback Received</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Citizen evaluations on resolved complaints</p>
      </div>

      {complaintsWithFeedback.length === 0 ? (
        <Card className="glass-card">
          <CardContent className="p-8 text-center text-muted-foreground text-sm">No feedback received yet.</CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {complaintsWithFeedback.map((c, i) => (
            <motion.div key={c.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="glass-card">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <p className="text-xs font-mono text-muted-foreground">{c.id}</p>
                      <h3 className="font-medium text-foreground">{c.title}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">By {c.citizenName} · {new Date(c.feedback!.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {c.feedback!.completionStatus === "completed" ? (
                        <span className="flex items-center gap-1 text-xs font-medium text-success"><CheckCircle className="w-4 h-4" /> Completed</span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs font-medium text-destructive"><XCircle className="w-4 h-4" /> Not Complete</span>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                        <p className="text-xs text-muted-foreground mb-1">Quality Rating</p>
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                          <Star key={s} className={cn("w-4 h-4", s <= c.feedback!.rating ? "fill-warning text-warning" : "text-muted-foreground/20")} />
                        ))}
                        </div>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Work Done</p>
                      <p className="text-sm font-bold text-foreground">{c.feedback!.completionPercentage}%</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Comments</p>
                      <p className="text-sm text-foreground/80">{c.feedback!.comment || "—"}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FeedbackReceived;
