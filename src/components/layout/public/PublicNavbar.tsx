"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PUBLIC_ROUTES } from "@/config/navigation";
import { Menu, X, TrendingUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { cn } from "@/lib/utils";

export function PublicNavbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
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

  return (
    <header className="sticky top-0 z-50 w-full bg-background/60 backdrop-blur-xl border-b border-white/5">
      <div className="container flex h-16 items-center justify-between mx-auto px-4 md:px-6">
        
                {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group z-50 cursor-pointer hover:scale-[1.03] transition-transform duration-300" onClick={closeMenu}>
          <div className="flex items-center justify-center w-[40px] h-[40px] bg-gradient-to-br from-emerald-400 to-teal-600 rounded-xl shadow-lg shadow-emerald-500/20 group-hover:shadow-emerald-500/40 transition-all duration-300 shrink-0">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <span className="text-white font-bold text-xl md:text-2xl tracking-wide">FundFlow</span>
        </Link>
        
        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          {PUBLIC_ROUTES.map((route) => {
            const isActive = pathname === route.path;
            return (
              <Link
                key={route.path}
                href={route.path}
                className={cn(
                  "text-sm font-medium transition-colors hover:text-primary",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}
              >
                {route.label}
              </Link>
            );
          })}
          <div className="h-4 w-px bg-white/10" />
          <Link href="/members">
            <AnimatedButton variant="outline" className="h-10 px-4 py-2 min-h-0 text-sm font-medium">
              Member Login
            </AnimatedButton>
          </Link>
        </nav>

        {/* Mobile Hamburger Icon */}
        <button 
          className="md:hidden p-2 -mr-2 text-muted-foreground hover:text-foreground z-50 transition-colors rounded-xl hover:bg-white/5"
          onClick={toggleMenu}
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Slide-Down Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-background/95 backdrop-blur-2xl md:hidden pt-24 px-6 flex flex-col h-screen"
          >
            <nav className="flex flex-col gap-6">
              {PUBLIC_ROUTES.map((route) => {
                const isActive = pathname === route.path;
                return (
                  <Link
                    key={route.path}
                    href={route.path}
                    onClick={closeMenu}
                    className={cn(
                      "text-2xl font-bold transition-colors",
                      isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {route.label}
                  </Link>
                );
              })}
            </nav>
            
            <div className="mt-12 flex flex-col gap-4">
              <Link href="/members" onClick={closeMenu}>
                <AnimatedButton variant="outline" className="w-full h-14 text-lg">
                  Member Login
                </AnimatedButton>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
