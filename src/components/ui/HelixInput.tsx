'use client';

import React from 'react';
import { cn } from '@/lib/utils';

// ─────────────────────────────────────────────
//  HelixInput — Premium Input Field Component
// ─────────────────────────────────────────────

interface HelixInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    icon?: React.ReactNode;
    error?: string;
    hint?: string;
}

export function HelixInput({ label, icon, error, hint, className, id, ...props }: HelixInputProps) {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
        <div className="w-full space-y-2.5">
            {/* Label */}
            {label && (
                <label
                    htmlFor={inputId}
                    className="block text-[10px] font-semibold text-slate-400 uppercase tracking-[0.15em]"
                >
                    {label}
                </label>
            )}

            {/* Input wrapper */}
            <div className="relative group/input">
                {/* Icon */}
                {icon && (
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within/input:text-primary transition-all duration-300 pointer-events-none z-10">
                        {React.isValidElement(icon)
                            ? React.cloneElement(icon as React.ReactElement<any>, {
                                className: 'w-4 h-4',
                            })
                            : icon}
                    </div>
                )}

                <input
                    id={inputId}
                    {...props}
                    className={cn(
                        // Base
                        'w-full bg-white/[0.03] border border-white/10 rounded-2xl',
                        'text-sm text-white placeholder:text-slate-600/60',
                        'px-5 py-4 outline-none',
                        // Focus with enhanced glow
                        'focus:border-primary/50 focus:bg-white/[0.05]',
                        'focus:ring-4 focus:ring-primary/10',
                        'focus:shadow-[0_0_20px_rgba(0,242,255,0.15)]',
                        // Transition
                        'transition-all duration-300 ease-out',
                        // Disabled
                        'disabled:opacity-40 disabled:cursor-not-allowed',
                        // Icon padding
                        icon ? 'pl-14' : 'pl-5',
                        // Error
                        error && 'border-red-500/40 focus:border-red-500/60 focus:ring-red-500/10',
                        className
                    )}
                />

                {/* Focus line accent */}
                <div className="absolute bottom-0 left-5 right-5 h-px bg-primary/0 group-focus-within/input:bg-primary/40 transition-all duration-500 rounded-full" />
                
                {/* Subtle glow on focus */}
                <div className="absolute inset-0 rounded-2xl opacity-0 group-focus-within/input:opacity-100 pointer-events-none transition-opacity duration-300">
                    <div className="absolute inset-0 rounded-2xl shadow-[0_0_20px_rgba(0,242,255,0.1)]" />
                </div>
            </div>

            {/* Error or hint */}
            {error && (
                <p className="text-[10px] text-red-400 font-medium pl-1">{error}</p>
            )}
            {hint && !error && (
                <p className="text-[10px] text-slate-500 pl-1">{hint}</p>
            )}
        </div>
    );
}

// Convenience number input
export function HelixNumberInput({
    label,
    value,
    onChange,
    ...props
}: {
    label?: string;
    value: any;
    onChange: (val: string) => void;
    [key: string]: any;
}) {
    return (
        <HelixInput
            {...props}
            type="number"
            label={label}
            value={value}
            onChange={(e) => onChange(e.target.value)}
        />
    );
}
