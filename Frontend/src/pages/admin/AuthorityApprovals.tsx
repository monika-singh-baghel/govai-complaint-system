import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Shield, CheckCircle, XCircle, Clock, Building } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { apiFetch } from "@/lib/utils";

type AuthorityUser = {
  _id: string;
  name: string;
  email: string;
  department: string;
  status: "pending" | "active" | "rejected";
  createdAt: string;
};

const AuthorityApprovals: React.FC = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [requests, setRequests] = useState<AuthorityUser[]>([]);

  const loadRequests = React.useCallback(() => {
    if (!user) return;
    apiFetch<{ requests: AuthorityUser[] }>("/api/admin/authority-requests", {}, user).then((data) => setRequests(data.requests));
  }, [user]);

  React.useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleAction = async (id: string, action: "approved" | "rejected") => {
    await apiFetch("/api/admin/approve-authority", {
      method: "PUT",
      body: JSON.stringify({ userId: id, status: action }),
    }, user);
    loadRequests();
    toast({
      title: action === "approved" ? "Authority Approved" : "Authority Rejected",
      description: `The authority account has been ${action}.`,
    });
  };

  const pending = requests.filter((r) => r.status === "pending");
  const reviewed = requests.filter((r) => r.status !== "pending");

  const statusConfig: Record<string, { label: string; className: string; icon: React.ElementType }> = {
    pending: { label: "Pending", className: "bg-warning/10 text-warning border-warning/20", icon: Clock },
    active: { label: "Approved", className: "bg-success/10 text-success border-success/20", icon: CheckCircle },
    rejected: { label: "Rejected", className: "bg-destructive/10 text-destructive border-destructive/20", icon: XCircle },
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">Authority Approvals</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Review and approve authority registration requests</p>
      </div>

      {/* Pending */}
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-heading flex items-center gap-2">
            <Clock className="w-4 h-4 text-warning" /> Pending Requests ({pending.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {pending.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground text-sm">No pending requests</div>
          ) : (
            <div className="divide-y divide-border">
              {pending.map((r, i) => (
                <motion.div key={r._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-xs font-bold text-primary-foreground shrink-0">
                      {r.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-foreground text-sm">{r.name}</p>
                      <p className="text-xs text-muted-foreground">{r.email}</p>
                      <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                        <Building className="w-3 h-3" /> {r.department || "Unassigned"}
                        <span className="ml-2">Applied: {new Date(r.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button size="sm" variant="outline" className="text-destructive border-destructive/30 hover:bg-destructive/10" onClick={() => handleAction(r._id, "rejected")}>
                      <XCircle className="w-4 h-4 mr-1" /> Reject
                    </Button>
                    <Button size="sm" onClick={() => handleAction(r._id, "approved")}>
                      <CheckCircle className="w-4 h-4 mr-1" /> Approve
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reviewed */}
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-heading flex items-center gap-2">
            <Shield className="w-4 h-4" /> Review History
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {reviewed.map((r) => {
              const sc = statusConfig[r.status];
              return (
                <div key={r._id} className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground shrink-0">
                      {r.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-foreground text-sm">{r.name}</p>
                      <p className="text-xs text-muted-foreground">{r.email} · {r.department}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Latest status updated in system</p>
                    </div>
                  </div>
                  <Badge variant="outline" className={cn("text-xs", sc.className)}>{sc.label}</Badge>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AuthorityApprovals;
