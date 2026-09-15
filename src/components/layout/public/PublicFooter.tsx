import React from "react";
import Link from "next/link";
import { TrendingUp } from "lucide-react";
import { PUBLIC_ROUTES } from "@/config/navigation";

export function PublicFooter() {
  return (
    <footer className="border-t border-border/20 bg-background/40 backdrop-blur-md relative overflow-hidden mt-auto">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-[1px] bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
      
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12 mb-12">
          <div className="md:col-span-2 space-y-4">
                        <Link href="/" className="inline-flex items-center gap-3 group cursor-pointer hover:scale-[1.03] transition-transform duration-300">
              <div className="flex items-center justify-center w-[40px] h-[40px] bg-gradient-to-br from-emerald-400 to-teal-600 rounded-xl shadow-lg shadow-emerald-500/20 group-hover:shadow-emerald-500/40 transition-all duration-300 shrink-0">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <span className="text-white font-bold text-xl md:text-2xl tracking-wide">FundFlow</span>
            </Link>
            <p className="text-muted-foreground max-w-sm leading-relaxed">
              Smart Fund & Contribution Management. Track contributions, manage payouts, and monitor finances with complete transparency.
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold text-foreground mb-4">Platform</h4>
            <ul className="space-y-3">
              {PUBLIC_ROUTES.map((route) => (
                <li key={route.path}>
                  <Link href={route.path} className="text-muted-foreground hover:text-primary transition-colors text-sm">
                    {route.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-4">Legal</h4>
            <ul className="space-y-3">
              <li><Link href="#" className="text-muted-foreground hover:text-primary transition-colors text-sm">Privacy Policy</Link></li>
              <li><Link href="#" className="text-muted-foreground hover:text-primary transition-colors text-sm">Terms of Service</Link></li>
              <li><Link href="#" className="text-muted-foreground hover:text-primary transition-colors text-sm">Disclosures</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-border/20 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} FundFlow. All rights reserved.
          </p>
          <div className="flex gap-4">
            {/* Social links placeholders */}
            <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-primary/20 hover:border-primary/50 transition-all cursor-pointer">
              <span className="text-xs text-muted-foreground">in</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-primary/20 hover:border-primary/50 transition-all cursor-pointer">
              <span className="text-xs text-muted-foreground">tw</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
