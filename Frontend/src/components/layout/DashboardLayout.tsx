import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth, UserRole } from "@/contexts/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, FileText, PlusCircle, ClipboardList, BarChart3, Map, Users, Shield, LogOut, ChevronLeft, Menu, Brain, MessageSquare, Star, UserCheck, Settings, ChevronDown, UserCircle,
} from "lucide-react";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { NotificationDropdown } from "@/components/shared/NotificationDropdown";
import { cn } from "@/lib/utils";

interface NavItem { label: string; path: string; icon: React.ElementType; }

const NAV_ITEMS: Record<UserRole, NavItem[]> = {
  citizen: [
    { label: "Dashboard", path: "/citizen", icon: LayoutDashboard },
    { label: "Raise Complaint", path: "/citizen/new", icon: PlusCircle },
    { label: "My Complaints", path: "/citizen/complaints", icon: FileText },
  ],
  authority: [
    { label: "Dashboard", path: "/authority", icon: LayoutDashboard },
    { label: "Assigned", path: "/authority/assigned", icon: ClipboardList },
    { label: "Feedback", path: "/authority/feedback", icon: MessageSquare },
  ],
  admin: [
    { label: "Dashboard", path: "/admin", icon: LayoutDashboard },
    { label: "Analytics", path: "/admin/analytics", icon: BarChart3 },
    { label: "Heatmap", path: "/admin/heatmap", icon: Map },
    { label: "AI Insights", path: "/admin/ai-insights", icon: Brain },
    { label: "Users", path: "/admin/users", icon: Users },
    { label: "Approvals", path: "/admin/authority-approvals", icon: UserCheck },
    { label: "Performance", path: "/admin/performance", icon: Star },
  ],
};

const ROLE_LABELS: Record<UserRole, string> = {
  citizen: "Citizen Portal",
  authority: "Authority Panel",
  admin: "Admin Console",
};

const ROLE_TITLES: Record<UserRole, string> = {
  citizen: "Citizen",
  authority: "Authority",
  admin: "Admin",
};

const PROFILE_PATHS: Record<UserRole, string> = {
  citizen: "/citizen/profile",
  authority: "/authority/profile",
  admin: "/admin/profile",
};

export const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  if (!user) return null;
  const navItems = NAV_ITEMS[user.role];

  const handleLogout = () => { logout(); navigate("/"); };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center">
            <Shield className="w-5 h-5 text-primary-foreground" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <h1 className="text-sm font-heading font-bold text-sidebar-foreground truncate">GovAI</h1>
              <p className="text-xs text-sidebar-foreground/60">{ROLE_LABELS[user.role]}</p>
            </div>
          )}
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link key={item.path} to={item.path} onClick={() => setMobileOpen(false)}
              className={cn("flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                isActive ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-md" : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
              )}>
              <item.icon className="w-[18px] h-[18px] shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>
    </div>
  );

  return (
    <div className="flex h-screen bg-background">
      <motion.aside initial={false} animate={{ width: collapsed ? 72 : 260 }}
        className="hidden md:flex flex-col gradient-sidebar border-r border-sidebar-border shrink-0">
        <SidebarContent />
        <button onClick={() => setCollapsed(!collapsed)}
          className="absolute top-5 -right-3 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md hover:scale-110 transition-transform"
          style={{ left: collapsed ? 60 : 248 }}>
          <ChevronLeft className={cn("w-3.5 h-3.5 transition-transform", collapsed && "rotate-180")} />
        </button>
      </motion.aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-foreground/50 z-40 md:hidden" onClick={() => setMobileOpen(false)} />
            <motion.aside initial={{ x: -260 }} animate={{ x: 0 }} exit={{ x: -260 }} transition={{ type: "spring", damping: 25 }} className="fixed inset-y-0 left-0 w-[260px] gradient-sidebar z-50 md:hidden">
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-border bg-card flex items-center justify-between px-4 shrink-0">
          <button onClick={() => setMobileOpen(true)} className="md:hidden p-1.5 rounded-lg hover:bg-muted"><Menu className="w-5 h-5 text-foreground" /></button>
          <div className="hidden md:block" />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <NotificationDropdown />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-3 rounded-full border border-border/60 bg-card/80 px-2.5 py-1.5 text-left shadow-sm hover:bg-card transition-colors focus:outline-none">
                  <div className="w-9 h-9 rounded-full gradient-accent flex items-center justify-center text-sm font-semibold text-accent-foreground">
                    {user.name.charAt(0)}
                  </div>
                  <div className="hidden sm:flex flex-col min-w-0">
                    <span className="text-sm font-semibold text-foreground leading-tight truncate">{user.name}</span>
                    <span className="text-xs text-muted-foreground">{ROLE_TITLES[user.role]}</span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60 rounded-2xl border border-border/60 bg-card/95 p-0 shadow-2xl data-[state=open]:animate-in data-[state=open]:fade-in-30 data-[state=open]:zoom-in-95">
                <div className="px-4 py-3 border-b border-border/60">
                  <p className="text-sm font-semibold text-foreground">{user.name}</p>
                  <p className="text-xs text-muted-foreground capitalize">{ROLE_TITLES[user.role]}</p>
                </div>
                <DropdownMenuItem onClick={() => navigate(PROFILE_PATHS[user.role])} className="flex items-center gap-2 px-4 py-3 text-sm text-foreground focus:bg-muted/70">
                  <UserCircle className="w-4 h-4 text-muted-foreground" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="flex items-center gap-2 px-4 py-3 text-sm text-destructive focus:bg-destructive/10">
                  <LogOut className="w-4 h-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="flex-1 overflow-auto p-4 md:p-6 lg:p-8">
          <motion.div key={location.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
};
