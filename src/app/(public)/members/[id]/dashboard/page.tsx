"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { StatCard } from "@/components/ui/StatCard";
import { 
  AlertCircle, 
  Wallet, 
  Clock, 
  ArrowUpRight, 
  ArrowDownRight, 
  Building2, 
  QrCode,
  History,
  CheckCircle2,
  User,
  Copy,
  Megaphone,
  Download
} from "lucide-react";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { getMemberDetails } from "@/app/actions/members";
import { formatCurrency } from "@/lib/utils";

export default function MemberDashboard({ params }: { params: Promise<{ id: string }> }) {
  const [member, setMember] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const resolvedParams = await params;
        const data = await getMemberDetails(resolvedParams.id);
        setMember(data || null);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [params]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
      </div>
    );
  }

  if (!member) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <AlertCircle className="w-12 h-12 text-destructive opacity-50" />
        <h2 className="text-2xl font-bold">Member Not Found</h2>
        <p className="text-muted-foreground">The requested member dashboard does not exist.</p>
      </div>
    );
  }

  const totalFundReceived = member.totalReceived || 0;
  const pendingAmount = member.pendingAmount || 0;
  const pd = member.paymentDetails;

  const copyToClipboard = async (text: string, isUpi: boolean) => {
    if (!text) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.top = "0";
        textArea.style.left = "0";
        textArea.style.position = "fixed";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setToastMessage(isUpi ? "UPI ID Copied" : "Account Number Copied Successfully");
      
      if (isUpi) {
        setCopiedUpi(true);
        setTimeout(() => setCopiedUpi(false), 2000);
      } else {
        setCopiedAccount(true);
        setTimeout(() => setCopiedAccount(false), 2000);
      }
      
      setTimeout(() => setToastMessage(""), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const handleDownloadQr = () => {
    if (!pd?.qrCodeUrl) return;
    const link = document.createElement('a');
    link.href = pd.qrCodeUrl;
    link.download = 'Fund Cycle_Payment_QR.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-24 min-h-screen space-y-8 relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-emerald-500 text-white px-6 py-3 rounded-full shadow-lg font-medium flex items-center gap-2 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-5 h-5" />
          {toastMessage}
        </div>
      )}

      
      {member.announcements?.length > 0 && (
        <div className="space-y-4">
          {member.announcements.map((announcement: any) => (
            <motion.div
              key={announcement.id}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className={`p-4 sm:p-5 rounded-2xl border flex gap-4 items-start \${
                announcement.type === 'Fund Requirement Notice' ? 'bg-orange-500/10 border-orange-500/20 text-orange-500' :
                announcement.type === 'Fund Handover Notice' ? 'bg-primary/10 border-primary/20 text-primary' :
                'bg-blue-500/10 border-blue-500/20 text-blue-400'
              }`}>
                <div className={`mt-1 p-2 rounded-full \${
                  announcement.type === 'Fund Requirement Notice' ? 'bg-orange-500/20' :
                  announcement.type === 'Fund Handover Notice' ? 'bg-primary/20' :
                  'bg-blue-500/20'
                }`}>
                  {announcement.type === 'Fund Requirement Notice' ? <AlertCircle className="w-5 h-5" /> : 
                   announcement.type === 'Fund Handover Notice' ? <Wallet className="w-5 h-5" /> : 
                   <Megaphone className="w-5 h-5" />}
                </div>
                <div>
                  <h4 className="font-bold text-lg mb-1">{announcement.title}</h4>
                  <p className="text-sm opacity-90 leading-relaxed">{announcement.content}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* 1. Header Profile Area */}
      <GlassCard className="p-5 sm:p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
        <div className="flex items-center gap-6 w-full md:w-auto relative z-10">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-primary/10 border-2 border-primary/20 flex items-center justify-center shrink-0">
            <span className="text-xl sm:text-2xl font-bold text-primary">
              {member.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight mb-1 sm:mb-2">{member.name}</h1>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5 bg-background/50 px-2 py-1 rounded-md border border-white/5">
                <User className="w-3.5 h-3.5" />
                {member.memberId}
              </span>
              <span className="flex items-center gap-1.5 bg-background/50 px-2 py-1 rounded-md border border-white/5">
                <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                {member.status}
              </span>
              <span className="flex items-center gap-1.5 bg-background/50 px-2 py-1 rounded-md border border-white/5">
                <Clock className="w-3.5 h-3.5" />
                Joined {new Date(member.joinedAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      </GlassCard>

      
      {/* Contributor Section */}
      <div className="mb-8">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Wallet className="w-5 h-5 text-primary" />
          Contributor Status
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Required Contribution"
            value={member.requiredContribution || 0}
            isCurrency={true}
            icon={<Wallet className="w-5 h-5" />}
          />
          <StatCard
            title="Total Contribution"
            value={member.totalContribution || 0}
            isCurrency={true}
            icon={<ArrowUpRight className="w-5 h-5 text-emerald-400" />}
          />
          <StatCard
            title="Pending Contributions"
            value={member.outstandingContribution || 0}
            isCurrency={true}
            icon={<AlertCircle className="w-5 h-5 text-amber-400" />}
          />
          <StatCard
            title="Credit Balance"
            value={member.creditBalance || 0}
            isCurrency={true}
            icon={<CheckCircle2 className="w-5 h-5 text-emerald-400" />}
          />
        </div>
      </div>

      {/* Beneficiary Section */}
      {member.handoverCount > 0 && (
        <div className="mb-8 p-6 rounded-2xl bg-white/5 border border-white/10">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-accent">
            <ArrowDownRight className="w-5 h-5" />
            Beneficiary Status
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
            <StatCard
              title="Fund Received"
              value={member.totalReceived || 0}
              isCurrency={true}
              icon={<ArrowDownRight className="w-5 h-5 text-accent" />}
            />
            <StatCard
              title="Pending Fund To Receive"
              value={member.beneficiaryPending || 0}
              isCurrency={true}
              icon={<AlertCircle className="w-5 h-5 text-amber-400" />}
            />
          </div>
          
          {member.pendingContributors && member.pendingContributors.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-muted-foreground mb-3">Pending Contributors</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {member.pendingContributors.map((pc: any, i: number) => (
                  <div key={i} className="flex justify-between items-center p-3 rounded-lg bg-black/20 border border-white/5">
                    <span className="text-sm font-medium">{pc.name}</span>
                    <span className="text-sm font-bold text-amber-400">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(pc.outstanding)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column (Main Info) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Payment History */}
          <GlassCard className="p-5 sm:p-6 md:p-8">
            <h3 className="text-xl font-bold flex items-center gap-2 mb-6">
              <History className="w-5 h-5 text-primary" />
              Contribution History
            </h3>
            <div className="space-y-4">
              {member.contributions?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No contributions made yet</p>
                </div>
              ) : (
                member.contributions?.slice(0, 5).map((payment: any) => (
                  <div key={payment.id} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                    <div>
                      <p className="font-semibold">Contribution</p>
                      <p className="text-sm text-muted-foreground">{new Date(payment.paymentDate).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-emerald-400">{formatCurrency(payment.amount)}</p>
                      <p className="text-xs text-muted-foreground">{payment.status}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
            {member.contributions?.length > 5 && (
              <AnimatedButton variant="ghost" className="w-full mt-4 text-primary">
                View All Payments
              </AnimatedButton>
            )}
          </GlassCard>

          {/* Fund History */}
          <GlassCard className="p-5 sm:p-6 md:p-8">
            <h3 className="text-xl font-bold flex items-center gap-2 mb-6">
              <ArrowDownRight className="w-5 h-5 text-accent" />
              Distribution History
            </h3>
            <div className="space-y-4">
              {member.handovers?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No fund handovers received yet</p>
                </div>
              ) : (
                member.handovers?.map((handover: any) => (
                  <div key={handover.id} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                    <div>
                      <p className="font-semibold">Fund Distribution</p>
                      <p className="text-sm text-muted-foreground">{new Date(handover.handoverDate).toLocaleDateString()}</p>
                      {handover.notes && <p className="text-xs text-muted-foreground mt-1 max-w-[200px] truncate">{handover.notes}</p>}
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-amber-400">{formatCurrency(handover.amount)}</p>
                      <p className="text-xs text-muted-foreground">Credited</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </GlassCard>

        </div>

        {/* Right Column (Sidebar actions) */}
        <div className="space-y-8">
          
          <GlassCard className="p-5 sm:p-6 md:p-8 text-center relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <h3 className="text-xl font-bold flex items-center justify-center gap-2 mb-6">
              <QrCode className="w-5 h-5 text-primary" />
              Quick Payment
            </h3>
            
            {pd ? (
              <>
                {pd.qrCodeUrl ? (
                  <>
                    <div className="bg-white p-3 sm:p-4 rounded-2xl inline-block mb-6 shadow-[0_0_30px_rgba(16,185,129,0.2)] max-w-full">
                      <img src={pd.qrCodeUrl} alt="UPI QR Code" className="w-[200px] h-[200px] max-w-full aspect-square object-contain mx-auto" />
                    </div>
                    <AnimatedButton onClick={handleDownloadQr} className="w-full flex items-center justify-center gap-2 mb-6">
                      <Download className="w-4 h-4" /> Download QR
                    </AnimatedButton>
                  </>
                ) : (
                  <div className="mb-6 p-4 border border-white/10 rounded-xl bg-background/50">
                    <p className="text-sm text-muted-foreground">QR Code not provided by admin.</p>
                  </div>
                )}
                
                {pd.upiId && (
                  <div className="flex items-center justify-between p-3 rounded-lg bg-background/50 border border-white/10 mt-2">
                    <div className="text-left overflow-hidden">
                      <p className="text-xs text-muted-foreground">UPI ID</p>
                      <p className="font-medium font-mono text-sm truncate">{pd.upiId}</p>
                    </div>
                    <button 
                      onClick={() => copyToClipboard(pd.upiId, true)}
                      className="text-muted-foreground hover:text-foreground transition-colors p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-white/5 shrink-0 relative z-10"
                    >
                      {copiedUpi ? <span className="flex items-center gap-1 text-emerald-500 text-xs font-medium"><CheckCircle2 className="w-4 h-4" /> Copied ✓</span> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="py-8 text-muted-foreground">
                Payment Details Not Available
              </div>
            )}
          </GlassCard>

          <GlassCard className="p-5 sm:p-6 md:p-8">
            <h3 className="text-xl font-bold flex items-center gap-2 mb-6">
              <Building2 className="w-5 h-5 text-accent" />
              Bank Transfer Details
            </h3>
            
            {pd ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-background/50 border border-white/5 space-y-3">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Bank Name</p>
                    <p className="font-medium">{pd.bankName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Account Name</p>
                    <p className="font-medium">{pd.accountName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Account Number</p>
                    <div className="flex items-center justify-between">
                      <p className="font-mono text-primary font-medium tracking-wider">{pd.accountNumber}</p>
                      <button 
                        onClick={() => copyToClipboard(pd.accountNumber, false)}
                        className="text-muted-foreground hover:text-foreground transition-colors p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-white/5 -mr-2 relative z-10"
                      >
                        {copiedAccount ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">IFSC Code</p>
                    <p className="font-medium font-mono">{pd.ifscCode}</p>
                  </div>
                  {pd.branchName && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Branch</p>
                      <p className="font-medium">{pd.branchName}</p>
                    </div>
                  )}
                </div>
                <p className="text-xs text-accent text-center mt-4">
                  Please include your Member ID ({member.memberId}) in the transfer reference.
                </p>
              </div>
            ) : (
              <div className="py-8 text-center text-muted-foreground">
                Payment Details Not Available
              </div>
            )}
          </GlassCard>

        </div>
      </div>
    </div>
  );
}