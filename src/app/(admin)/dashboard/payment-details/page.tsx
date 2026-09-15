"use client";

import React, { useState, useEffect } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Building2, Save, Loader2, QrCode, Copy, CheckCircle2, Check } from "lucide-react";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { getPaymentDetails, savePaymentDetails } from "@/app/actions/payment";

export default function PaymentDetailsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [formData, setFormData] = useState({
    accountName: "",
    bankName: "",
    accountNumber: "",
    ifscCode: "",
    branchName: "",
    upiId: "",
    qrCodeUrl: ""
  });

  useEffect(() => {
    async function load() {
      const data = await getPaymentDetails();
      if (data) {
        setFormData({
          accountName: data.accountName || "",
          bankName: data.bankName || "",
          accountNumber: data.accountNumber || "",
          ifscCode: data.ifscCode || "",
          branchName: data.branchName || "",
          upiId: data.upiId || "",
          qrCodeUrl: data.qrCodeUrl || ""
        });
      }
      setLoading(false);
    }
    load();
  }, []);

  
  const copyToClipboard = async (text: string) => {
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
      setToastMessage("UPI ID Copied Successfully");
      setCopiedUpi(true);
      setTimeout(() => {
        setCopiedUpi(false);
        setToastMessage("");
      }, 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess(false);

    try {
      const res = await savePaymentDetails(formData);
      if (res?.success) {
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      } else {
        setError(res?.error || "Failed to save payment details");
      }
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-muted-foreground">Loading payment details...</div>;
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-emerald-500 text-white px-6 py-3 rounded-full shadow-lg font-medium flex items-center gap-2 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-5 h-5" />
          {toastMessage}
        </div>
      )}

      <div>
        <h1 className="text-3xl font-bold tracking-tight">Payment Details</h1>
        <p className="text-muted-foreground mt-1">Manage global payment instructions for members.</p>
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive font-medium">
          {error}
        </div>
      )}

      {success && (
        <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 font-medium">
          Payment details successfully updated!
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <GlassCard className="p-6">
          <h3 className="text-xl font-bold flex items-center gap-2 mb-6">
            <Building2 className="w-5 h-5 text-primary" />
            Bank Account Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Account Holder Name</label>
              <input
                required
                type="text"
                value={formData.accountName}
                onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
                className="w-full bg-background/50 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-colors"
                placeholder="e.g. FundFlow"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Bank Name</label>
              <input
                required
                type="text"
                value={formData.bankName}
                onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                className="w-full bg-background/50 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-colors"
                placeholder="e.g. State Bank of India"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Account Number</label>
              <input
                required
                type="text"
                value={formData.accountNumber}
                onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                className="w-full bg-background/50 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-colors"
                placeholder="Account Number"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">IFSC Code</label>
              <input
                required
                type="text"
                value={formData.ifscCode}
                onChange={(e) => setFormData({ ...formData, ifscCode: e.target.value.toUpperCase() })}
                className="w-full bg-background/50 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-colors uppercase"
                placeholder="IFSC Code"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium text-muted-foreground">Branch Name (Optional)</label>
              <input
                type="text"
                value={formData.branchName}
                onChange={(e) => setFormData({ ...formData, branchName: e.target.value })}
                className="w-full bg-background/50 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-colors"
                placeholder="Branch Name"
              />
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <h3 className="text-xl font-bold flex items-center gap-2 mb-6">
            <QrCode className="w-5 h-5 text-accent" />
            UPI & QR Code
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">UPI ID (Optional)</label>
                <input
                  type="text"
                  value={formData.upiId}
                  onChange={(e) => setFormData({ ...formData, upiId: e.target.value })}
                  className="w-full bg-background/50 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-colors"
                  placeholder="e.g. fund cyclefund@upi"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">QR Code Image URL (Optional)</label>
                <input
                  type="text"
                  value={formData.qrCodeUrl}
                  onChange={(e) => setFormData({ ...formData, qrCodeUrl: e.target.value })}
                  className="w-full bg-background/50 border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50 transition-colors"
                  placeholder="https://example.com/qr.png"
                />
                <p className="text-xs text-muted-foreground">Provide a direct URL to the QR code image. Members will scan this to pay.</p>
              </div>
            </div>
            <div className="flex flex-col items-center justify-center border-2 border-dashed border-white/10 rounded-2xl p-4 bg-background/30">
              {formData.qrCodeUrl ? (
                <div className="flex flex-col items-center gap-4">
                  <img src={formData.qrCodeUrl} alt="QR Code Preview" className="max-w-[200px] rounded-lg shadow-lg" onError={(e) => (e.currentTarget.style.display = 'none')} />
                  {formData.upiId && (
                    <button 
                      type="button"
                      onClick={() => copyToClipboard(formData.upiId)}
                      className="w-full py-2.5 px-4 bg-primary/20 text-primary hover:bg-primary/30 transition-colors rounded-lg font-medium flex items-center justify-center gap-2"
                    >
                      {copiedUpi ? (
                        <>
                          <Check className="w-4 h-4" />
                          Copied ✓
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copy UPI ID
                        </>
                      )}
                    </button>
                  )}
                </div>
              ) : (
                <div className="text-center text-muted-foreground">
                  <QrCode className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No QR code provided</p>
                </div>
              )}
            </div>
          </div>
        </GlassCard>

        <div className="flex justify-end">
          <AnimatedButton type="submit" disabled={saving} className="min-w-[200px] flex items-center justify-center gap-2">
            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Save className="w-5 h-5" /> Save Payment Details</>}
          </AnimatedButton>
        </div>
      </form>
    </div>
  );
}
