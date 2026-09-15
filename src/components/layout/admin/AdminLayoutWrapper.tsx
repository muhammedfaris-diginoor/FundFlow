"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ADMIN_ROUTES } from "@/config/navigation";
import { TrendingUp, Menu, X, LayoutDashboard, Wallet, Users, ArrowLeftRight, Settings, ChevronLeft, ChevronRight,
  ClipboardList, Megaphone, Receipt, RefreshCw 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

const getIconForRoute = (path: string) => {
  switch (path) {
    case "/dashboard": return <LayoutDashboard className="w-5 h-5 shrink-0" />;
    case "/dashboard/members": return <Users className="w-5 h-5 shrink-0" />;
    case "/dashboard/contributions": return <Wallet className="w-5 h-5 shrink-0" />;
    case "/dashboard/handovers": return <ArrowLeftRight className="w-5 h-5 shrink-0" />;
    case "/dashboard/announcements": return <Megaphone className="w-5 h-5 shrink-0" />;
    case "/dashboard/payment-details": return <Receipt className="w-5 h-5 shrink-0" />;
    case "/dashboard/cycles": return <RefreshCw className="w-5 h-5 shrink-0" />;
    case "/dashboard/settings": return <Settings className="w-5 h-5 shrink-0" />;
    default: return <LayoutDashboard className="w-5 h-5 shrink-0" />;
  }
};

export function AdminLayoutWrapper({ children }: { children: React.ReactNode }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    const handleResize = () => {
      if (window.innerWidth >= 768 && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => { 
      document.body.style.overflow = "unset"; 
      window.removeEventListener("resize", handleResize);
    };
  }, [isMobileMenuOpen]);

  const toggleMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
  const closeMenu = () => setIsMobileMenuOpen(false);
  const toggleCollapse = () => setIsCollapsed(!isCollapsed);

  return (
    <div className="flex min-h-screen w-full bg-background/95 overflow-hidden">
      
      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeMenu}
            className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar (Mobile Drawer + Desktop Fixed/Collapsible) */}
      <aside 
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-white/5 bg-background/90 backdrop-blur-2xl transition-all duration-300 ease-in-out",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
          isCollapsed ? "md:w-20" : "w-72 md:w-64"
        )}
      >
        <div className="flex h-16 items-center justify-between px-4 border-b border-white/5 shrink-0">
          <Link 
            href="/dashboard" 
            className="flex items-center gap-3 group cursor-pointer hover:scale-[1.03] transition-transform duration-300 overflow-hidden whitespace-nowrap" 
            onClick={closeMenu}
          >
            <div className="flex items-center justify-center w-[40px] h-[40px] bg-gradient-to-br from-emerald-400 to-teal-600 rounded-xl shadow-lg shadow-emerald-500/20 group-hover:shadow-emerald-500/40 transition-all duration-300 shrink-0">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <span className="text-white font-bold text-xl md:text-2xl tracking-wide">FundFlow</span>
          </Link>
          <div className="flex items-center gap-2">
            <button className="hidden md:flex p-1.5 text-muted-foreground hover:text-foreground hover:bg-white/5 rounded-lg transition-colors" onClick={toggleCollapse}>
              {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
            </button>
            <button className="md:hidden p-1.5 text-muted-foreground hover:text-foreground hover:bg-white/5 rounded-lg transition-colors" onClick={closeMenu}>
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto overflow-x-hidden py-4 scrollbar-hide flex flex-col justify-between">
          <nav className="flex flex-col px-3 gap-1.5">
            {ADMIN_ROUTES.map((route) => {
              const isActive = pathname === route.path || pathname.startsWith(route.path + "/");
              return (
                <Link
                  key={route.path}
                  href={route.path}
                  onClick={closeMenu}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200 group overflow-hidden whitespace-nowrap",
                    isActive 
                      ? "bg-primary/10 text-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] border border-primary/20" 
                      : "text-muted-foreground hover:text-foreground hover:bg-white/[0.04] border border-transparent"
                  )}
                  title={isCollapsed ? route.label : undefined}
                >
                  <div className={cn("transition-transform duration-200", isActive ? "scale-110" : "group-hover:scale-110")}>
                    {getIconForRoute(route.path)}
                  </div>
                  <span className={cn("transition-opacity duration-200", isCollapsed ? "md:opacity-0 md:w-0" : "opacity-100")}>
                    {route.label}
                  </span>
                </Link>
              );
            })}
          </nav>
          
          <div className="px-3 mt-4">
            <button
              onClick={async () => {
                const { logoutAdmin } = await import("@/app/actions/auth");
                await logoutAdmin();
              }}
              className={cn(
                "w-full flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-200 group overflow-hidden whitespace-nowrap text-destructive hover:bg-destructive/10 border border-transparent",
                isCollapsed ? "justify-center" : ""
              )}
              title={isCollapsed ? "Sign Out" : undefined}
            >
              <div className="transition-transform duration-200 group-hover:scale-110">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-log-out"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
              </div>
              <span className={cn("transition-opacity duration-200", isCollapsed ? "md:opacity-0 md:w-0 hidden" : "opacity-100")}>
                Sign Out
              </span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div 
        className={cn(
          "flex flex-col w-full flex-1 transition-all duration-300 ease-in-out h-screen overflow-y-auto",
          isCollapsed ? "md:pl-20" : "md:pl-64"
        )}
      >
        
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-white/5 bg-background/60 backdrop-blur-xl px-4 md:px-6 shrink-0">
          <div className="flex items-center gap-4">
            <button 
              className="md:hidden p-2 -ml-2 text-muted-foreground hover:text-foreground rounded-xl hover:bg-white/5 transition-colors"
              onClick={toggleMenu}
            >
              <Menu className="w-6 h-6" />
            </button>
            <Link href="/dashboard" className="flex items-center gap-3 group cursor-pointer hover:scale-[1.03] transition-transform duration-300">
              <div className="flex items-center justify-center w-[40px] h-[40px] bg-gradient-to-br from-emerald-400 to-teal-600 rounded-xl shadow-sm shrink-0">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-white font-bold text-xl md:text-2xl tracking-wide m-0 leading-none">FundFlow</h1>
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <div className="h-8 w-8 rounded-full bg-primary/20 border border-primary/50 shadow-[0_0_15px_rgba(16,185,129,0.2)]" />
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 md:p-6 w-full max-w-[100vw] md:max-w-none pb-safe">
          <div className="glass-card p-4 md:p-6 rounded-xl w-full min-h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
