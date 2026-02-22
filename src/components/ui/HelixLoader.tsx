'use client';

import { cn } from '@/lib/utils';
import { Cpu } from 'lucide-react';

// ─────────────────────────────────────────────
//  HelixLoader — Full-screen Loading Screen
// ─────────────────────────────────────────────

interface HelixLoaderProps {
    text?: string;
    subtext?: string;
    className?: string;
}

export function HelixLoader({
    text = 'Helix',
    subtext = 'Loading...',
    className,
}: HelixLoaderProps) {
    return (
        <div
            className={cn(
                'min-h-screen flex flex-col items-center justify-center bg-background gap-10 relative overflow-hidden',
                className
            )}
        >
            {/* Ambient glow */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px]" />
            </div>

            {/* Logo */}
            <div className="relative z-10 flex flex-col items-center gap-8">
                <div className="relative">
                    {/* Outer ring */}
                    <div className="w-20 h-20 rounded-full border border-primary/20 animate-spin-slow" />
                    {/* Inner ring */}
                    <div className="absolute inset-2 rounded-full border-t border-r border-primary/60 animate-spin" />
                    {/* Icon */}
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Cpu className="w-7 h-7 text-primary/80" />
                    </div>
                </div>

                <div className="text-center space-y-2">
                    <p className="text-base font-bold tracking-[0.3em] text-white uppercase">{text}</p>
                    {subtext && (
                        <p className="text-[11px] text-slate-500 tracking-[0.15em] uppercase animate-pulse-slow">
                            {subtext}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}

export function SimpleLoader({ text = 'Loading' }: { text?: string }) {
    return (
        <div className="flex items-center gap-3 text-slate-500">
            <div className="w-4 h-4 rounded-full border-t border-r border-primary/60 animate-spin" />
            <span className="text-xs font-medium tracking-wider uppercase">{text}</span>
        </div>
    );
}
