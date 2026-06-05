import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { Star, Upload, ArrowLeft, CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { apiFetch, ComplaintRecord, getErrorMessage } from "@/lib/utils";

const FeedbackForm: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [complaint, setComplaint] = React.useState<ComplaintRecord | null>(null);

  const [workCompleted, setWorkCompleted] = useState<boolean | null>(null);
  const [rating, setRating] = useState(0);
  const [percentDone, setPercentDone] = useState([50]);
  const [comments, setComments] = useState("");
  const [image, setImage] = useState("");
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (!id || !user) return;
    apiFetch<{ complaint: ComplaintRecord }>(`/api/complaints/${id}`, {}, user)
      .then((data) => setComplaint(data.complaint));
  }, [id, user]);

  if (!complaint || complaint.status !== "resolved") {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-heading font-bold text-foreground">Feedback not available</h2>
        <p className="text-muted-foreground text-sm mt-2">Feedback can only be submitted for resolved complaints.</p>
        <Link to="/citizen/complaints" className="text-primary hover:underline text-sm mt-4 block">Back to complaints</Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (workCompleted === null) { toast({ title: "Error", description: "Please indicate if work was completed", variant: "destructive" }); return; }
    if (rating === 0) { toast({ title: "Error", description: "Please provide a quality rating", variant: "destructive" }); return; }
    setLoading(true);
    try {
      await apiFetch("/api/feedback", {
        method: "POST",
        body: JSON.stringify({
          complaintId: id,
          userId: user?.id,
          rating,
          comment: comments,
          completionPercentage: percentDone[0],
          completionStatus: workCompleted ? "completed" : "not_completed",
          image,
        }),
      }, user);
      toast({ title: "Feedback Submitted", description: "Thank you for your work evaluation feedback." });
      navigate(`/citizen/complaints/${id}`);
    } catch (error: unknown) {
      toast({ title: "Feedback failed", description: getErrorMessage(error), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link to={`/citizen/complaints/${id}`} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to complaint
      </Link>

      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">Work Evaluation Feedback</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Complaint: {complaint.title} ({complaint.id})</p>
      </div>

      <Card className="glass-card">
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Work Completed */}
            <div>
              <Label>Was the work completed?</Label>
              <div className="flex gap-3 mt-2">
                {[true, false].map((val) => (
                  <button
                    key={String(val)}
                    type="button"
                    onClick={() => setWorkCompleted(val)}
                    className={cn(
                      "flex-1 py-3 rounded-lg border text-sm font-medium transition-all",
                      workCompleted === val
                        ? val ? "border-success bg-success/10 text-success" : "border-destructive bg-destructive/10 text-destructive"
                        : "border-border text-muted-foreground hover:border-primary/40"
                    )}
                  >
                    {val ? "Yes" : "No"}
                  </button>
                ))}
              </div>
            </div>

            {/* Quality Rating */}
            <div>
              <Label>Work Quality Rating</Label>
              <div className="flex gap-1.5 mt-2">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button key={s} type="button" onClick={() => setRating(s)} className="p-1">
                    <Star className={cn("w-7 h-7 transition-colors", s <= rating ? "fill-warning text-warning" : "text-muted-foreground/30")} />
                  </button>
                ))}
              </div>
            </div>

            {/* Percentage */}
            <div>
              <Label>Percentage of Work Done: {percentDone[0]}%</Label>
              <Slider value={percentDone} onValueChange={setPercentDone} max={100} step={5} className="mt-3" />
            </div>

            {/* Comments */}
            <div>
              <Label htmlFor="comments">Additional Comments</Label>
              <Textarea id="comments" value={comments} onChange={(e) => setComments(e.target.value)} placeholder="Share your observations..." className="mt-1.5 min-h-[100px]" />
            </div>

            {/* Image upload */}
            <div>
              <Label>Upload Proof Image (optional)</Label>
              <label className="mt-1.5 border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary/40 transition-colors cursor-pointer block">
                <Upload className="w-6 h-6 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Click or drag image to upload</p>
                <input type="file" accept="image/*" className="hidden" onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onloadend = () => setImage(String(reader.result || ""));
                  reader.readAsDataURL(file);
                }} />
              </label>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Submitting..." : (
                <><CheckCircle className="w-4 h-4 mr-2" /> Submit Feedback</>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default FeedbackForm;
