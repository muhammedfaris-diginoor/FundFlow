"use client";

import React, { useState, useEffect } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Megaphone, Plus, Search, Trash2, Edit } from "lucide-react";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { getAnnouncements, deleteAnnouncement, updateAnnouncement } from "@/app/actions/announcements";
import { AnnouncementModal } from "@/components/admin/AnnouncementModal";

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const loadAnnouncements = async () => {
    setLoading(true);
    const data = await getAnnouncements();
    setAnnouncements(data || []);
    setLoading(false);
  };

  useEffect(() => {
    loadAnnouncements();
  }, []);

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this announcement?")) {
      await deleteAnnouncement(id);
      loadAnnouncements();
    }
  };

  const handleTogglePublish = async (announcement: any) => {
    await updateAnnouncement(announcement.id, { isPublished: !announcement.isPublished });
    loadAnnouncements();
  };

  const filtered = announcements.filter(a => 
    a.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    a.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Announcements</h1>
          <p className="text-muted-foreground mt-1">Manage system-wide notices and fund requests.</p>
        </div>
        <AnimatedButton onClick={() => { setEditingAnnouncement(null); setIsModalOpen(true); }} className="flex items-center gap-2">
          <Plus className="w-4 h-4" /> New Announcement
        </AnimatedButton>
      </div>

      <GlassCard className="p-4 sm:p-6 overflow-hidden flex flex-col">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1 group">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <input 
              type="text" 
              placeholder="Search announcements..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-h-[44px] bg-background/50 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-primary/50 transition-colors"
            />
          </div>
        </div>

        <div className="space-y-4">
          {loading ? (
            <div className="py-12 text-center text-muted-foreground">Loading announcements...</div>
          ) : filtered.length > 0 ? (
            filtered.map((announcement) => (
              <GlassCard key={announcement.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-white/10">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="px-2 py-1 text-xs rounded-full bg-primary/10 border border-primary/20 text-primary">
                      {announcement.type}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(announcement.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="font-bold text-lg mb-1">{announcement.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">{announcement.content}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handleTogglePublish(announcement)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                      announcement.isPublished 
                        ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500/20' 
                        : 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20 hover:bg-zinc-500/20'
                    }`}
                  >
                    {announcement.isPublished ? "Published" : "Draft"}
                  </button>
                  <button 
                    onClick={() => { setEditingAnnouncement(announcement); setIsModalOpen(true); }}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors text-muted-foreground"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDelete(announcement.id)}
                    className="p-2 hover:bg-destructive/10 rounded-lg transition-colors text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </GlassCard>
            ))
          ) : (
            <div className="py-12 text-center text-muted-foreground">
              No announcements found.
            </div>
          )}
        </div>
      </GlassCard>

      <AnnouncementModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={loadAnnouncements}
        initialData={editingAnnouncement}
      />
    </div>
  );
}
