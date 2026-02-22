'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

// ─────────────────────────────────────────────
//  HelixButton — Unified Premium Button Component
//  Variants: primary | secondary | outline | ghost | danger | premium | success | gold
//  Sizes:    xs | sm | md | lg | xl | icon
// ─────────────────────────────────────────────

interface HelixButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'premium' | 'success' | 'gold';
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'icon';
    isLoading?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
}

const variantClasses: Record<string, string> = {
    primary: [
        'bg-primary text-black font-bold',
        'hover:brightness-110 hover:shadow-[0_8px_32px_-8px_rgba(0,242,255,0.6)]',
        'active:scale-[0.97]',
    ].join(' '),

    secondary: [
        'bg-white/[0.04] text-slate-300 border border-white/10',
        'hover:bg-white/[0.08] hover:text-white hover:border-white/20',
        'active:scale-[0.98]',
    ].join(' '),

    outline: [
        'bg-transparent text-slate-300 border border-white/15',
        'hover:border-primary/50 hover:text-white hover:bg-primary/5',
        'hover:shadow-[0_0_20px_rgba(0,242,255,0.15)]',
        'active:scale-[0.98]',
    ].join(' '),

    ghost: [
        'bg-transparent text-slate-400',
        'hover:bg-white/[0.06] hover:text-white',
        'active:scale-[0.98]',
    ].join(' '),

    danger: [
        'bg-red-500/10 text-red-400 border border-red-500/20',
        'hover:bg-red-500 hover:text-white hover:border-red-500',
        'hover:shadow-[0_8px_24px_-8px_rgba(239,68,68,0.5)]',
        'active:scale-[0.97]',
    ].join(' '),

    success: [
        'bg-green-500/10 text-green-400 border border-green-500/20',
        'hover:bg-green-500 hover:text-white hover:border-green-500',
        'hover:shadow-[0_8px_24px_-8px_rgba(34,197,94,0.5)]',
        'active:scale-[0.97]',
    ].join(' '),

    premium: [
        'helix-gradient text-black font-extrabold tracking-wider',
        'hover:brightness-110 hover:scale-[1.03]',
        'hover:shadow-[0_15px_50px_-8px_rgba(0,242,255,0.5),0_0_30px_rgba(0,242,255,0.3)]',
        'active:scale-[0.97]',
    ].join(' '),

    gold: [
        'gold-gradient text-black font-extrabold tracking-wider',
        'hover:brightness-110 hover:scale-[1.03]',
        'hover:shadow-[0_15px_50px_-8px_rgba(245,185,66,0.5),0_0_30px_rgba(245,185,66,0.3)]',
        'active:scale-[0.97]',
    ].join(' '),
};

const sizeClasses: Record<string, string> = {
    xs: 'px-3.5 py-2 text-[10px] gap-1.5 rounded-xl',
    sm: 'px-5 py-2.5 text-xs gap-2 rounded-2xl',
    md: 'px-7 py-3 text-sm gap-2.5 rounded-2xl',
    lg: 'px-9 py-4 text-sm gap-3 rounded-3xl',
    xl: 'px-12 py-5 text-base gap-3 rounded-3xl',
    icon: 'p-3 rounded-2xl aspect-square',
};

export function HelixButton({
    children,
    className,
    variant = 'primary',
    size = 'md',
    isLoading = false,
    leftIcon,
    rightIcon,
    disabled,
    ...props
}: HelixButtonProps) {
    return (
        <button
            disabled={disabled || isLoading}
            className={cn(
                // Base
                'relative inline-flex items-center justify-center',
                'font-semibold whitespace-nowrap',
                'transition-all duration-300 ease-out',
                'disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none',
                'shimmer overflow-hidden',
                // Variant + Size
                variantClasses[variant],
                sizeClasses[size],
                className
            )}
            {...props}
        >
            {isLoading && (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            )}
            {!isLoading && leftIcon && (
                <span className="shrink-0 flex items-center">{leftIcon}</span>
            )}
            {children && <span>{children}</span>}
            {!isLoading && rightIcon && (
                <span className="shrink-0 flex items-center">{rightIcon}</span>
            )}
        </button>
    );
}
