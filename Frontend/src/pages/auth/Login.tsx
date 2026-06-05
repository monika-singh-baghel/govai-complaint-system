import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth, UserRole } from "@/contexts/AuthContext";
import { motion } from "framer-motion";
import { Shield, ArrowRight, Eye, EyeOff, ArrowLeft, Users, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { cn, getErrorMessage } from "@/lib/utils";

const ROLES: { value: UserRole; label: string; icon: React.ElementType }[] = [
  { value: "citizen", label: "Citizen", icon: Users },
  { value: "authority", label: "Authority", icon: Shield },
  { value: "admin", label: "Admin", icon: BarChart3 },
];

const DEMO_ADMIN = {
  email: "admin@govai.local",
  password: "Admin@123",
};

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState<UserRole>("citizen");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password, selectedRole);
      navigate(`/${selectedRole}`, { replace: true });
    } catch (error: unknown) {
      setError(getErrorMessage(error) || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 gradient-primary relative overflow-hidden flex-col justify-between p-12">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-10 h-10 rounded-xl bg-primary-foreground/20 flex items-center justify-center">
              <Shield className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-primary-foreground">GovAI</span>
          </div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-4xl font-bold text-primary-foreground mb-4">
              AI-Driven Governance Platform
            </h1>
            <p className="text-lg text-primary-foreground/70 max-w-md">
              Sign in to access your role-specific dashboard.
            </p>
          </motion.div>
        </div>

        <div className="text-sm text-primary-foreground/40">
          © 2024 GovAI Platform
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-8 relative">
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">

          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground mb-8">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>

          <h2 className="text-2xl font-bold mb-1">Welcome back</h2>
          <p className="text-muted-foreground mb-6">Sign in to access your dashboard</p>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
              {error}
            </div>
          )}

          {/* Role Selector */}
          <div className="mb-5">
            <Label>Select Role</Label>
            <div className="grid grid-cols-3 gap-2 mt-2">
              {ROLES.map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setSelectedRole(r.value)}
                  className={cn(
                    "p-3 rounded-lg border text-sm",
                    selectedRole === r.value
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border"
                  )}
                >
                  <r.icon className="w-5 h-5 mx-auto mb-1" />
                  {r.label}
                </button>
              ))}
            </div>
            {selectedRole === "admin" && (
              <div className="mt-3 rounded-lg border border-primary/20 bg-primary/5 p-3 text-xs text-muted-foreground">
                Demo admin credentials:
                {" "}Email: <span className="font-medium text-foreground">{DEMO_ADMIN.email}</span>
                {" "}Password: <span className="font-medium text-foreground">{DEMO_ADMIN.password}</span>
              </div>
            )}
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <Label>Password</Label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <ArrowRight className="ml-2 w-4 h-4" />}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Don’t have an account?{" "}
            <Link to="/signup" className="text-primary hover:underline">
              Sign up
            </Link>
          </p>

        </motion.div>
      </div>
    </div>
  );
};

export default Login;
