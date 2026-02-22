'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    Cpu,
    LayoutDashboard,
    Package,
    Users,
    BarChart2,
    Settings,
    LogOut,
    ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ─────────────────────────────────────────────
//  NavItem Component
// ─────────────────────────────────────────────

interface NavItemProps {
    icon: React.ElementType;
    label: string;
    href: string;
    active?: boolean;
    disabled?: boolean;
}

function NavItem({ icon: Icon, label, href, active, disabled }: NavItemProps) {
    const baseClasses = cn(
        'w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-medium',
        'transition-all duration-300',
        'group relative focus-ring',
        active
            ? 'bg-primary/10 text-primary border border-primary/20 shadow-[0_0_20px_rgba(0,242,255,0.1)]'
            : disabled
                ? 'text-slate-700 cursor-not-allowed'
                : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200 border border-transparent hover:border-white/[0.06]'
    );

    if (disabled) {
        return (
            <div className={baseClasses}>
                <Icon className={cn('w-5 h-5 shrink-0', active ? 'text-primary' : '')} />
                <span className="hidden lg:block truncate font-medium">{label}</span>
                <span className="hidden lg:block ml-auto text-[8px] uppercase tracking-wider text-slate-700 font-bold">Soon</span>
            </div>
        );
    }

    return (
        <Link href={href} className={baseClasses}>
            <Icon className={cn('w-5 h-5 shrink-0 transition-colors duration-200', active ? 'text-primary' : '')} />
            <span className="hidden lg:block truncate font-medium">{label}</span>
            {active && <ChevronRight className="hidden lg:block w-4 h-4 ml-auto text-primary/60 shrink-0" />}
            {active && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary rounded-r-full shadow-[0_0_8px_rgba(0,242,255,0.6)]" />}
        </Link>
    );
}

// ─────────────────────────────────────────────
//  Sidebar Layout Component
// ─────────────────────────────────────────────

interface SidebarProps {
    isAdmin?: boolean;
    branchName?: string;
}

const adminLinks = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/admin' },
    { icon: Package, label: 'Inventory', href: '/inventory' },
    { icon: Users, label: 'Personnel', href: '#', disabled: true },
    { icon: BarChart2, label: 'Analytics', href: '#', disabled: true },
    { icon: Settings, label: 'Settings', href: '#', disabled: true },
];

const staffLinks = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/staff' },
    { icon: Package, label: 'Inventory', href: '/inventory' },
    { icon: BarChart2, label: 'Reports', href: '#', disabled: true },
    { icon: Settings, label: 'Settings', href: '#', disabled: true },
];

export function Sidebar({ isAdmin, branchName }: SidebarProps) {
    const pathname = usePathname();
    const links = isAdmin ? adminLinks : staffLinks;

    const handleLogout = () => {
        localStorage.clear();
        window.location.href = '/login';
    };

    return (
        <aside className="w-[72px] lg:w-72 h-screen flex flex-col shrink-0 bg-[#030712]/90 backdrop-blur-2xl border-r border-white/[0.06] relative z-30">
            {/* Top accent gradient */}
            <div className="absolute top-0 right-0 w-px h-full bg-gradient-to-b from-primary/30 via-primary/10 to-transparent" />

            {/* Logo */}
            <div className="h-20 flex items-center px-5 lg:px-8 border-b border-white/[0.06] shrink-0">
                <Link
                    href="/dashboard"
                    className="flex items-center gap-3 group focus-ring rounded-2xl p-2 -ml-2 hover:bg-white/[0.03] transition-all"
                >
                    <div className="w-11 h-11 helix-gradient rounded-2xl flex items-center justify-center shrink-0 shadow-[0_0_25px_rgba(0,242,255,0.3)] group-hover:shadow-[0_0_40px_rgba(0,242,255,0.45)] group-hover:scale-105 transition-all duration-300">
                        <Cpu className="w-6 h-6 text-black" />
                    </div>
                    <div className="hidden lg:block leading-tight">
                        <span className="block text-xl font-black italic text-white tracking-tight">Helix</span>
                        <span className="block text-[8px] text-primary uppercase tracking-[0.25em] font-bold">Intelligence</span>
                    </div>
                </Link>
            </div>

            {/* Nav */}
            <nav className="flex-1 overflow-y-auto py-6 space-y-1 px-3 lg:px-5">
                {/* Section label */}
                <p className="hidden lg:block text-[9px] font-bold text-slate-600 uppercase tracking-[0.2em] px-4 pb-4 pt-2">
                    Navigation
                </p>

                {links.map((link) => {
                    const isActive = !link.disabled &&
                        (pathname === link.href || (link.href !== '#' && pathname.startsWith(link.href)));

                    return (
                        <NavItem
                            key={link.label}
                            icon={link.icon}
                            label={link.label}
                            href={link.href}
                            disabled={link.disabled}
                            active={isActive}
                        />
                    );
                })}
            </nav>

            {/* Footer */}
            <div className="shrink-0 border-t border-white/[0.06] p-3 lg:p-5 space-y-2">
                {/* Branch badge */}
                {branchName && (
                    <div className="hidden lg:flex items-center gap-3 px-4 py-4 rounded-2xl bg-white/[0.03] border border-white/[0.06] hover:border-primary/20 transition-all group">
                        <div className="w-2 h-2 rounded-full bg-primary shrink-0 animate-pulse shadow-[0_0_8px_rgba(0,242,255,0.8)]" />
                        <div className="min-w-0 flex-1">
                            <p className="text-[9px] text-slate-500 uppercase tracking-[0.15em] font-medium">Branch</p>
                            <p className="text-sm font-semibold text-white truncate">{branchName}</p>
                        </div>
                    </div>
                )}

                {/* Logout */}
                <button
                    onClick={handleLogout}
                    className={cn(
                        'w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-slate-500',
                        'hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20',
                        'border border-transparent',
                        'transition-all duration-200 group',
                        'focus-ring'
                    )}
                >
                    <LogOut className="w-5 h-5 shrink-0 group-hover:rotate-12 transition-transform duration-200" />
                    <span className="hidden lg:block text-sm font-semibold">Sign Out</span>
                </button>
            </div>
        </aside>
    );
}
