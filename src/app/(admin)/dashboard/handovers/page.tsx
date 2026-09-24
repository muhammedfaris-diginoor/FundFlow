"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Search, Plus, MoreVertical, Calendar, TrendingUp, HandCoins, Pencil, Trash2, CheckCircle2 } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { getHandoversList, getHandoverStats, deleteHandover } from "@/app/actions/handovers";
import { getMembersList } from "@/app/actions/members";
import { AddHandoverModal } from "@/components/admin/AddHandoverModal";
import { formatCurrency } from "@/lib/utils";
import { AnimatedButton } from "@/components/ui/AnimatedButton";

export default function HandoversPage() {
          const [searchQuery, setSearchQuery] = useState("");
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editData, setEditData] = useState<any>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsDeleteModalOpen(false);
        setDeleteId(null);
      }
    };

    if (isDeleteModalOpen) {
      document.body.style.overflow = "hidden";
      document.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "auto";
    }

    return () => {
      document.body.style.overflow = "auto";
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDeleteModalOpen]);


  
  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      setIsDeleting(true);
      const res = await deleteHandover(deleteId);
      if (res.success) {
        setToastMessage("Handover deleted successfully");
        setTimeout(() => setToastMessage(""), 3000);
      } else {
        setToastMessage("Error: " + res.error);
        setTimeout(() => setToastMessage(""), 3000);
      }
      setIsDeleteModalOpen(false);
      setDeleteId(null);
      await refetchData();
    } catch (e: any) {
      setToastMessage("Error: " + e.message);
      setTimeout(() => setToastMessage(""), 3000);
    } finally {
      setIsDeleting(false);
    }
  };

    const queryClient = useQueryClient();
  const { data: handoversRes, isLoading: loadingHandovers } = useQuery({
    queryKey: ['handovers'],
    queryFn: () => getHandoversList(),
    staleTime: 5 * 60 * 1000,
  });
  const handovers = handoversRes?.data || [];

  const { data: membersRes, isLoading: loadingMembers } = useQuery({
    queryKey: ['members', 'ACTIVE'],
    queryFn: () => getMembersList("", "ACTIVE"),
    staleTime: 5 * 60 * 1000,
  });
  const members = membersRes?.data || [];

  const { data: statsRes, isLoading: loadingStats } = useQuery({
    queryKey: ['handoverStats'],
    queryFn: () => getHandoverStats(),
    staleTime: 5 * 60 * 1000,
  });
  const stats = statsRes || { totalFundDistributed: 0, membersReceived: 0, membersPending: 0 };
  
  const loading = loadingHandovers || loadingMembers || loadingStats;

  const refetchData = () => {
    queryClient.invalidateQueries({ queryKey: ['handovers'] });
    queryClient.invalidateQueries({ queryKey: ['handoverStats'] });
  };


  const filteredHandovers = handovers.filter(h => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      h.recipient?.name.toLowerCase().includes(query) ||
      h.recipient?.memberId.toLowerCase().includes(query) ||
      (h.notes && h.notes.toLowerCase().includes(query))
    );
  });

  return (
    <div className="space-y-6 max-w-full overflow-x-hidden">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Fund Handovers</h1>
          <p className="text-muted-foreground mt-1">Manage fund distributions to members</p>
        </div>
        <AnimatedButton onClick={() => { setEditData(null); setIsModalOpen(true); }} className="flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Handover
        </AnimatedButton>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <GlassCard className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Fund Distributed</p>
              <h3 className="text-2xl font-bold">{formatCurrency(stats.totalFundDistributed)}</h3>
            </div>
          </div>
        </GlassCard>
        <GlassCard className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center">
              <HandCoins className="w-6 h-6 text-accent" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Members Received Fund</p>
              <h3 className="text-2xl font-bold">{stats.membersReceived}</h3>
            </div>
          </div>
        </GlassCard>
        <GlassCard className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
              <Calendar className="w-6 h-6 text-orange-500" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Members Pending Fund</p>
              <h3 className="text-2xl font-bold">{stats.membersPending}</h3>
            </div>
          </div>
        </GlassCard>
      </div>

      <GlassCard className="p-4 sm:p-6 overflow-hidden flex flex-col">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by member name, ID, or notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-background/50 border border-border/50 rounded-lg focus:outline-none focus:ring-1 focus:ring-primary/50 text-sm"
            />
          </div>
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto -mx-4 sm:mx-0">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-background/50 border-y border-border/50">
              <tr>
                <th className="px-4 py-3 font-medium">Member Name</th>
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Notes</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
                      <span>Loading handovers...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredHandovers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                    <div className="flex flex-col items-center justify-center">
                      <HandCoins className="w-12 h-12 mb-4 opacity-20" />
                      <p>No Fund Handovers Yet</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredHandovers.map((handover) => (
                  <tr key={handover.id} className="border-b border-border/50 hover:bg-white/5 transition-colors group">
                    <td className="px-4 py-3">
                      <div className="flex flex-col">
                        <span className="font-medium text-foreground">{handover.recipient?.name}</span>
                        <span className="text-xs text-muted-foreground">{handover.recipient?.memberId}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-amber-400">
                      {formatCurrency(handover.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center text-muted-foreground">
                        <Calendar className="w-3 h-3 mr-1.5" />
                        {new Date(handover.handoverDate).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-medium bg-amber-500/10 text-amber-500 border border-amber-500/20">
                        {handover.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground max-w-[200px] truncate">
                      {handover.notes || "-"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => {
                            setEditData(handover);
                            setIsModalOpen(true);
                          }}
                          className="p-2 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-colors"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                    
                        <button
                          onClick={() => {
                            setDeleteId(handover.id);
                            setIsDeleteModalOpen(true);
                          }}
                          className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile View */}
        <div className="md:hidden space-y-4">
          {loading ? (
            <div className="py-8 text-center text-muted-foreground">
              <div className="flex items-center justify-center space-x-2">
                <div className="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
                <span>Loading...</span>
              </div>
            </div>
          ) : filteredHandovers.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground flex flex-col items-center justify-center border border-dashed border-border/50 rounded-xl bg-background/30">
              <HandCoins className="w-12 h-12 mb-3 opacity-20" />
              <p>No Fund Handovers Yet</p>
            </div>
          ) : (
            filteredHandovers.map((handover) => (
              <div key={handover.id} className="p-4 rounded-xl border border-border/50 bg-background/50 space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-medium text-foreground">{handover.recipient?.name}</h3>
                    <p className="text-xs text-muted-foreground">{handover.recipient?.memberId}</p>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-amber-500/10 text-amber-500 border border-amber-500/20">
                    {handover.status}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">Amount</p>
                    <p className="font-medium text-amber-400">{formatCurrency(handover.amount)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-0.5">Date</p>
                    <div className="flex items-center text-foreground">
                      <Calendar className="w-3 h-3 mr-1" />
                      {new Date(handover.handoverDate).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                
                {handover.notes && (
                  <div className="pt-2 border-t border-border/50">
                    <p className="text-xs text-muted-foreground mb-0.5">Notes</p>
                    <p className="text-sm text-foreground">{handover.notes}</p>
                  </div>
                )}
                <div className="flex gap-2 pt-3 border-t border-border/50">
                  <button
                    onClick={() => {
                      setEditData(handover);
                      setIsModalOpen(true);
                    }}
                    className="flex-1 py-2 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center gap-2"
                  >
                    <Pencil className="w-4 h-4" />
                    Edit
                  </button>
                
                  <button
                    onClick={() => {
                      setDeleteId(handover.id);
                      setIsDeleteModalOpen(true);
                    }}
                    className="flex-1 py-2 rounded-lg bg-red-500/10 text-red-400 flex items-center justify-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </GlassCard>

      <AddHandoverModal 
        isOpen={isModalOpen} 
        onClose={() => { setIsModalOpen(false); setEditData(null); refetchData(); }} 
        members={members} 
      editData={editData}
      />
      {isDeleteModalOpen && typeof document !== 'undefined' && createPortal(
  <div 
    className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm"
    onClick={() => {
      setIsDeleteModalOpen(false);
      setDeleteId(null);
    }}
  >
    <div 
      className="bg-card border border-border rounded-xl p-6 w-[90%] max-w-[420px] shadow-2xl relative"
      onClick={(e) => e.stopPropagation()}
    >
      <h3 className="text-lg font-semibold mb-2 text-foreground">
        Delete Handover
      </h3>

      <p className="text-muted-foreground mb-6">
        Are you sure you want to delete this handover?
      </p>

      <div className="flex justify-end gap-3">
        <button
          onClick={() => {
            setIsDeleteModalOpen(false);
            setDeleteId(null);
          }}
          className="px-4 py-2 rounded-lg border border-border hover:bg-white/5 transition-colors"
        >
          Cancel
        </button>

        <button
          onClick={handleDelete}
          disabled={isDeleting}
          className="px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors disabled:opacity-50"
        >
          {isDeleting ? "Deleting..." : "Delete"}
        </button>
      </div>
    </div>
  </div>,
  document.body
)}
    </div>
  );
}
