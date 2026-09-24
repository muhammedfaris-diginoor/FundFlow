"use client";

import React, { useState, useEffect } from "react";
import { Search, Plus, MoreVertical, Edit2, Trash2, Power, User, MapPin, Phone } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { getMembersList, deleteMember, toggleMemberStatus } from "@/app/actions/members";
import { MemberModal } from "@/components/admin/MemberModal";
import { formatCurrency } from "@/lib/utils";

export default function MembersPage() {
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<any>(null);

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const res = await getMembersList(searchQuery, filterStatus);
        const data = res.data;
      setMembers(data || []);
    } catch (err) {
      console.error(err);
      setMembers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, [searchQuery, filterStatus]);

  const handleAdd = () => {
    setSelectedMember(null);
    setIsModalOpen(true);
  };

  const handleEdit = (member: any) => {
    setSelectedMember(member);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this member?")) {
      await deleteMember(id);
      fetchMembers();
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    await toggleMemberStatus(id, currentStatus);
    fetchMembers();
  };

  return (
    <div className="space-y-6">
      <MemberModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        member={selectedMember}
        onSuccess={fetchMembers}
      />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">Members Directory</h2>
          <p className="text-muted-foreground mt-1">Manage all FundFlow members, contacts, and statuses.</p>
        </div>
        <button 
          onClick={handleAdd}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors shadow-[0_0_15px_rgba(16,185,129,0.3)] flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Member
        </button>
      </div>

      <GlassCard className="p-0 overflow-hidden">
        <div className="p-6 border-b border-border/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            {/* Search */}
            <div className="relative w-full sm:w-64 group">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <input 
                type="text" 
                placeholder="Search members..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-h-[44px] bg-background/50 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-primary/50 transition-colors"
              />
            </div>
            {/* Filter */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="min-h-[44px] bg-background/50 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-primary/50 transition-colors appearance-none"
            >
              <option value="All" className="bg-background">All Status</option>
              <option value="ACTIVE" className="bg-background">Active</option>
              <option value="INACTIVE" className="bg-background">Inactive</option>
              <option value="SUSPENDED" className="bg-background">Suspended</option>
            </select>
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-white/[0.02] text-muted-foreground">
              <tr>
                <th className="px-6 py-4 font-medium">Member ID</th>
                <th className="px-6 py-4 font-medium">Name</th>
                <th className="px-6 py-4 font-medium">Contact & Location</th>
                <th className="px-6 py-4 font-medium text-right">Contribution</th>
                <th className="px-6 py-4 font-medium text-center">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/20">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">Loading members...</td>
                </tr>
              ) : members.length > 0 ? (
                members.map((member) => (
                  <tr key={member.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4 font-mono text-xs text-muted-foreground">{member.memberId}</td>
                    <td className="px-6 py-4 font-medium flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="w-4 h-4 text-primary" />
                      </div>
                      {member.name}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      <div className="flex flex-col gap-1 text-xs">
                        {member.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {member.phone}</span>}
                        {member.place && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {member.place}</span>}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-primary">
                      {formatCurrency(member.totalContribution)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${member.status === 'ACTIVE' ? 'bg-primary/10 text-primary border-primary/20' : 'bg-destructive/10 text-destructive border-destructive/20'}`}>
                        {member.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleToggleStatus(member.id, member.status)} className="p-2 hover:bg-white/10 rounded-md transition-colors" title="Toggle Status">
                          <Power className={`w-4 h-4 ${member.status === 'ACTIVE' ? 'text-destructive' : 'text-primary'}`} />
                        </button>
                        <button onClick={() => handleEdit(member)} className="p-2 hover:bg-white/10 rounded-md transition-colors" title="Edit">
                          <Edit2 className="w-4 h-4 text-muted-foreground" />
                        </button>
                        <button onClick={() => handleDelete(member.id)} className="p-2 hover:bg-destructive/10 rounded-md transition-colors" title="Delete">
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">No Members Found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile View */}
        <div className="md:hidden flex flex-col divide-y divide-border/20">
          {loading ? (
             <div className="p-12 text-center text-muted-foreground">Loading members...</div>
          ) : members.length > 0 ? (
            members.map((member) => (
              <div key={member.id} className="p-4 flex flex-col gap-3 hover:bg-white/[0.02] transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-medium">{member.name}</h4>
                      <p className="font-mono text-xs text-muted-foreground mt-0.5">{member.memberId}</p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${member.status === 'ACTIVE' ? 'bg-primary/10 text-primary border-primary/20' : 'bg-destructive/10 text-destructive border-destructive/20'}`}>
                    {member.status}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-2 mt-2 bg-black/20 p-3 rounded-xl border border-white/5">
                  <div className="flex flex-col">
                    <span className="text-xs text-muted-foreground">Contact</span>
                    <span className="text-sm">{member.phone || '-'}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs text-muted-foreground">Location</span>
                    <span className="text-sm">{member.place || '-'}</span>
                  </div>
                  <div className="flex flex-col col-span-2 mt-1 pt-2 border-t border-white/5">
                    <span className="text-xs text-muted-foreground">Contribution</span>
                    <span className="text-sm font-medium text-primary">{formatCurrency(member.totalContribution)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 mt-2">
                  <button onClick={() => handleToggleStatus(member.id, member.status)} className="flex-1 p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors text-sm flex items-center justify-center gap-2">
                    <Power className={`w-4 h-4 ${member.status === 'ACTIVE' ? 'text-destructive' : 'text-primary'}`} />
                    {member.status === 'ACTIVE' ? 'Disable' : 'Enable'}
                  </button>
                  <button onClick={() => handleEdit(member)} className="flex-1 p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors text-sm flex items-center justify-center gap-2">
                    <Edit2 className="w-4 h-4" /> Edit
                  </button>
                  <button onClick={() => handleDelete(member.id)} className="p-2 bg-destructive/10 hover:bg-destructive/20 text-destructive rounded-lg transition-colors text-sm flex items-center justify-center">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="p-12 text-center text-muted-foreground">No Members Found</div>
          )}
        </div>
      </GlassCard>
    </div>
  );
}
