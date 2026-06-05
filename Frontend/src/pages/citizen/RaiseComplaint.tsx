import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CATEGORIES, DEPARTMENT_CATEGORY_MAP } from "@/data/mockData";
import { motion } from "framer-motion";
import { Send, MapPin, Upload, Image, Brain } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { apiFetch, getErrorMessage } from "@/lib/utils";

const AI_IMAGE_ANALYSIS: Record<string, string> = {
  "Roads & Infrastructure": "AI detected: Road surface damage / pothole. Routing to Public Works.",
  "Water Supply": "AI detected: Water infrastructure issue. Routing to Water Board.",
  "Electricity": "AI detected: Electrical infrastructure issue. Routing to Electricity Board.",
  "Sanitation": "AI detected: Waste/sanitation issue. Routing to Sanitation Dept.",
  "Environment": "AI detected: Environmental concern. Routing to Environment Dept.",
};

const RaiseComplaint: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [imageUploaded, setImageUploaded] = useState(false);
  const [image, setImage] = useState("");
  const [aiAnalysis, setAiAnalysis] = useState("");

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setImage(String(reader.result || ""));
      setImageUploaded(true);
      const analysis = AI_IMAGE_ANALYSIS[category] || "AI analysis: Image processed. Category confirmed.";
      setAiAnalysis(analysis);
    };
    reader.readAsDataURL(file);
  };

  const handleCategoryChange = (val: string) => {
    setCategory(val);
    if (imageUploaded) {
      const analysis = AI_IMAGE_ANALYSIS[val] || "AI analysis: Image processed. Category confirmed.";
      setAiAnalysis(analysis);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUploaded) {
      toast({ title: "Image Required", description: "Please upload a photo as proof for your complaint.", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const dept = DEPARTMENT_CATEGORY_MAP[category] || "Public Works";
      await apiFetch("/api/complaints/create", {
        method: "POST",
        body: JSON.stringify({
          title,
          description,
          category,
          location,
          image,
          userId: user?.id,
        }),
      }, user);
      toast({
        title: "Complaint Submitted",
        description: `AI classified and routed to ${dept}. Tracking number generated.`,
      });
      navigate("/citizen/complaints");
    } catch (error: unknown) {
      toast({ title: "Submission failed", description: getErrorMessage(error), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">Raise a Complaint</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Describe your issue and upload a photo for AI-assisted routing</p>
      </div>

      <Card className="glass-card">
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Brief summary of your complaint" className="mt-1.5" required />
            </div>

            <div>
              <Label htmlFor="category">Category</Label>
              <Select value={category} onValueChange={handleCategoryChange} required>
                <SelectTrigger className="mt-1.5">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {category && (
                <p className="text-xs text-muted-foreground mt-1">
                  Department: {DEPARTMENT_CATEGORY_MAP[category] || "Public Works"}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Provide detailed description..." className="mt-1.5 min-h-[120px]" required />
            </div>

            <div>
              <Label htmlFor="location">Location</Label>
              <div className="relative mt-1.5">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input id="location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Area, sector, landmark..." className="pl-10" required />
              </div>
            </div>

            {/* Required image upload */}
            <div>
              <Label>Photo Evidence <span className="text-destructive">*</span></Label>
              <div
                className={`mt-1.5 border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer ${
                  imageUploaded ? "border-success/40 bg-success/5" : "border-border hover:border-primary/40"
                }`}
              >
                <input type="file" accept="image/*" className="hidden" id="complaint-image" onChange={handleImageUpload} />
                <label htmlFor="complaint-image" className="cursor-pointer block">
                {imageUploaded ? (
                  <>
                    <Image className="w-6 h-6 text-success mx-auto mb-2" />
                    <p className="text-sm text-success font-medium">Image uploaded successfully</p>
                  </>
                ) : (
                  <>
                    <Upload className="w-6 h-6 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Click to upload photo proof (required)</p>
                    <p className="text-xs text-muted-foreground/60 mt-1">JPG, PNG up to 10MB</p>
                  </>
                )}
                </label>
              </div>
            </div>

            {/* AI Analysis */}
            {aiAnalysis && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                <div className="flex items-center gap-2 mb-1">
                  <Brain className="w-4 h-4 text-primary" />
                  <span className="text-xs font-semibold text-primary">AI Image Analysis (Simulated)</span>
                </div>
                <p className="text-sm text-foreground/80">{aiAnalysis}</p>
              </motion.div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Submitting..." : (
                <><Send className="w-4 h-4 mr-2" /> Submit Complaint</>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default RaiseComplaint;
