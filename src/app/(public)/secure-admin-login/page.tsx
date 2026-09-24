"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GlassCard } from "@/components/ui/GlassCard";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { User, Lock, Eye, EyeOff, ShieldCheck, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { loginAdmin } from "@/app/actions/auth";

export default function SecureAdminLoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsAuthenticating(true);
    setError(null);
    
    const formData = new FormData(e.currentTarget);
    try {
      const result = await loginAdmin(formData);
      // If we reach here, it means login failed (because success redirect throws)
      if (result?.error) {
        setError(result.error);
        setIsAuthenticating(false);
      }
    } catch (err: any) {
      // In Next.js, redirect() throws an error. It sets err.digest or err.message
      const isRedirect = 
        (err?.digest && err.digest.includes("NEXT_REDIRECT")) ||
        (err?.message && err.message.includes("NEXT_REDIRECT"));
        
      if (isRedirect) {
        throw err;
      }
      
      console.error("[Login Client Error]:", err);
      setError("An unexpected error occurred.");
      setIsAuthenticating(false);
    }
  };

  return (
    <div className="container mx-auto px-4 min-h-screen flex items-center justify-center pt-16 pb-24 overflow-x-hidden">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, type: "spring", stiffness: 300, damping: 24 }}
        className="w-full max-w-md relative"
      >
        {/* Glow behind the card */}
        <div className="absolute inset-0 bg-primary/20 blur-[100px] rounded-full -z-10" />

        <GlassCard className="p-8 border-primary/20 bg-background/60 backdrop-blur-2xl shadow-[0_0_50px_rgba(16,185,129,0.1)]">
          
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mx-auto mb-4">
              <ShieldCheck className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">System Admin Access</h1>
            <p className="text-sm text-muted-foreground mt-2">
              Secure authentication required to access the management console.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-destructive/10 border border-destructive/20 text-destructive text-sm rounded-xl p-3 flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <p>{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Username Field */}
            <div className="space-y-1 relative group">
              <label className="text-xs font-medium text-muted-foreground ml-1">Username</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                </div>
                <input
                  type="text"
                  name="username"
                  required
                  placeholder="Enter username"
                  className="w-full pl-10 pr-4 py-3 min-h-[44px] bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all text-foreground"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1 relative group">
              <label className="text-xs font-medium text-muted-foreground ml-1">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  required
                  placeholder="••••••••"
                  className="w-full pl-10 pr-12 py-3 min-h-[44px] bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all text-foreground tracking-widest"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-muted-foreground hover:text-foreground transition-colors min-h-[44px] min-w-[44px] justify-center"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <AnimatedButton 
              type="submit" 
              className="w-full mt-8 py-3.5 min-h-[44px] text-base"
              disabled={isAuthenticating}
            >
              {isAuthenticating ? (
                <span className="flex items-center gap-2">
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                    className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                  />
                  Authenticating...
                </span>
              ) : (
                "Secure Login"
              )}
            </AnimatedButton>
          </form>

        </GlassCard>
      </motion.div>
    </div>
  );
}
