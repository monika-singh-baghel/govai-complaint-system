import React, { useState } from "react";
import { StatusBadge, PriorityBadge } from "@/components/shared/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { motion } from "framer-motion";
import { ClipboardList, Clock, AlertTriangle, CheckCircle, MapPin, Brain, Calendar } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { apiFetch, ComplaintRecord, getErrorMessage } from "@/lib/utils";

const AuthorityDashboard: React.FC = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [assigned, setAssigned] = useState<ComplaintRecord[]>([]);
  const [updateDialog, setUpdateDialog] = useState<string | null>(null);
  const [nextStatus, setNextStatus] = useState("in_progress");
  const [note, setNote] = useState("");
  const [proofImage, setProofImage] = useState("");

  const loadAssigned = React.useCallback(() => {
    if (!user) return;
    apiFetch<{ complaints: ComplaintRecord[] }>(`/api/complaints?role=authority&userId=${user.id}`, {}, user)
      .then((data) => setAssigned(data.complaints));
  }, [user]);

  React.useEffect(() => {
    loadAssigned();
  }, [loadAssigned]);

  const stats = [
    { label: "Assigned", value: assigned.length, icon: ClipboardList, color: "text-primary" },
    { label: "In Progress", value: assigned.filter((c) => c.status === "in_progress").length, icon: Clock, color: "text-warning" },
    { label: "Resolved", value: assigned.filter((c) => c.status === "resolved").length, icon: CheckCircle, color: "text-success" },
  ];

  const handleStatusUpdate = async (complaintId: string) => {
    try {
      await apiFetch(`/api/complaints/status/${complaintId}`, {
        method: "PUT",
        body: JSON.stringify({
          status: nextStatus,
          proofImage,
          note,
          actorName: user?.name,
        }),
      }, user);
      toast({ title: "Status Updated", description: "Complaint status has been updated successfully." });
      setUpdateDialog(null);
      setNextStatus("in_progress");
      setNote("");
      setProofImage("");
      loadAssigned();
    } catch (error: unknown) {
      toast({ title: "Update failed", description: getErrorMessage(error), variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">Authority Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Manage assigned complaints and track SLAs</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="glass-card">
              <CardContent className="p-4">
                <s.icon className={`w-5 h-5 ${s.color} mb-2`} />
                <p className="text-2xl font-heading font-bold text-foreground">{s.value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card className="glass-card">
        <CardHeader className="pb-3">
          <CardTitle className="font-heading text-sm">Assigned Complaints</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {assigned.map((c) => {
              const isOverdue = false;
              return (
                <div key={c.id} className="p-4 hover:bg-muted/30 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="text-xs font-mono text-muted-foreground">{c.id}</span>
                        <StatusBadge status={c.status} />
                        <PriorityBadge priority={c.priority} />
                        {isOverdue && (
                          <span className="text-xs font-medium text-destructive flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" /> SLA Breached
                          </span>
                        )}
                      </div>
                      <h3 className="font-medium text-foreground text-sm">{c.title}</h3>
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground flex-wrap">
                        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{c.location}</span>
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />Updated: {new Date(c.updatedAt).toLocaleDateString()}</span>
                        {c.aiUrgencyScore && (
                          <span className="flex items-center gap-1"><Brain className="w-3 h-3" />Urgency: {c.aiUrgencyScore}</span>
                        )}
                      </div>
                    </div>
                    <Dialog open={updateDialog === c.id} onOpenChange={(open) => setUpdateDialog(open ? c.id : null)}>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm">Update</Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle className="font-heading">Update Status: {c.id}</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 pt-2">
                          <Select value={nextStatus} onValueChange={setNextStatus}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="in_progress">In Progress</SelectItem>
                              <SelectItem value="resolved">Resolved</SelectItem>
                            </SelectContent>
                          </Select>
                          <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note..." />
                          <input type="file" accept="image/*" onChange={(event) => {
                            const file = event.target.files?.[0];
                            if (!file) return;
                            const reader = new FileReader();
                            reader.onloadend = () => setProofImage(String(reader.result || ""));
                            reader.readAsDataURL(file);
                          }} />
                          <Button onClick={() => handleStatusUpdate(c._id)} className="w-full">Save Update</Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AuthorityDashboard;
