"use client";

import React, { useState, useEffect, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { X, User, DollarSign, Calendar, CheckCircle2, FileText, TrendingUp } from "lucide-react";
import { addHandover, updateHandover } from "@/app/actions/handovers";
import { getActiveCycle } from "@/app/actions/cycles";
import { formatCurrency } from "@/lib/utils";
import { Portal } from "@/components/ui/Portal";

interface AddHandoverModalProps {
  isOpen: boolean;
  onClose: () => void;
  members: any[]; 
  editData?: any;
}

export function AddHandoverModal({ isOpen, onClose, members, editData }: AddHandoverModalProps) {
  const [isPending, startTransition] = useTransition();
  const [success, setSuccess] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [status, setStatus] = useState(editData?.status || "COMPLETED");
  
  useEffect(() => {
    if (editData) {
      setMemberId(editData.recipientId);
      setAmount(editData.amount.toString());
      setDate(new Date(editData.handoverDate).toISOString().split("T")[0]);
      setNotes(editData.notes || "");
      setStatus(editData.status || "COMPLETED");
    }
  }, [editData]);
  
  const [memberId, setMemberId] = useState(editData?.recipientId || "");
  const [amount, setAmount] = useState(editData?.amount?.toString() || "");
  const [date, setDate] = useState(editData?.handoverDate ? new Date(editData.handoverDate).toISOString().split("T")[0] : new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState(editData?.notes || "");
  
  const [maxCollections, setMaxCollections] = useState(1);

  useEffect(() => {
    if (isOpen) {
      getActiveCycle().then(cycle => {
        if (cycle) {
          setMaxCollections(cycle.maxCollections);
        }
      });
    }
  }, [isOpen]);

  const activeMember = members.find(m => m.id === memberId);
  const contributionAmount = activeMember?.totalContribution || 0;
  
  const amountNum = parseFloat(amount) || 0;
  const impact = amountNum > 0 ? ((amountNum / (activeMember?.portfolioTarget || 1)) * 100).toFixed(1) : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberId || !amount || !date) return;
    
    startTransition(async () => {
      const res = await addHandover({
        memberId,
        amount: parseFloat(amount),
        date: new Date(date),
        notes
      });

      if (res.success) {
        setSuccess(true);
        setTimeout(() => {
          setSuccess(false);
          setMemberId("");
          setAmount("");
          setNotes("");
          onClose();
        }, 2000);
      } else {
        alert(res.error || "Failed to process handover.");
      }
    });
  };

  if (!isOpen) return null;

  return (
    <Portal>
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] bg-red-500 text-white px-6 py-3 rounded-full shadow-lg font-medium flex items-center gap-2 animate-in fade-in slide-in-from-top-4">
          {toastMessage}
        </div>
      )}
  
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
              className="relative w-full max-w-lg max-h-[90vh] flex flex-col"
            >
              <GlassCard className="p-6 border-accent/30 shadow-[0_0_50px_rgba(251,191,36,0.15)] bg-background/95 rounded-t-3xl sm:rounded-2xl rounded-b-none sm:rounded-b-2xl pb-safe flex-1 overflow-y-auto">
                <button 
                  onClick={onClose}
                  className="absolute right-4 top-4 p-2 rounded-full hover:bg-white/10 transition-colors z-10"
                >
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>

                <div className="mb-6 flex-shrink-0">
                  <h2 className="text-2xl font-bold text-foreground">Fund Handover</h2>
                  <p className="text-sm text-muted-foreground">Distribute pool funds to a member.</p>
                </div>

                {success ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center py-12"
                  >
                    <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center mb-4 border border-accent/30">
                      <CheckCircle2 className="w-8 h-8 text-accent" />
                    </div>
                    <h3 className="text-xl font-bold text-foreground mb-2">Handover Complete!</h3>
                    <p className="text-muted-foreground">Fund has been successfully distributed.</p>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-visible">
                    <div className="space-y-4">
                      
                      {/* Member Selection */}
                      <div className="space-y-1 relative group z-20">
                        <label className="text-xs font-medium text-muted-foreground ml-1">Select Member</label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <User className="h-5 w-5 text-muted-foreground group-focus-within:text-accent transition-colors" />
                          </div>
                          <select
                            required
                            value={memberId}
                            onChange={(e) => setMemberId(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 min-h-[44px] bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 appearance-none text-foreground cursor-pointer"
                          >
                            <option value="" disabled className="bg-background">Choose a member...</option>
                            {members.map(m => (
                              <option key={m.id} value={m.id} disabled={m.currentCollections >= maxCollections} className="bg-background disabled:opacity-50">
                                {m.name} {m.currentCollections >= maxCollections ? '(Max Reached)' : ''}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {activeMember && (
                        <div className="p-3 bg-white/5 rounded-xl border border-white/5 flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <TrendingUp className="w-4 h-4 text-accent" />
                            <div>
                              <div className="text-xs text-muted-foreground mb-0.5">Total Contributed</div>
                              <div className="font-semibold">{formatCurrency(contributionAmount)}</div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Amount Field */}
                      <div className="space-y-1 relative group">
                        <label className="text-xs font-medium text-muted-foreground ml-1">Handover Amount (₹)</label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <span className="text-muted-foreground font-medium group-focus-within:text-accent transition-colors">₹</span>
                          </div>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            required
                            placeholder="100000.00"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 min-h-[44px] bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 text-foreground transition-all"
                          />
                        </div>
                        {amount && activeMember && (
                           <p className="text-xs text-accent text-right mt-1">Impact: {impact}% of Target</p>
                        )}
                      </div>

                      {/* Date Field */}
                      <div className="space-y-1 relative group">
                        <label className="text-xs font-medium text-muted-foreground ml-1">Handover Date</label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Calendar className="h-5 w-5 text-muted-foreground group-focus-within:text-accent transition-colors" />
                          </div>
                          <input
                            type="date"
                            required
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 min-h-[44px] bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 text-foreground transition-all"
                          />
                        </div>
                      </div>

                      {/* Notes Field */}
                      <div className="space-y-1 relative group">
                        <label className="text-xs font-medium text-muted-foreground ml-1">Notes (Optional)</label>
                        <div className="relative">
                          <div className="absolute top-3 left-3 flex items-start pointer-events-none">
                            <FileText className="h-5 w-5 text-muted-foreground group-focus-within:text-accent transition-colors" />
                          </div>
                          <textarea
                            placeholder="Add any additional notes here..."
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 min-h-[44px] bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 text-foreground transition-all min-h-[100px] resize-none"
                          />
                        </div>
                      </div>

                    </div>

                    <div className="sticky bottom-0 pt-4 bg-background/95 backdrop-blur-md border-t border-border/30 mt-6 z-30 flex-shrink-0">
                      <AnimatedButton 
                        type="submit" 
                        className="w-full min-h-[44px] bg-accent text-accent-foreground hover:bg-accent/80 border-accent/50 shadow-[0_0_15px_rgba(251,191,36,0.3)]"
                        disabled={isPending}
                      >
                        {isPending ? "Processing..." : "Confirm Handover"}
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
