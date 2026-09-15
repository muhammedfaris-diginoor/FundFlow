import React, { useState, useEffect } from "react";
import { X, Save, User } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { createMember, updateMember } from "@/app/actions/members";
import { createPortal } from "react-dom";

export function MemberModal({ isOpen, onClose, member = null, onSuccess }: { isOpen: boolean, onClose: () => void, member?: any, onSuccess: () => void }) {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    place: "",
    totalContribution: "",
    status: "ACTIVE"
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (member) {
      setFormData({
        name: member.name || "",
        phone: member.phone || "",
        place: member.place || "",
        totalContribution: member.totalContribution || "",
        status: member.status || "ACTIVE"
      });
    } else {
      setFormData({
        name: "",
        phone: "",
        place: "",
        totalContribution: "",
        status: "ACTIVE"
      });
    }
    setError(null);
  }, [member, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const data = {
      ...formData,
      totalContribution: Number(formData.totalContribution)
    };

    let result;
    if (member && member.id) {
      result = await updateMember(member.id, data);
    } else {
      result = await createMember(data);
    }

    if (result.success) {
      onSuccess();
      onClose();
    } else {
      setError(result.error || "An unknown error occurred");
    }
    setLoading(false);
  };

  const modalContent = (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-background/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      
      <GlassCard className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto p-0 z-10">
        <div className="p-6 border-b border-border/40 flex items-center justify-between sticky top-0 bg-background/80 backdrop-blur-xl z-20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
              <User className="w-5 h-5 text-primary" />
            </div>
            <h2 className="text-xl font-bold">{member ? "Edit Member" : "Add Member"}</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">Name</label>
            <input 
              type="text" 
              required
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
              className="w-full h-11 bg-background/50 border border-white/10 rounded-xl px-4 focus:outline-none focus:border-primary/50 transition-colors"
              placeholder="e.g. John Doe"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Phone</label>
              <input 
                type="text" 
                value={formData.phone}
                onChange={e => setFormData({...formData, phone: e.target.value})}
                className="w-full h-11 bg-background/50 border border-white/10 rounded-xl px-4 focus:outline-none focus:border-primary/50 transition-colors"
                placeholder="e.g. +91 9876543210"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Place</label>
              <input 
                type="text" 
                value={formData.place}
                onChange={e => setFormData({...formData, place: e.target.value})}
                className="w-full h-11 bg-background/50 border border-white/10 rounded-xl px-4 focus:outline-none focus:border-primary/50 transition-colors"
                placeholder="e.g. Kerala"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Contribution Amount (₹)</label>
              <input 
                type="number" 
                required
                min="0"
                value={formData.totalContribution}
                onChange={e => setFormData({...formData, totalContribution: e.target.value})}
                className="w-full h-11 bg-background/50 border border-white/10 rounded-xl px-4 focus:outline-none focus:border-primary/50 transition-colors"
                placeholder="e.g. 10000"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Status</label>
              <select 
                value={formData.status}
                onChange={e => setFormData({...formData, status: e.target.value})}
                className="w-full h-11 bg-background/50 border border-white/10 rounded-xl px-4 focus:outline-none focus:border-primary/50 transition-colors appearance-none"
              >
                <option value="ACTIVE" className="bg-background">Active</option>
                <option value="INACTIVE" className="bg-background">Inactive</option>
                <option value="SUSPENDED" className="bg-background">Suspended</option>
              </select>
            </div>
          </div>

          <div className="pt-4 flex gap-3">
            <button 
              type="button"
              onClick={onClose}
              className="flex-1 h-11 rounded-xl border border-white/10 font-medium hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={loading}
              className="flex-1 h-11 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {loading ? "Saving..." : "Save Member"}
            </button>
          </div>
        </form>
      </GlassCard>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(modalContent, document.body);
  }
  return null;
}



