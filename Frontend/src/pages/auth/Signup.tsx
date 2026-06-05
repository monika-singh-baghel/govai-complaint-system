import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, ArrowRight, Eye, EyeOff, ArrowLeft, Users, Building } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { DEPARTMENTS } from "@/data/mockData";
import { useToast } from "@/hooks/use-toast";
import { getErrorMessage, getRoleHomePath } from "@/lib/utils";

type Role = "citizen" | "authority" | null;

const ROLE_CARDS = [
  {
    role: "citizen" as const,
    icon: Users,
    title: "Citizen",
    description: "Submit and track civic complaints, provide feedback, and stay informed.",
    borderColor: "border-info/40 hover:border-info",
    iconBg: "bg-info/10",
    iconColor: "text-info",
    selectedBg: "bg-info/5 border-info shadow-lg shadow-info/10",
  },
  {
    role: "authority" as const,
    icon: Building,
    title: "Authority",
    description: "Manage assigned complaints, update statuses, and serve your department.",
    borderColor: "border-primary/40 hover:border-primary",
    iconBg: "bg-primary/10",
    iconColor: "text-primary",
    selectedBg: "bg-primary/5 border-primary shadow-lg shadow-primary/10",
  },
];

const Signup: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [selectedRole, setSelectedRole] = useState<Role>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [dept, setDept] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPw, setShowPw] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;
    setError("");
    if (selectedRole === "authority" && !dept) { setError("Please select a department"); return; }
    if (password !== confirm) { setError("Passwords do not match"); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters"); return; }
    setLoading(true);
    try {
      await register(name, email, password, selectedRole, selectedRole === "authority" ? dept : undefined);
      navigate(getRoleHomePath(selectedRole), { replace: true });
    } catch (error: unknown) {
      const message = getErrorMessage(error);
      if (message === "AUTHORITY_PENDING") {
        toast({ title: "Registration Submitted", description: "Your authority account is pending admin approval." });
        navigate("/login", { replace: true });
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" /> Back to Home
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
              <Shield className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-heading font-bold text-foreground">GovAI</span>
          </div>
          <ThemeToggle />
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <h1 className="text-3xl font-heading font-bold text-foreground mb-2">Create an Account</h1>
          <p className="text-muted-foreground">
            {selectedRole ? `Signing up as ${selectedRole === "citizen" ? "Citizen" : "Authority"}` : "Choose your role to get started"}
          </p>
        </motion.div>

        <AnimatePresence mode="wait">
          {!selectedRole ? (
            /* ─── STEP 1: Role Selection ─── */
            <motion.div
              key="role-select"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="grid sm:grid-cols-2 gap-6 max-w-2xl mx-auto"
            >
              {ROLE_CARDS.map((card) => (
                <motion.button
                  key={card.role}
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedRole(card.role)}
                  className={`p-8 rounded-2xl border-2 bg-card glass-card text-left transition-all duration-300 ${card.borderColor}`}
                >
                  <div className={`w-14 h-14 rounded-xl ${card.iconBg} flex items-center justify-center mb-5`}>
                    <card.icon className={`w-7 h-7 ${card.iconColor}`} />
                  </div>
                  <h2 className="text-xl font-heading font-bold text-foreground mb-2">{card.title}</h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">{card.description}</p>
                  <div className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-primary">
                    Select <ArrowRight className="w-4 h-4" />
                  </div>
                </motion.button>
              ))}

              <div className="sm:col-span-2 text-center mt-4">
                <p className="text-sm text-muted-foreground">
                  Admin accounts are managed internally.
                </p>
              </div>
            </motion.div>
          ) : (
            /* ─── STEP 2: Signup Form ─── */
            <motion.div
              key="signup-form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="max-w-md mx-auto"
            >
              <button
                type="button"
                onClick={() => { setSelectedRole(null); setError(""); }}
                className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
              >
                <ArrowLeft className="w-4 h-4" /> Back to role selection
              </button>

              <div className={`p-6 rounded-2xl border bg-card glass-card ${selectedRole === "citizen" ? "border-info/30" : "border-primary/30"}`}>
                <div className="flex items-center gap-3 mb-5">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${selectedRole === "citizen" ? "bg-info/10" : "bg-primary/10"}`}>
                    {selectedRole === "citizen" ? <Users className="w-5 h-5 text-info" /> : <Building className="w-5 h-5 text-primary" />}
                  </div>
                  <div>
                    <h2 className="font-heading font-bold text-foreground">{selectedRole === "citizen" ? "Citizen" : "Authority"} Signup</h2>
                    <p className="text-xs text-muted-foreground">
                      {selectedRole === "citizen" ? "Submit and track complaints" : "Requires admin approval"}
                    </p>
                  </div>
                </div>

                {error && <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-3.5">
                  <div>
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" className="mt-1" required />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" className="mt-1" required />
                  </div>

                  {selectedRole === "authority" && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} transition={{ duration: 0.2 }}>
                      <Label htmlFor="dept">Department</Label>
                      <Select value={dept} onValueChange={setDept}>
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Select department" />
                        </SelectTrigger>
                        <SelectContent>
                          {DEPARTMENTS.map((d) => (
                            <SelectItem key={d} value={d}>{d}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </motion.div>
                  )}

                  <div>
                    <Label htmlFor="pw">Password</Label>
                    <div className="relative mt-1">
                      <Input id="pw" type={showPw ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
                      <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                        {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="confirm">Confirm Password</Label>
                    <Input id="confirm" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="••••••••" className="mt-1" required />
                  </div>

                  <div className="p-2.5 rounded-lg bg-muted/50 text-xs text-muted-foreground flex items-center gap-2">
                    <Shield className="w-3.5 h-3.5 shrink-0" />
                    Role: <span className="font-semibold text-foreground capitalize">{selectedRole}</span> (auto-assigned)
                  </div>

                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? "Creating..." : `Sign Up as ${selectedRole === "citizen" ? "Citizen" : "Authority"}`}
                    {!loading && <ArrowRight className="w-4 h-4 ml-2" />}
                  </Button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link to="/login" className="text-primary hover:underline font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
