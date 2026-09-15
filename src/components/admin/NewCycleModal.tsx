"use client";

import React, { useState, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { X, Calendar, DollarSign, FileText, CheckCircle2, Copy } from "lucide-react";
import { createNewCycle } from "@/app/actions/cycles";
import { Portal } from "@/components/ui/Portal";

interface NewCycleModalProps {
  isOpen: boolean;
  onClose: () => void;
  members: any[];
}

export function NewCycleModal({ isOpen, onClose, members }: NewCycleModalProps) {
  const [isPending, startTransition] = useTransition();
  const [success, setSuccess] = useState(false);
  
  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [contributionAmount, setContributionAmount] = useState("");
  const [maxCollections, setMaxCollections] = useState("1");
  
  const [selectedMembers, setSelectedMembers] = useState<Set<string>>(
    new Set(members.filter(m => m.status === "ACTIVE").map(m => m.id))
  );

  const toggleMember = (id: string) => {
    const newSet = new Set(selectedMembers);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedMembers(newSet);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !startDate || !contributionAmount || !maxCollections) return;

    const amountNum = parseFloat(contributionAmount);
    const maxNum = parseInt(maxCollections, 10);
    
    if (isNaN(amountNum) || amountNum <= 0 || isNaN(maxNum) || maxNum <= 0) {
      alert("Invalid inputs");
      return;
    }

    startTransition(async () => {
      const membersToActivate = Array.from(selectedMembers).filter(id => {
        const m = members.find(mem => mem.id === id);
        return m && m.status !== "ACTIVE";
      });
      
      const membersToDeactivate = members.filter(m => m.status === "ACTIVE" && !selectedMembers.has(m.id)).map(m => m.id);

      const res = await createNewCycle({
        name,
        startDate: new Date(startDate),
        contributionAmount: amountNum,
        targetAmount: amountNum, 
        maxCollections: maxNum,
        membersToActivate,
        membersToDeactivate
      });

      if (res.success) {
        setSuccess(true);
        setTimeout(() => {
          setSuccess(false);
          setName("");
          setContributionAmount("");
          setMaxCollections("1");
          onClose();
        }, 2000);
      } else {
        alert(res.error || "Failed to create cycle.");
      }
    });
  };

  if (!isOpen) return null;

  return (
    <Portal>
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-background/80 backdrop-blur-sm"
              onClick={onClose}
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl max-h-[90vh] flex flex-col"
            >
              <GlassCard className="p-6 border-primary/30 shadow-[0_0_50px_rgba(16,185,129,0.15)] bg-background/95 rounded-2xl flex-1 flex flex-col overflow-hidden">
                <button 
                  onClick={onClose}
                  className="absolute right-4 top-4 p-2 rounded-full hover:bg-white/10 transition-colors z-10"
                >
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>

                <div className="mb-6 flex-shrink-0">
                  <h2 className="text-2xl font-bold text-foreground">Start New Cycle</h2>
                  <p className="text-sm text-muted-foreground">Configure the new fund cycle and participant list.</p>
                </div>

                {success ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center py-12 flex-1"
                  >
                    <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mb-4 border border-primary/30">
                      <CheckCircle2 className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold text-foreground mb-2">Cycle Started!</h3>
                    <p className="text-muted-foreground">The new cycle has been successfully initiated.</p>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
                    <div className="space-y-4 overflow-y-auto flex-1 pr-2 pb-6">
                      
                      <div className="space-y-1 relative group">
                        <label className="text-xs font-medium text-muted-foreground ml-1">Cycle Name</label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <FileText className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                          </div>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Master Fund 2026"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 min-h-[44px] bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground transition-all"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1 relative group">
                          <label className="text-xs font-medium text-muted-foreground ml-1">Start Date</label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <Calendar className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                            </div>
                            <input
                              type="date"
                              required
                              value={startDate}
                              onChange={(e) => setStartDate(e.target.value)}
                              className="w-full pl-10 pr-4 py-3 min-h-[44px] bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground transition-all"
                            />
                          </div>
                        </div>

                        <div className="space-y-1 relative group">
                          <label className="text-xs font-medium text-muted-foreground ml-1">Contribution Amount (₹)</label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <span className="text-muted-foreground font-medium group-focus-within:text-primary transition-colors">₹</span>
                            </div>
                            <input
                              type="number"
                              step="1"
                              min="0"
                              required
                              placeholder="5000"
                              value={contributionAmount}
                              onChange={(e) => setContributionAmount(e.target.value)}
                              className="w-full pl-10 pr-4 py-3 min-h-[44px] bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground transition-all"
                            />
                          </div>
                        </div>

                        <div className="space-y-1 relative group">
                          <label className="text-xs font-medium text-muted-foreground ml-1">Maximum Contributions per Member</label>
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <Copy className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                            </div>
                            <input
                              type="number"
                              step="1"
                              min="1"
                              required
                              placeholder="e.g. 3"
                              value={maxCollections}
                              onChange={(e) => setMaxCollections(e.target.value)}
                              className="w-full pl-10 pr-4 py-3 min-h-[44px] bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground transition-all"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-border/30 mt-4">
                        <label className="text-xs font-medium text-muted-foreground ml-1 block mb-3">Participants</label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {members.map(member => (
                            <label key={member.id} className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 cursor-pointer transition-colors">
                              <input 
                                type="checkbox" 
                                className="w-4 h-4 rounded border-white/20 bg-background text-primary focus:ring-primary focus:ring-offset-background"
                                checked={selectedMembers.has(member.id)}
                                onChange={() => toggleMember(member.id)}
                              />
                              <div className="flex-1 truncate">
                                <p className="text-sm font-medium truncate">{member.name}</p>
                                <p className="text-xs text-muted-foreground truncate">{member.memberId}</p>
                              </div>
                            </label>
                          ))}
                        </div>
                      </div>

                    </div>

                    <div className="pt-4 border-t border-border/30 mt-auto flex-shrink-0">
                      <AnimatedButton 
                        type="submit" 
                        className="w-full min-h-[44px] bg-primary text-primary-foreground hover:bg-primary/80 border-primary/50 shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                        disabled={isPending}
                      >
                        {isPending ? "Starting Cycle..." : "Start New Cycle"}
                      </AnimatedButton>
                    </div>
                  </form>
                )}
              </GlassCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </Portal>
  );
}
