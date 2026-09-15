"use client";

import React, { useState, useEffect, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { X, User, DollarSign, Calendar, CheckCircle2 } from "lucide-react";
import { addContribution, updateContribution } from "@/app/actions/contributions";
import { Portal } from "@/components/ui/Portal";

interface AddContributionModalProps {
  isOpen: boolean;
  onClose: () => void;
  members: any[]; 
  editData?: any;
}

export function AddContributionModal({ isOpen, onClose, members, editData }: AddContributionModalProps) {
  const [isPending, startTransition] = useTransition();
  const [success, setSuccess] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [status, setStatus] = useState(editData?.status || "COMPLETED");
  
  useEffect(() => {
    if (editData) {
      setSelectedMember(editData.memberId);
      setAmount(editData.amount.toString());
      setDate(new Date(editData.paymentDate).toISOString().split("T")[0]);
      setNotes(editData.notes || "");
      setStatus(editData.status || "COMPLETED");
    }
  }, [editData]);
  
  const [selectedMember, setSelectedMember] = useState(editData?.memberId || "");
  const [amount, setAmount] = useState(editData?.amount?.toString() || "");
  const [date, setDate] = useState(editData?.paymentDate ? new Date(editData.paymentDate).toISOString().split("T")[0] : new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState(editData?.notes || "");

  useEffect(() => {
    if (!isOpen) {
      setSuccess(false);
      setSelectedMember("");
      setAmount("");
      setNotes("");
      document.body.style.overflow = "unset";
    } else {
      document.body.style.overflow = "hidden";
    }
    return () => { document.body.style.overflow = "unset"; };
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMember || !amount || !date) return;

    startTransition(async () => {
      const result = await addContribution({
        memberId: selectedMember,
        amount: Number(amount),
        date: new Date(date),
        description: notes,
      });

      if (result.success) {
        setSuccess(true);
        setTimeout(() => onClose(), 2000);
      } else {
        alert("Error: " + result.error);
      }
    });
  };

  return (
    <Portal>
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] bg-red-500 text-white px-6 py-3 rounded-full shadow-lg font-medium flex items-center gap-2 animate-in fade-in slide-in-from-top-4">
          {toastMessage}
        </div>
      )}
  
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="absolute inset-0 bg-background/80 backdrop-blur-md"
            />
            
            <motion.div
              initial={{ opacity: 0, y: "100%" }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="relative w-full sm:max-w-md mt-auto sm:mt-0 flex flex-col max-h-[90vh]"
            >
              <GlassCard className="p-6 border-primary/30 shadow-[0_0_50px_rgba(16,185,129,0.15)] bg-background/95 rounded-t-3xl sm:rounded-2xl rounded-b-none sm:rounded-b-2xl pb-safe flex-1 overflow-y-auto">
                <button 
                  onClick={onClose}
                  className="absolute top-4 right-4 p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground z-10"
                >
                  <X className="w-5 h-5" />
                </button>

                <h2 className="text-2xl font-bold mb-6 pr-8">Add Contribution</h2>

                {success ? (
                  <div className="py-12 flex flex-col items-center justify-center text-center">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring" }}
                    >
                      <CheckCircle2 className="w-16 h-16 text-primary mb-4" />
                    </motion.div>
                    <h3 className="text-xl font-bold">Contribution Saved!</h3>
                    <p className="text-muted-foreground mt-2">Dashboard metrics have been updated automatically.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Member Selection */}
                    <div className="space-y-1 relative group">
                      <label className="text-xs font-medium text-muted-foreground ml-1">Select Member</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <User className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                        </div>
                        <select
                          required
                          value={selectedMember}
                          onChange={(e) => setSelectedMember(e.target.value)}
                          className="w-full pl-10 pr-4 py-3 min-h-[44px] bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all text-foreground appearance-none cursor-pointer"
                        >
                          <option value="" disabled className="bg-background text-muted-foreground">Select a member</option>
                          {members.map(m => (
                            <option key={m.id} value={m.id} className="bg-background text-foreground">
                              {m.name} ({m.memberId})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Amount Field */}
                    <div className="space-y-1 relative group">
                      <label className="text-xs font-medium text-muted-foreground ml-1">Amount</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <span className="text-muted-foreground font-medium group-focus-within:text-primary transition-colors">₹</span>
                        </div>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          required
                          placeholder="10000.00"
                          value={amount}
                          onChange={(e) => setAmount(e.target.value)}
                          className="w-full pl-8 pr-4 py-3 min-h-[44px] bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all text-foreground"
                        />
                      </div>
                    </div>

                    {/* Date Field */}
                    <div className="space-y-1 relative group">
                      <label className="text-xs font-medium text-muted-foreground ml-1">Date</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Calendar className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                        </div>
                        <input
                          type="date"
                          required
                          value={date}
                          onChange={(e) => setDate(e.target.value)}
                          className="w-full pl-10 pr-4 py-3 min-h-[44px] bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all text-foreground [color-scheme:dark]"
                        />
                      </div>
                    </div>

                    {/* Notes Field */}
                    <div className="space-y-1 relative group">
                      <label className="text-xs font-medium text-muted-foreground ml-1">Notes (Optional)</label>
                      <textarea
                        rows={2}
                        placeholder="Add any notes about this contribution..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all text-foreground resize-none"
                      />
                    </div>

                    <div className="sticky bottom-0 pt-4 bg-background/95 backdrop-blur-md pb-4 sm:pb-0 mt-4 -mx-6 px-6 sm:mx-0 sm:px-0 border-t border-white/5 sm:border-0 sm:bg-transparent">
                      <AnimatedButton 
                        type="submit" 
                        className="w-full min-h-[44px] bg-primary text-primary-foreground hover:bg-primary/80 border-primary/50 shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                        disabled={isPending}
                      >
                        {isPending ? "Processing..." : "Confirm Contribution"}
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





