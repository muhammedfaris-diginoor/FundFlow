"use client";

import React, { useState, useEffect } from "react";
import { Portal } from "../ui/Portal";
import { GlassCard } from "../ui/GlassCard";
import { X, Loader2 } from "lucide-react";
import { AnimatedButton } from "../ui/AnimatedButton";
import { createAnnouncement, updateAnnouncement } from "@/app/actions/announcements";

interface AnnouncementModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: any;
}

export function AnnouncementModal({ isOpen, onClose, onSuccess, initialData }: AnnouncementModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    type: "General Announcement",
    isPublished: true
  });

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({
          title: initialData.title || "",
          content: initialData.content || "",
          type: initialData.type || "General Announcement",
          isPublished: initialData.isPublished ?? true
        });
      } else {
        setFormData({
          title: "",
          content: "",
          type: "General Announcement",
          isPublished: true
        });
      }
      setError("");
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      let res;
      if (initialData?.id) {
        res = await updateAnnouncement(initialData.id, formData);
      } else {
        res = await createAnnouncement(formData);
      }
      
      if (res?.success) {
        onSuccess();
        onClose();
      } else {
        setError(res?.error || "Failed to save announcement");
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Portal>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm">
        <GlassCard className="w-full max-w-lg p-6 relative max-h-[90vh] overflow-y-auto">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5 text-muted-foreground hover:text-foreground" />
          </button>
          
          <h2 className="text-2xl font-bold mb-6">{initialData ? "Edit Announcement" : "New Announcement"}</h2>

          {error && (
            <div className="p-3 mb-6 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Type</label>
              <select
                required
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full bg-background/50 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-colors"
              >
                <option value="General Announcement">General Announcement</option>
                <option value="Fund Requirement Notice">Fund Requirement Notice</option>
                <option value="Fund Handover Notice">Fund Handover Notice</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Title</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full bg-background/50 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-colors"
                placeholder="Enter title"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Content</label>
              <textarea
                required
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                className="w-full bg-background/50 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-colors min-h-[120px]"
                placeholder="Enter message content..."
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="isPublished"
                checked={formData.isPublished}
                onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                className="w-4 h-4 rounded bg-background/50 border border-white/10 text-primary focus:ring-primary"
              />
              <label htmlFor="isPublished" className="text-sm font-medium">Publish immediately</label>
            </div>

            <div className="pt-4 flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 min-h-[44px] rounded-lg border border-white/10 hover:bg-white/5 transition-colors font-medium"
              >
                Cancel
              </button>
              <AnimatedButton 
                type="submit"
                disabled={loading}
                className="flex-1"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : (initialData ? "Save Changes" : "Create")}
              </AnimatedButton>
            </div>
          </form>
        </GlassCard>
      </div>
    </Portal>
  );
}
