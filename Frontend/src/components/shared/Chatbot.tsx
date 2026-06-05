import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send, Bot, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";
import { apiFetch, ComplaintRecord } from "@/lib/utils";

interface Message {
  id: string;
  role: "user" | "bot";
  text: string;
}

function getResponse(input: string, isAdmin: boolean, complaints: ComplaintRecord[]): string {
  const lower = input.toLowerCase();
  if (!isAdmin) {
    if (lower.includes("status") || lower.includes("track")) {
      return complaints.length
        ? `Here are your current complaints:\n${complaints.map((c) => `• ${c.title} — ${c.status.replace("_", " ")}`).join("\n")}`
        : "You have not filed any complaints yet.";
    }
    if (lower.includes("ticket")) {
      return complaints.length
        ? `Your complaint IDs:\n${complaints.map((c) => `• ${c._id.slice(-6)} - ${c.title}`).join("\n")}`
        : "No complaint IDs found yet.";
    }
    if (lower.includes("file")) {
      return "To file a complaint, open Raise Complaint, complete the details, upload a proof image, and submit.";
    }
    if (lower.includes("faq")) {
      return "Resolution timelines vary by department. Feedback becomes available after a complaint is resolved.";
    }
  } else {
    const pending = complaints.filter((c) => c.status !== "resolved").length;
    const resolved = complaints.filter((c) => c.status === "resolved").length;
    if (lower.includes("pending") || lower.includes("analytic")) {
      return `Pending complaints: ${pending}\nResolved complaints: ${resolved}\nTotal complaints: ${complaints.length}`;
    }
    if (lower.includes("trend")) {
      const topCategories = Array.from(
        complaints.reduce<Map<string, number>>((map, complaint) => {
          map.set(complaint.category, (map.get(complaint.category) || 0) + 1);
          return map;
        }, new Map())
      )
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([name, count]) => `• ${name}: ${count}`)
        .join("\n");
      return `Complaint trends:\n${topCategories || "No complaint trends available yet."}`;
    }
    if (lower.includes("department") || lower.includes("highest")) {
      return "Department performance is available from the Analytics and Performance dashboards.";
    }
  }

  if (isAdmin) {
    return "I can help with analytics queries. Try asking about:\n• SLA breaches\n• Complaint trends\n• Pending complaints\n• Department performance";
  }

  return "I can help you with:\n• **Track** your complaint status\n• **File** a new complaint\n• View your **ticket** numbers\n• Check **FAQ**s\n\nJust type a keyword!";
}

const Chatbot: React.FC = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: "1", role: "bot", text: user?.role === "admin" 
      ? "Hello Admin! I can help with analytics queries. Ask about SLA breaches, trends, or department performance."
      : "Hi! I'm GovAI Assistant. I can help you track complaints, file new ones, or answer FAQs." 
    },
  ]);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    const path = user.role === "admin" ? "/api/complaints" : `/api/complaints?role=citizen&userId=${user.id}`;
    apiFetch<{ complaints: ComplaintRecord[] }>(path, {}, user).then((data) => setComplaints(data.complaints));
  }, [user]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg: Message = { id: `u${Date.now()}`, role: "user", text: input };
    const botResponse = getResponse(input, user?.role === "admin", complaints);
    const botMsg: Message = { id: `b${Date.now()}`, role: "bot", text: botResponse };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput("");
  };

  if (!user || (user.role !== "citizen" && user.role !== "admin")) return null;

  return (
    <>
      {/* FAB */}
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            onClick={() => setOpen(true)}
            className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full gradient-primary shadow-lg shadow-primary/30 flex items-center justify-center text-primary-foreground hover:scale-110 transition-transform"
          >
            <MessageCircle className="w-6 h-6" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat window */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 w-[380px] max-h-[520px] flex flex-col rounded-2xl border border-border bg-card shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-3 gradient-primary flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2 text-primary-foreground">
                <Bot className="w-5 h-5" />
                <span className="font-heading font-semibold text-sm">GovAI Assistant</span>
              </div>
              <button onClick={() => setOpen(false)} className="text-primary-foreground/70 hover:text-primary-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-auto p-4 space-y-3 min-h-0">
              {messages.map((m) => (
                <div key={m.id} className={cn("flex gap-2", m.role === "user" ? "justify-end" : "justify-start")}>
                  {m.role === "bot" && (
                    <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="w-4 h-4 text-primary" />
                    </div>
                  )}
                  <div className={cn(
                    "max-w-[75%] px-3 py-2 rounded-xl text-sm whitespace-pre-line",
                    m.role === "user"
                      ? "bg-primary text-primary-foreground rounded-br-sm"
                      : "bg-muted text-foreground rounded-bl-sm"
                  )}>
                    {m.text}
                  </div>
                  {m.role === "user" && (
                    <div className="w-7 h-7 rounded-full bg-accent/10 flex items-center justify-center shrink-0 mt-0.5">
                      <User className="w-4 h-4 text-accent" />
                    </div>
                  )}
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="p-3 border-t border-border flex gap-2 shrink-0">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="Type a message..."
                className="text-sm"
              />
              <Button size="icon" onClick={handleSend} disabled={!input.trim()}>
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Chatbot;
