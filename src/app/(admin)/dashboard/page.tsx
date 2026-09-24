import { Suspense } from "react";
import DashboardClient from "./DashboardClient";
import { getMembersList } from "@/app/actions/members";
import { getAdminDashboardStats } from "@/app/actions/dashboard";

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const [membersRes, stats] = await Promise.all([
    getMembersList(),
    getAdminDashboardStats()
  ]);

  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardClient members={membersRes?.data || []} stats={stats || fallbackStats} />
    </Suspense>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="flex justify-between items-center">
        <div className="h-10 w-48 bg-white/10 rounded-xl" />
        <div className="flex gap-3">
          <div className="h-10 w-32 bg-white/5 rounded-xl border border-white/10" />
          <div className="h-10 w-32 bg-white/5 rounded-xl border border-white/10" />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 mb-8">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-28 bg-white/5 rounded-xl border border-white/10" />
        ))}
      </div>
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
           <div className="h-96 w-full bg-white/5 rounded-xl border border-white/10" />
        </div>
        <div className="space-y-8">
           <div className="h-96 w-full bg-white/5 rounded-xl border border-white/10" />
        </div>
      </div>
    </div>
  );
}

const fallbackStats = {
  totalMembers: 0,
  totalContributions: 0,
  totalHandovers: 0,
  availableCashBalance: 0,
  totalOutstandingContributions: 0,
  totalBeneficiaryReceivables: 0,
  totalCreditBalance: 0,
  pendingList: [],
  analytics: null
};
