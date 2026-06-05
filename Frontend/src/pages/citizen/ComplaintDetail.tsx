import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { StatusBadge, PriorityBadge } from "@/components/shared/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ArrowLeft, MapPin, Calendar, User, Building, Brain, Clock, Star, Upload, CheckCircle, MessageSquare } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { apiFetch, ComplaintFeedback, ComplaintRecord, getErrorMessage } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";

const ComplaintDetail: React.FC = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [complaint, setComplaint] = React.useState<ComplaintRecord | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    if (!id || !user) return;
    apiFetch<{ complaint: ComplaintRecord }>(`/api/complaints/${id}`, {}, user)
      .then((data) => setComplaint(data.complaint))
      .finally(() => setLoading(false));
  }, [id, user]);

  if (loading) {
    return <div className="py-20 text-center text-muted-foreground">Loading complaint...</div>;
  }

  if (!complaint) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-heading font-bold text-foreground">Complaint not found</h2>
        <Link to="/citizen/complaints" className="text-primary hover:underline text-sm mt-2 block">Back to complaints</Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link to="/citizen/complaints" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to complaints
      </Link>

      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-mono text-muted-foreground">{complaint._id.slice(-6)}</span>
            <StatusBadge status={complaint.status} />
            <PriorityBadge priority={complaint.priority} />
          </div>
          <h1 className="text-xl font-heading font-bold text-foreground">{complaint.title}</h1>
        </div>
        {complaint.status === "resolved" && !complaint.feedback && (
          <Link to={`/citizen/complaints/${complaint._id}/feedback`}>
            <Button variant="outline" size="sm">
              <Star className="w-4 h-4 mr-1" /> Give Feedback
            </Button>
          </Link>
        )}
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card className="glass-card md:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-heading">Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-foreground/80">{complaint.description}</p>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground"><MapPin className="w-4 h-4" />{complaint.location}</div>
              <div className="flex items-center gap-2 text-muted-foreground"><Calendar className="w-4 h-4" />{new Date(complaint.createdAt).toLocaleDateString()}</div>
              <div className="flex items-center gap-2 text-muted-foreground"><Building className="w-4 h-4" />{complaint.assignedDept || "Pending"}</div>
              <div className="flex items-center gap-2 text-muted-foreground"><User className="w-4 h-4" />{complaint.assignedTo || "Unassigned"}</div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-heading flex items-center gap-2">
              <Brain className="w-4 h-4 text-primary" /> AI Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-xs text-muted-foreground">Classification</p>
              <p className="text-sm font-medium text-foreground">{complaint.aiClassification || complaint.category}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Urgency Score</p>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className={cn("h-full rounded-full", (complaint.aiUrgencyScore || 0) > 7 ? "bg-destructive" : (complaint.aiUrgencyScore || 0) > 4 ? "bg-warning" : "bg-success")}
                    style={{ width: `${((complaint.aiUrgencyScore || 0) / 10) * 100}%` }}
                  />
                </div>
                <span className="text-sm font-bold text-foreground">{complaint.aiUrgencyScore || 0}</span>
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Sentiment</p>
              <p className="text-sm font-medium text-foreground">{complaint.aiSentiment || "Neutral"}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {complaint.timeline && (
        <Card className="glass-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-heading flex items-center gap-2">
              <Clock className="w-4 h-4" /> Timeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {complaint.timeline.map((evt, i) => (
                <motion.div
                  key={evt._id || `${evt.action}-${i}`}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="flex gap-3"
                >
                  <div className="flex flex-col items-center">
                    <div className="w-2.5 h-2.5 rounded-full bg-primary mt-1.5" />
                    {i < complaint.timeline!.length - 1 && <div className="w-px flex-1 bg-border mt-1" />}
                  </div>
                  <div className="pb-4">
                    <p className="text-sm font-medium text-foreground">{evt.action}</p>
                    <p className="text-xs text-muted-foreground">{evt.actor} · {new Date(evt.timestamp).toLocaleString()}</p>
                    {evt.note && <p className="text-xs text-foreground/70 mt-1 bg-muted/50 px-2 py-1 rounded">{evt.note}</p>}
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* ─── Feedback Panel ─── */}
      {complaint.status === "resolved" && <FeedbackPanel complaintId={complaint._id} existingFeedback={complaint.feedback} onSubmitted={(feedback) => setComplaint({ ...complaint, feedback })} />}
    </div>
  );
};

/* ─── Inline Feedback Panel Component ─── */
type CompletionStatus = "completed" | "partially" | "not_completed";

const STATUS_OPTIONS: { value: CompletionStatus; label: string; color: string }[] = [
  { value: "completed", label: "Completed", color: "border-success bg-success/10 text-success" },
  { value: "partially", label: "Partially Completed", color: "border-warning bg-warning/10 text-warning" },
  { value: "not_completed", label: "Not Completed", color: "border-destructive bg-destructive/10 text-destructive" },
];

const FeedbackPanel: React.FC<{ complaintId: string; existingFeedback?: ComplaintFeedback | null; onSubmitted: (feedback: ComplaintFeedback) => void }> = ({ complaintId, existingFeedback, onSubmitted }) => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState<CompletionStatus | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState<ComplaintFeedback | null>(existingFeedback || null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(String(reader.result || ""));
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    if (!status) { toast({ title: "Error", description: "Please select work completion status", variant: "destructive" }); return; }
    if (rating === 0) { toast({ title: "Error", description: "Please provide a rating", variant: "destructive" }); return; }
    setLoading(true);
    try {
      const data = await apiFetch<{ feedback: ComplaintFeedback }>("/api/feedback", {
        method: "POST",
        body: JSON.stringify({
          complaintId,
          userId: user?.id,
          rating,
          comment,
          completionPercentage: status === "completed" ? 100 : status === "partially" ? 50 : 0,
          completionStatus: status,
          image: imagePreview || "",
        }),
      }, user);
      setSubmitted(data.feedback);
      onSubmitted(data.feedback);
      toast({ title: "Feedback Submitted", description: "Thank you for your work evaluation." });
    } catch (error: unknown) {
      toast({ title: "Submission failed", description: getErrorMessage(error), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="glass-card border-success/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-heading flex items-center gap-2 text-success">
              <CheckCircle className="w-4 h-4" /> Feedback Submitted
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className={cn("w-4 h-4", s <= submitted.rating ? "fill-warning text-warning" : "text-muted-foreground/30")} />
                ))}
              </div>
              <span className={cn("text-xs px-2 py-0.5 rounded-full border font-medium",
                STATUS_OPTIONS.find((o) => o.value === submitted.completionStatus)?.color
              )}>
                {STATUS_OPTIONS.find((o) => o.value === submitted.completionStatus)?.label}
              </span>
            </div>
            {submitted.comment && <p className="text-sm text-foreground/80">{submitted.comment}</p>}
            {submitted.image && (
              <img src={submitted.image} alt="Proof" className="w-32 h-32 object-cover rounded-lg border border-border" />
            )}
            <p className="text-xs text-muted-foreground">{new Date(submitted.createdAt).toLocaleString()}</p>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="glass-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-heading flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-primary" /> Work Evaluation Feedback
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Completion Status */}
          <div>
            <Label className="text-xs">Work Completion Status</Label>
            <div className="flex gap-2 mt-2">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setStatus(opt.value)}
                  className={cn(
                    "flex-1 py-2.5 rounded-lg border text-xs font-medium transition-all",
                    status === opt.value ? opt.color : "border-border text-muted-foreground hover:border-primary/40"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Star Rating */}
          <div>
            <Label className="text-xs">Quality Rating</Label>
            <div className="flex gap-1 mt-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <button key={s} type="button" onClick={() => setRating(s)} className="p-0.5">
                  <Star className={cn("w-6 h-6 transition-colors", s <= rating ? "fill-warning text-warning" : "text-muted-foreground/30")} />
                </button>
              ))}
            </div>
          </div>

          {/* Comment */}
          <div>
            <Label htmlFor="fb-comment" className="text-xs">Comments (optional)</Label>
            <Textarea
              id="fb-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your observations about the work done..."
              className="mt-1.5 min-h-[80px]"
            />
          </div>

          {/* Image Upload */}
          <div>
            <Label className="text-xs">Upload Proof Image (optional)</Label>
            <label className="mt-1.5 flex items-center justify-center gap-2 border-2 border-dashed border-border rounded-lg p-4 hover:border-primary/40 transition-colors cursor-pointer">
              <Upload className="w-5 h-5 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Click to upload</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
            </label>
            {imagePreview && (
              <img src={imagePreview} alt="Preview" className="mt-2 w-24 h-24 object-cover rounded-lg border border-border" />
            )}
          </div>

          <Button onClick={handleSubmit} className="w-full" disabled={loading}>
            {loading ? "Submitting..." : <><CheckCircle className="w-4 h-4 mr-2" /> Submit Feedback</>}
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default ComplaintDetail;
