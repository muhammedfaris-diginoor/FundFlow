import React from "react";
import Link from "next/link";
import { TrendingUp } from "lucide-react";
import { ADMIN_ROUTES } from "@/config/navigation";

export function AdminSidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-50 hidden w-64 flex-col border-r border-border/40 bg-background/80 backdrop-blur-xl md:flex">
      <div className="flex h-16 items-center px-6 border-b border-border/40">
                <Link href="/dashboard" className="flex items-center gap-3 group cursor-pointer hover:scale-[1.03] transition-transform duration-300">
          <div className="flex items-center justify-center w-[40px] h-[40px] bg-gradient-to-br from-emerald-400 to-teal-600 rounded-xl shadow-lg shadow-emerald-500/20 group-hover:shadow-emerald-500/40 transition-all duration-300 shrink-0">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <span className="text-white font-bold text-xl md:text-2xl tracking-wide">FundFlow</span>
        </Link>
      </div>
      <div className="flex-1 overflow-auto py-4">
        <nav className="grid items-start px-4 text-sm font-medium gap-2">
          {ADMIN_ROUTES.map((route) => (
            <Link
              key={route.path}
              href={route.path}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-primary/10"
            >
              {route.label}
            </Link>
          ))}
        </nav>
      </div>
    </aside>
  );
}
