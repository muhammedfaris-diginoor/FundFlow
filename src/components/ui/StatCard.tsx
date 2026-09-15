"use client";

import React, { useEffect, useState } from "react";
import { GlassCard } from "./GlassCard";
import { useInView } from "framer-motion";

interface StatCardProps {
  title: string;
  value: number | string;
  prefix?: string;
  suffix?: string;
  icon?: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  className?: string;
  isCurrency?: boolean;
}

export function StatCard({ title, value, prefix = "", suffix = "", icon, trend, className, isCurrency = false }: StatCardProps) {
  const [displayValue, setDisplayValue] = useState<number | string>(0);
  const ref = React.useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  useEffect(() => {
    if (isInView) {
      if (typeof value === 'number') {
        let start = 0;
        const end = value;
        const duration = 1500; // ms
        const incrementTime = 30; // ms
        const steps = duration / incrementTime;
        const stepValue = end / steps;

        const timer = setInterval(() => {
          start += stepValue;
          if (start >= end) {
            setDisplayValue(end);
            clearInterval(timer);
          } else {
            setDisplayValue(start);
          }
        }, incrementTime);

        return () => clearInterval(timer);
      } else {
        setDisplayValue(value);
      }
    }
  }, [isInView, value]);

  let formattedValue: string | number = displayValue;
  if (typeof displayValue === 'number') {
    formattedValue = isCurrency 
      ? new Intl.NumberFormat('en-IN', {
          style: 'currency',
          currency: 'INR',
          maximumFractionDigits: 0
        }).format(displayValue)
      : displayValue.toLocaleString('en-IN', { maximumFractionDigits: 0 });
  }

  return (
    <GlassCard className={className} ref={ref}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
          <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground break-all sm:break-normal">
            {!isCurrency && prefix}{formattedValue}{!isCurrency && suffix}
          </h3>
          
          {trend && (
            <div className="mt-2 flex items-center text-sm">
              <span className={`font-medium ${trend.isPositive ? 'text-primary' : 'text-destructive'}`}>
                {trend.isPositive ? '+' : '-'}{Math.abs(trend.value)}%
              </span>
              <span className="text-muted-foreground ml-2">vs last cycle</span>
            </div>
          )}
        </div>
        
        {icon && (
          <div className="p-3 rounded-xl bg-primary/10 text-primary border border-primary/20">
            {icon}
          </div>
        )}
      </div>
    </GlassCard>
  );
}
