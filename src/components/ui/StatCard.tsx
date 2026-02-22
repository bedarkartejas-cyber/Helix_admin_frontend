'use client';

import React from 'react';
import { cn } from '@/lib/utils';

// ─────────────────────────────────────────────
//  HelixStatCard — Premium Stats Display
// ─────────────────────────────────────────────

interface HelixStatCardProps {
    icon?: React.ReactNode;
    label: string;
    value: string | number;
    unit?: string;
    color?: string;
    trend?: string | {
        value: number;
        isPositive: boolean;
    };
}

export function HelixStatCard({ 
    icon, 
    label, 
    value, 
    unit, 
    color,
    trend 
}: HelixStatCardProps) {
    // Check if trend is a string (like "Verified" or "Live Unit")
    const isStringTrend = typeof trend === 'string';
    
    return (
        <div className="helix-card-glow p-8 rounded-3xl border border-white/5 group hover:border-primary/20 transition-all duration-500">
            <div className="flex items-start justify-between mb-6">
                <div className={cn(
                    "w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 group-hover:scale-110",
                    icon ? "bg-white/[0.04] border border-white/[0.08]" : "bg-transparent"
                )}>
                    {icon && (
                        <span className={cn("transition-colors duration-300", color || "text-primary")}>
                            {icon}
                        </span>
                    )}
                </div>
                {trend && !isStringTrend && (
                    <div className={cn(
                        "flex items-center gap-1 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider",
                        (trend as { isPositive: boolean }).isPositive 
                            ? "bg-green-500/10 text-green-400 border border-green-500/20" 
                            : "bg-red-500/10 text-red-400 border border-red-500/20"
                    )}>
                        <span>{(trend as { isPositive: boolean }).isPositive ? '↑' : '↓'}</span>
                        <span>{Math.abs((trend as { value: number }).value)}%</span>
                    </div>
                )}
                {trend && isStringTrend && (
                    <div className="px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary/10 text-primary border border-primary/20">
                        {trend as string}
                    </div>
                )}
            </div>
            
            <div className="space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">{label}</p>
                <div className="flex items-baseline gap-2">
                    <p className={cn(
                        "text-3xl font-black italic tracking-tight transition-colors duration-300",
                        color || "text-white",
                        !color && "group-hover:text-primary"
                    )}>
                        {value}
                    </p>
                    {unit && (
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{unit}</span>
                    )}
                </div>
            </div>
            
            {/* Subtle glow on hover */}
            <div className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
                <div className="absolute inset-0 rounded-3xl shadow-[inset_0_0_30px_rgba(0,242,255,0.03)]" />
            </div>
        </div>
    );
}
