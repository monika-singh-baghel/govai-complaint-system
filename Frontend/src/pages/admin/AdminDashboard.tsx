import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import { BarChart3, Users, AlertTriangle, TrendingUp, FileText, Brain, Clock, CheckCircle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { apiFetch, AdminAnalytics } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";

const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = React.useState<AdminAnalytics | null>(null);

  React.useEffect(() => {
    if (!user) return;
    apiFetch<{ analytics: AdminAnalytics }>("/api/admin/analytics", {}, user).then((data) => setAnalytics(data.analytics));
  }, [user]);

  const total = analytics?.totalComplaints || 0;
  const resolved = analytics?.resolvedComplaints || 0;
  const pending = analytics?.pendingComplaints || 0;
  const avgUrgency = analytics?.averageUrgency || 0;

  const stats = [
    { label: "Total Complaints", value: total, icon: FileText, color: "text-primary" },
    { label: "Resolved", value: resolved, icon: CheckCircle, color: "text-success" },
    { label: "Pending", value: pending, icon: AlertTriangle, color: "text-destructive" },
    { label: "Avg Urgency", value: avgUrgency.toFixed(1), icon: Brain, color: "text-warning" },
  ];

  const categoryData = analytics?.categoryStats.map((item) => ({ name: item.name.split(" ")[0], value: item.value })) || [];

  const statusData = [
    { name: "Submitted", value: analytics?.statusBreakdown.submitted || 0 },
    { name: "In Progress", value: analytics?.statusBreakdown.in_progress || 0 },
    { name: "Resolved", value: resolved },
  ];

  const COLORS = ["hsl(205, 80%, 52%)", "hsl(38, 92%, 50%)", "hsl(0, 72%, 51%)", "hsl(152, 60%, 40%)"];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">Admin Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-0.5">System-wide analytics and governance insights</p>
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

      <div className="grid md:grid-cols-2 gap-4">
        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-heading flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-primary" /> Complaints by Category
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 20%, 90%)" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" fill="hsl(217, 71%, 42%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-heading flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-accent" /> Status Distribution
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                  {statusData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="glass-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-heading flex items-center gap-2">
            <Users className="w-4 h-4" /> Department Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(analytics?.departmentStats || []).slice(0, 6).map((dept) => {
              const rate = dept.total ? Math.round((dept.resolved / dept.total) * 100) : 0;
              return (
                <div key={dept.department} className="p-3 rounded-lg bg-muted/30 border border-border/50">
                  <p className="text-sm font-medium text-foreground">{dept.department}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-muted-foreground">{dept.total} complaints</span>
                    <span className="text-xs font-bold text-success">{rate}% resolved</span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-muted overflow-hidden">
                    <div className="h-full rounded-full bg-success" style={{ width: `${rate}%` }} />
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

export default AdminDashboard;
