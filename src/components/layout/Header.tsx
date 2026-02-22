'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
    Bell,
    Search,
    Shield,
    ArrowLeft,
    Plus,
    X,
} from 'lucide-react';
import { HelixButton } from '@/components/ui/HelixButton';

// ─────────────────────────────────────────────
//  Header Layout Component
// ─────────────────────────────────────────────

interface HeaderProps {
    title: string;
    subtitle?: string;
    showSearch?: boolean;
    showAdminBadge?: boolean;
    showReturnLink?: boolean;
    showAddButton?: boolean;
    addButtonLabel?: string;
    onAddClick?: () => void;
    onSearchChange?: (val: string) => void;
    userName?: string;
    showInviteButton?: boolean;
    onInviteClick?: () => void;
}

export function Header({
    title,
    subtitle,
    showSearch = true,
    showAdminBadge = false,
    showReturnLink = false,
    showAddButton,
    addButtonLabel = 'Add',
    onAddClick,
    onSearchChange,
    userName,
    showInviteButton,
    onInviteClick,
}: HeaderProps) {
    const [searchOpen, setSearchOpen] = useState(false);

    const shouldShowAdd = showAddButton ?? showInviteButton;
    const handleAdd = onAddClick ?? onInviteClick;

    return (
        <header className="sticky top-0 z-20 bg-[#030712]/90 backdrop-blur-2xl border-b border-white/[0.06]">
            <div className="flex items-center justify-between h-20 px-6 lg:px-10 gap-4">

                {/* Left — Breadcrumb / Title */}
                <div className="flex items-center gap-4 min-w-0">
                    {showReturnLink && (
                        <Link
                            href="/dashboard"
                            className="hidden sm:flex items-center gap-2 text-slate-500 hover:text-white transition-all text-sm font-medium"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            <span>Back</span>
                        </Link>
                    )}

                    {showReturnLink && (
                        <div className="hidden sm:block w-px h-6 bg-white/[0.1]" />
                    )}

                    <div className="flex items-center gap-3 min-w-0">
                        {showAdminBadge && (
                            <div className="hidden lg:flex items-center gap-2 px-4 py-2 glass-premium border border-primary/20 rounded-xl">
                                <Shield className="w-3.5 h-3.5 text-primary" />
                                <span className="text-[9px] text-primary font-bold uppercase tracking-[0.12em]">Admin</span>
                            </div>
                        )}
                        <h1 className="text-lg font-bold text-white truncate">
                            {title}
                            {subtitle && (
                                <span className="text-primary ml-2">{subtitle}</span>
                            )}
                        </h1>
                        {userName && (
                            <span className="text-slate-500 text-sm font-medium">· {userName}</span>
                        )}
                    </div>
                </div>

                {/* Right — Actions */}
                <div className="flex items-center gap-3 shrink-0">
                    {/* Search — Desktop */}
                    {showSearch && (
                        <div className="relative hidden md:block group/search">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 group-focus-within/search:text-primary transition-colors" />
                            <input
                                type="text"
                                placeholder="Search..."
                                className="w-64 pl-12 pr-5 h-11 bg-white/[0.03] border border-white/[0.08] rounded-2xl text-sm text-white placeholder:text-slate-600 outline-none focus:border-primary/30 focus:bg-white/[0.05] focus:w-80 transition-all duration-300"
                                onChange={(e) => onSearchChange?.(e.target.value)}
                            />
                        </div>
                    )}

                    {/* Search — Mobile toggle */}
                    {showSearch && (
                        <button
                            className="md:hidden p-3 rounded-xl text-slate-500 hover:text-white hover:bg-white/[0.05] transition-all"
                            onClick={() => setSearchOpen(!searchOpen)}
                        >
                            {searchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
                        </button>
                    )}

                    {/* Notification bell */}
                    <button className="relative p-3 rounded-xl text-slate-500 hover:text-white hover:bg-white/[0.05] border border-transparent hover:border-white/[0.08] transition-all">
                        <Bell className="w-5 h-5" />
                        <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full shadow-[0_0_8px_rgba(0,242,255,0.8)]" />
                    </button>

                    {/* Add / primary action */}
                    {shouldShowAdd && (
                        <HelixButton
                            variant="primary"
                            size="sm"
                            onClick={handleAdd}
                            leftIcon={<Plus className="w-4 h-4" />}
                        >
                            <span className="hidden sm:inline font-semibold">{addButtonLabel}</span>
                        </HelixButton>
                    )}
                </div>
            </div>

            {/* Mobile search bar */}
            {searchOpen && showSearch && (
                <div className="md:hidden px-6 pb-4 border-t border-white/[0.06] pt-4">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600" />
                        <input
                            autoFocus
                            type="text"
                            placeholder="Search..."
                            className="w-full pl-12 pr-5 h-12 bg-white/[0.03] border border-white/[0.08] rounded-2xl text-sm text-white placeholder:text-slate-600 outline-none focus:border-primary/30"
                            onChange={(e) => onSearchChange?.(e.target.value)}
                        />
                    </div>
                </div>
            )}
        </header>
    );
}
