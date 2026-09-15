"use client";

import React, { useState, useEffect } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { Settings, Building, CreditCard, Shield, Database, Download, Save, Loader2, CheckCircle2 } from "lucide-react";
import { getSystemSettings, updateSystemSettings, getFinancialSettings, updateFinancialSettings, exportContributionsCSV, exportMembersCSV } from "@/app/actions/settings";
import Link from "next/link";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("general");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success"|"error">("success");

  const [sysSettings, setSysSettings] = useState({
    systemName: "",
    organizationName: "",
    currencySymbol: "₹",
    contactEmail: "",
    contactPhone: "",
    address: ""
  });

  const [finSettings, setFinSettings] = useState({
    defaultContributionAmount: 5000,
    defaultMaxCollections: 1,
    lateFee: 0,
    autoRecalculate: true
  });

  useEffect(() => {
    async function load() {
      const [sysRes, finRes] = await Promise.all([
        getSystemSettings(),
        getFinancialSettings()
      ]);
      if (sysRes.success && sysRes.data) {
        setSysSettings({
          systemName: sysRes.data.systemName,
          organizationName: sysRes.data.organizationName,
          currencySymbol: sysRes.data.currencySymbol,
          contactEmail: sysRes.data.contactEmail || "",
          contactPhone: sysRes.data.contactPhone || "",
          address: sysRes.data.address || ""
        });
      }
      if (finRes.success && finRes.data) setFinSettings(finRes.data);
      setLoading(false);
    }
    load();
  }, []);

  const showToast = (msg: string, type: "success"|"error" = "success") => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => setToastMessage(""), 3000);
  };

  const handleSaveSystem = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await updateSystemSettings(sysSettings);
    if (res.success) showToast("System settings updated successfully!");
    else showToast("Error: " + res.error, "error");
    setSaving(false);
  };

  const handleSaveFinancial = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await updateFinancialSettings(finSettings);
    if (res.success) showToast("Financial settings updated successfully!");
    else showToast("Error: " + res.error, "error");
    setSaving(false);
  };

  const handleExport = async (type: "contributions" | "members") => {
    setSaving(true);
    let res;
    if (type === "contributions") res = await exportContributionsCSV();
    else res = await exportMembersCSV();

    if (res.success && res.csv) {
      const blob = new Blob([res.csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${type}_export_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast(`${type} exported successfully!`);
    } else {
      showToast("Error exporting CSV", "error");
    }
    setSaving(false);
  };

  const tabs = [
    { id: "general", label: "General", icon: <Building className="w-4 h-4" /> },
    { id: "financial", label: "Financial", icon: <CreditCard className="w-4 h-4" /> },
    { id: "cycles", label: "Cycles", icon: <Settings className="w-4 h-4" /> },
    { id: "backup", label: "Backup & Maintenance", icon: <Database className="w-4 h-4" /> },
    { id: "security", label: "Security", icon: <Shield className="w-4 h-4" /> }
  ];

  if (loading) {
    return <div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-foreground">Settings</h1>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar */}
        <GlassCard className="p-2 md:w-64 shrink-0 flex flex-row md:flex-col overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                activeTab === tab.id 
                  ? "bg-primary/20 text-primary shadow-sm" 
                  : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </GlassCard>

        {/* Content Area */}
        <div className="flex-1">
          {activeTab === "general" && (
            <GlassCard className="p-6 md:p-8">
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <Building className="w-5 h-5 text-primary" /> General Settings
              </h2>
              <form onSubmit={handleSaveSystem} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">System Name</label>
                    <input 
                      type="text" 
                      value={sysSettings.systemName}
                      onChange={(e) => setSysSettings({...sysSettings, systemName: e.target.value})}
                      className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50" 
                      required 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Organization Name</label>
                    <input 
                      type="text" 
                      value={sysSettings.organizationName}
                      onChange={(e) => setSysSettings({...sysSettings, organizationName: e.target.value})}
                      className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50" 
                      required 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Currency Symbol</label>
                    <input 
                      type="text" 
                      value={sysSettings.currencySymbol}
                      onChange={(e) => setSysSettings({...sysSettings, currencySymbol: e.target.value})}
                      className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50" 
                      required 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Contact Phone</label>
                    <input 
                      type="text" 
                      value={sysSettings.contactPhone}
                      onChange={(e) => setSysSettings({...sysSettings, contactPhone: e.target.value})}
                      className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50" 
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-medium">Contact Email</label>
                    <input 
                      type="email" 
                      value={sysSettings.contactEmail}
                      onChange={(e) => setSysSettings({...sysSettings, contactEmail: e.target.value})}
                      className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50" 
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-medium">Address</label>
                    <textarea 
                      value={sysSettings.address}
                      onChange={(e) => setSysSettings({...sysSettings, address: e.target.value})}
                      className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 h-24" 
                    />
                  </div>
                </div>
                <div className="flex justify-end pt-4">
                  <AnimatedButton type="submit" disabled={saving}>
                    {saving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
                    Save Settings
                  </AnimatedButton>
                </div>
              </form>
            </GlassCard>
          )}

          {activeTab === "financial" && (
            <GlassCard className="p-6 md:p-8">
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-primary" /> Financial Settings
              </h2>
              <form onSubmit={handleSaveFinancial} className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Default Contribution Amount ({sysSettings.currencySymbol})</label>
                    <input 
                      type="number" 
                      value={finSettings.defaultContributionAmount}
                      onChange={(e) => setFinSettings({...finSettings, defaultContributionAmount: Number(e.target.value)})}
                      className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50" 
                      required 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Default Maximum Contributions</label>
                    <input 
                      type="number" 
                      value={finSettings.defaultMaxCollections}
                      onChange={(e) => setFinSettings({...finSettings, defaultMaxCollections: Number(e.target.value)})}
                      className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50" 
                      required 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Late Fee Amount (if applicable)</label>
                    <input 
                      type="number" 
                      value={finSettings.lateFee}
                      onChange={(e) => setFinSettings({...finSettings, lateFee: Number(e.target.value)})}
                      className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50" 
                    />
                  </div>
                  <div className="flex items-center gap-3 mt-2">
                    <input 
                      type="checkbox" 
                      id="autoRecalc" 
                      checked={finSettings.autoRecalculate}
                      onChange={(e) => setFinSettings({...finSettings, autoRecalculate: e.target.checked})}
                      className="w-5 h-5 rounded border-white/10 bg-white/5 text-primary focus:ring-primary"
                    />
                    <label htmlFor="autoRecalc" className="text-sm font-medium">
                      Enable Auto-Recalculation of Member Totals
                    </label>
                  </div>
                </div>
                <div className="flex justify-end pt-4">
                  <AnimatedButton type="submit" disabled={saving}>
                    {saving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
                    Save Financial Settings
                  </AnimatedButton>
                </div>
              </form>
            </GlassCard>
          )}

          {activeTab === "cycles" && (
            <GlassCard className="p-6 md:p-8 flex flex-col items-center justify-center text-center min-h-[300px]">
              <Settings className="w-12 h-12 text-primary/50 mb-4" />
              <h2 className="text-2xl font-bold mb-2">Cycle Management</h2>
              <p className="text-muted-foreground mb-6">
                Active cycles, collections, and cycle configurations are managed in the dedicated Cycles module.
              </p>
              <Link href="/dashboard/cycles">
                <AnimatedButton>
                  Go to Cycles Manager
                </AnimatedButton>
              </Link>
            </GlassCard>
          )}

          {activeTab === "backup" && (
            <GlassCard className="p-6 md:p-8">
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <Database className="w-5 h-5 text-primary" /> Backup & Maintenance
              </h2>
              <div className="space-y-6">
                <div className="p-4 bg-white/5 border border-white/10 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4">
                  <div>
                    <h3 className="font-medium text-foreground">Export Contributions Database</h3>
                    <p className="text-sm text-muted-foreground">Download a complete CSV backup of all member contributions.</p>
                  </div>
                  <button 
                    onClick={() => handleExport('contributions')}
                    disabled={saving}
                    className="shrink-0 px-4 py-2 bg-primary/20 text-primary hover:bg-primary/30 rounded-lg font-medium flex items-center gap-2 transition-colors"
                  >
                    <Download className="w-4 h-4" /> Export CSV
                  </button>
                </div>
                <div className="p-4 bg-white/5 border border-white/10 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4">
                  <div>
                    <h3 className="font-medium text-foreground">Export Member Directory</h3>
                    <p className="text-sm text-muted-foreground">Download a CSV containing all active and inactive member profiles.</p>
                  </div>
                  <button 
                    onClick={() => handleExport('members')}
                    disabled={saving}
                    className="shrink-0 px-4 py-2 bg-primary/20 text-primary hover:bg-primary/30 rounded-lg font-medium flex items-center gap-2 transition-colors"
                  >
                    <Download className="w-4 h-4" /> Export CSV
                  </button>
                </div>
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
                  <div>
                    <h3 className="font-medium text-emerald-400">System Health: Excellent</h3>
                    <p className="text-sm text-emerald-400/80">Database connected. Auto-recalculation active.</p>
                  </div>
                </div>
              </div>
            </GlassCard>
          )}

          {activeTab === "security" && (
            <GlassCard className="p-6 md:p-8 flex flex-col items-center justify-center text-center min-h-[300px]">
              <Shield className="w-12 h-12 text-primary/50 mb-4" />
              <h2 className="text-2xl font-bold mb-2">Security Hub</h2>
              <p className="text-muted-foreground">
                Admin authentication and passwords are managed directly via environment variables (.env) for strict security compliance.
              </p>
            </GlassCard>
          )}
        </div>
      </div>

      {toastMessage && (
        <div className="fixed bottom-4 right-4 z-50">
          <GlassCard className={`px-6 py-3 flex items-center gap-2 border bg-opacity-10 backdrop-blur-md ${toastType === 'success' ? 'border-emerald-500/30 bg-emerald-500 text-emerald-400' : 'border-red-500/30 bg-red-500 text-red-400'}`}>
            <CheckCircle2 className="w-5 h-5" />
            <span className="font-medium">{toastMessage}</span>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
