"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { GlassCard } from "@/components/ui/GlassCard";
import { Search, User, Briefcase, ArrowRight, X } from "lucide-react";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { useRouter } from "next/navigation";
import { Portal } from "@/components/ui/Portal";
import { getMembersList } from "@/app/actions/members";
import { formatCurrency } from "@/lib/utils";

export default function MemberSelectionPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [members, setMembers] = useState<any[]>([]);
  const [selectedMember, setSelectedMember] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMembersList().then(data => {
      // Only show active members in public selection
      const membersData = data?.data || [];
      setMembers(membersData.filter((m: any) => m.status === 'ACTIVE'));
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setMembers([]);
      setLoading(false);
    });
  }, []);

  const filteredMembers = members.filter(member => 
    member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    member.memberId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    if (selectedMember) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => { document.body.style.overflow = "unset"; };
  }, [selectedMember]);

  return (
    <div className="container mx-auto px-4 py-24 min-h-screen relative">
      <SectionTitle 
        title="Select Member Profile" 
        subtitle="Access your dedicated dashboard by selecting your profile below."
        align="center"
      />

      {/* Search Bar */}
      <div className="max-w-xl mx-auto mb-16 relative group">
        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
          <Search className="w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
        </div>
        <input
          type="text"
          placeholder="Search members by name or ID..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full h-14 pl-12 pr-4 bg-background/50 backdrop-blur-xl border border-white/10 rounded-2xl focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all text-foreground placeholder:text-muted-foreground shadow-lg"
        />
        <div className="absolute inset-0 -z-10 bg-primary/20 rounded-2xl blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-500" />
      </div>

      {/* Member Grid */}
      <motion.div 
        className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        layout
      >
        <AnimatePresence>
          {loading ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="col-span-full text-center py-20 text-muted-foreground">
              Loading members...
            </motion.div>
          ) : filteredMembers.map((member) => (
            <motion.div
              key={member.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
              onClick={() => setSelectedMember(member)}
              className="cursor-pointer"
            >
              <GlassCard className="group hover:bg-white/[0.03] border-white/10 hover:border-primary/40 transition-all duration-300">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <User className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">{member.name}</h3>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Briefcase className="w-3 h-3" /> {member.memberId}
                    </p>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Empty State */}
      {!loading && filteredMembers.length === 0 && (
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          className="text-center py-20 text-muted-foreground"
        >
          No members found matching "{searchQuery}"
        </motion.div>
      )}

      {/* Glass Modal for Confirmation */}
      <Portal>
        <AnimatePresence>
          {selectedMember && (
            <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center p-0 sm:p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedMember(null)}
                className="absolute inset-0 bg-background/80 backdrop-blur-md"
              />
              
              <motion.div
                initial={{ opacity: 0, y: "100%" }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="relative w-full sm:max-w-md mt-auto sm:mt-0 flex flex-col max-h-[90vh]"
              >
                <GlassCard className="p-8 border-primary/30 shadow-[0_0_50px_rgba(16,185,129,0.15)] bg-background/95 rounded-t-3xl sm:rounded-2xl rounded-b-none sm:rounded-b-2xl pb-safe flex-1 overflow-y-auto">
                  <button 
                    onClick={() => setSelectedMember(null)}
                    className="absolute top-4 right-4 p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-white/10 transition-colors text-muted-foreground hover:text-foreground z-10"
                  >
                    <X className="w-5 h-5" />
                  </button>

                  <div className="text-center mb-8 pt-4 sm:pt-0">
                    <div className="w-20 h-20 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto mb-4">
                      <User className="w-10 h-10 text-primary" />
                    </div>
                    <h2 className="text-2xl font-bold">{selectedMember.name}</h2>
                    <p className="text-accent">{selectedMember.memberId}</p>
                  </div>

                  <div className="space-y-4 mb-8 p-4 rounded-xl bg-black/20 border border-white/5">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Contribution</span>
                      <span className="font-semibold">{formatCurrency(selectedMember.totalContribution)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Member Since</span>
                      <span className="font-semibold">{new Date(selectedMember.joinedAt).getFullYear()}</span>
                    </div>
                  </div>

                  <div className="sticky bottom-0 pt-4 bg-background/95 backdrop-blur-md pb-4 sm:pb-0 mt-4 -mx-6 px-6 sm:mx-0 sm:px-0 border-t border-white/5 sm:border-0 sm:bg-transparent">
                    <AnimatedButton 
                      className="w-full min-h-[44px] py-4 text-lg"
                      onClick={() => router.push(`/members/${selectedMember.id}/dashboard`)}
                    >
                      Enter Dashboard <ArrowRight className="w-5 h-5 ml-2" />
                    </AnimatedButton>
                  </div>
                </GlassCard>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </Portal>
    </div>
  );
}
