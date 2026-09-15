import React from "react";
import Link from "next/link";
import { TrendingUp } from "lucide-react";

export function AdminHeader() {
  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-border/40 bg-background/80 px-6 backdrop-blur-xl">
      <div className="flex flex-1 items-center gap-4 md:gap-8">
        {/* Mobile menu toggle would go here */}
                <Link href="/dashboard" className="flex items-center gap-3 group cursor-pointer hover:scale-[1.03] transition-transform duration-300">
          <div className="flex items-center justify-center w-[40px] h-[40px] bg-gradient-to-br from-emerald-400 to-teal-600 rounded-xl shadow-sm shrink-0">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-white font-bold text-xl md:text-2xl tracking-wide m-0 leading-none">FundFlow</h1>
        </Link>
      </div>
      <div className="flex items-center gap-4">
        {/* User profile dropdown would go here */}
        <div className="h-8 w-8 rounded-full bg-primary/20 border border-primary/50" />
      </div>
    </header>
  );
}
