"use client";

import React from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend
} from "recharts";
import { formatCurrency, formatDate } from "@/lib/utils";
import { CheckCircle2, ArrowRight, ArrowLeftRight } from "lucide-react";

const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6'];

export function AdminAnalytics({ data, totalContributions, totalHandovers }: { data: any, totalContributions: number, totalHandovers: number }) {
  if (!data) return (
    <div className="h-[300px] flex items-center justify-center text-muted-foreground bg-secondary/20 rounded-xl border border-dashed border-border/50">
      <p>No financial data available</p>
    </div>
  );

  const { contributionTrend, handoverTrend, memberStatusStats, recentActivity } = data;

  // Comparison Data
  const comparisonData = [
    { name: 'Collected', amount: Number(totalContributions || 0) },
    { name: 'Distributed', amount: Number(totalHandovers || 0) }
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background/95 border border-border/50 p-3 rounded-lg shadow-xl backdrop-blur-md">
          <p className="font-medium text-sm mb-1">{label}</p>
          <p className="font-bold text-primary">
            {formatCurrency(Number(payload[0].value || 0))}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-2 gap-6">
        
        {/* Contribution Trend */}
        <GlassCard className="p-5 flex flex-col">
          <h3 className="font-semibold text-sm mb-4">Contribution Trend</h3>
          {contributionTrend && contributionTrend.length > 0 ? (
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={contributionTrend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                  <XAxis dataKey="date" stroke="rgba(255,255,255,0.5)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => new Date(val).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} />
                  <YAxis stroke="rgba(255,255,255,0.5)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val/1000}k`} />
                  <RechartsTooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorAmount)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">No contribution data</div>
          )}
        </GlassCard>

        {/* Handover Trend */}
        <GlassCard className="p-5 flex flex-col">
          <h3 className="font-semibold text-sm mb-4">Fund Handover Timeline</h3>
          {handoverTrend && handoverTrend.length > 0 ? (
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={handoverTrend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                  <XAxis dataKey="date" stroke="rgba(255,255,255,0.5)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => new Date(val).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} />
                  <YAxis stroke="rgba(255,255,255,0.5)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val/1000}k`} />
                  <RechartsTooltip content={<CustomTooltip />} />
                  <Bar dataKey="amount" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">No handover data</div>
          )}
        </GlassCard>

        {/* Collection vs Distribution */}
        <GlassCard className="p-5 flex flex-col">
          <h3 className="font-semibold text-sm mb-4">Collections vs Distributions</h3>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} layout="vertical" margin={{ top: 10, right: 30, left: 40, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" horizontal={false} />
                <XAxis type="number" stroke="rgba(255,255,255,0.5)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val/1000}k`} />
                <YAxis dataKey="name" type="category" stroke="rgba(255,255,255,0.8)" fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip content={<CustomTooltip />} />
                <Bar dataKey="amount" radius={[0, 4, 4, 0]} barSize={32}>
                  {comparisonData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 0 ? '#10b981' : '#f59e0b'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Member Status */}
        <GlassCard className="p-5 flex flex-col">
          <h3 className="font-semibold text-sm mb-4">Member Status</h3>
          {memberStatusStats && memberStatusStats.length > 0 ? (
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={memberStatusStats}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {memberStatusStats.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: 'none', borderRadius: '8px' }}
                    itemStyle={{ color: '#fff', fontWeight: 'bold' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">No member data</div>
          )}
        </GlassCard>
      </div>

      {/* Recent Activity Timeline */}
      <GlassCard className="p-6">
        <h3 className="font-semibold text-lg mb-6">Recent Activity Timeline</h3>
        {recentActivity && recentActivity.length > 0 ? (
          <div className="space-y-4">
            {recentActivity.map((activity: any) => (
              <div key={activity.id} className="flex items-center justify-between p-4 rounded-xl bg-secondary/10 hover:bg-secondary/20 transition-colors border border-border/30">
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-lg ${
                    activity.type === 'CONTRIBUTION' ? 'bg-emerald-500/10 text-emerald-400' : 
                    activity.type === 'HANDOVER' ? 'bg-amber-500/10 text-amber-400' :
                    'bg-blue-500/10 text-blue-400'
                  }`}>
                    {activity.type === 'CONTRIBUTION' && <ArrowRight className="w-5 h-5" />}
                    {activity.type === 'HANDOVER' && <CheckCircle2 className="w-5 h-5" />}
                    {activity.type === 'TRANSACTION' && <ArrowLeftRight className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{activity.member}</p>
                    <p className="text-xs text-muted-foreground">{activity.action}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-bold text-sm ${
                    activity.type === 'CONTRIBUTION' ? 'text-emerald-400' : 
                    activity.type === 'HANDOVER' ? 'text-amber-400' :
                    'text-foreground'
                  }`}>
                    {activity.type === 'HANDOVER' ? '-' : '+'}{formatCurrency(Number(activity.amount || 0))}
                  </p>
                  <p className="text-xs text-muted-foreground">{formatDate(activity.date)}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">No recent activity found</div>
        )}
      </GlassCard>
    </div>
  );
}
