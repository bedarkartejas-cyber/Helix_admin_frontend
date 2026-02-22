'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { gsap } from 'gsap';
import {
    Users,
    Package,
    Send,
    UserPlus,
    TrendingUp,
    Activity,
    Cpu,
    Mail,
    ChevronRight,
    ArrowUpRight
} from 'lucide-react';
import Link from 'next/link';

// New Shared Components
import { cn } from '@/lib/utils';
import { Header } from '@/components/layout/Header';
import { HelixStatCard } from '@/components/ui/StatCard';
import { HelixLoader } from '@/components/ui/HelixLoader';
import { InviteModal } from '@/components/features/admin/InviteModal';

export default function AdminDashboardPage() {
    const router = useRouter();
    const containerRef = useRef<HTMLDivElement>(null);
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchDashboardData = useCallback(async () => {
        try {
            const res = await api.get('/dashboard/summary');
            if (res.data?.user?.is_admin === false) {
                router.replace('/staff');
                return;
            }
            setData(res.data);
        } catch (err: any) {
            if (err.response?.status === 401) router.push('/login');
        } finally {
            setLoading(false);
        }
    }, [router]);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    useEffect(() => {
        if (!loading && data) {
            const ctx = gsap.context(() => {
                gsap.from(".stat-card", { y: 20, opacity: 0, duration: 0.8, stagger: 0.1, ease: "power3.out" });
                gsap.from(".hero-content", { y: 30, opacity: 0, duration: 1, ease: "power4.out", delay: 0.2 });
                gsap.from(".protocol-item", { x: 20, opacity: 0, duration: 0.6, stagger: 0.05, ease: "power2.out", delay: 0.4 });
            }, containerRef);
            return () => ctx.revert();
        }
    }, [loading, data]);

    if (loading) return <HelixLoader subtext="Synchronizing Core Modules" />;
    if (!data) return null;

    return (
        <div className="flex-grow flex flex-col h-screen overflow-y-auto">
            <Header
                title="Welcome back,"
                userName={data?.user?.name}
                showAdminBadge={true}
                showInviteButton={true}
                onInviteClick={() => setIsModalOpen(true)}
            />

            <div className="section-padding py-6 lg:py-10 space-y-12">
                {/* STATS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                    <HelixStatCard icon={<Users />} label="Digital Entities" value={data?.total_users} unit="Agents" />
                    <HelixStatCard icon={<Cpu />} label="Node Identity" value={data?.branch?.branch_name} />
                    <HelixStatCard icon={<Activity />} label="Core Integrity" value="Stable" color="text-green-400" />
                    <HelixStatCard icon={<Send />} label="Pending Protocols" value={data?.recent_invites?.filter((i: any) => !i.is_used).length || 0} unit="Active" />
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-10">
                    {/* HERO CARD */}
                    <div className="xl:col-span-2 space-y-8">
                        <div className="hero-content helix-glass p-12 lg:p-16 rounded-[4rem] relative overflow-hidden group border-white/5 flex flex-col justify-between min-h-[500px] shadow-2xl">
                            <div className="absolute -top-24 -right-24 w-96 h-96 helix-gradient rounded-full blur-[140px] opacity-10 group-hover:opacity-20 transition-opacity duration-1000" />

                            <div className="relative z-10 space-y-8 max-w-xl">
                                <div className="inline-flex items-center gap-3 px-5 py-2.5 bg-white/5 border border-white/5 rounded-full">
                                    <TrendingUp size={14} className="text-primary" />
                                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">System Mastery Console</span>
                                </div>
                                <h2 className="text-6xl md:text-7xl font-black italic tracking-tighter leading-[0.9] text-white">
                                    Oversee <br />
                                    <span className="text-primary not-italic">Helix</span> Assets.
                                </h2>
                                <p className="text-muted-foreground text-lg leading-relaxed font-medium">
                                    Command-level interface for global asset synchronization, personnel integration, and real-time inventory intelligence.
                                </p>
                                <Link href="/inventory" className="inline-flex items-center gap-6 helix-gradient text-black px-12 py-7 rounded-[2.5rem] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-[0_20px_50px_rgba(0,242,255,0.3)] group/btn text-sm">
                                    Access Inventory Vault
                                    <ArrowUpRight className="w-6 h-6 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                </Link>
                            </div>

                            <div className="absolute bottom-10 right-10 opacity-20 group-hover:opacity-40 transition-all duration-1000 transform group-hover:scale-110 group-hover:rotate-6 pointer-events-none">
                                <Package className="w-64 h-64 text-primary animate-float" />
                            </div>
                        </div>
                    </div>

                    {/* PROTOCOL LIST */}
                    <div className="space-y-6">
                        <div className="helix-glass p-10 rounded-[4rem] h-full border-white/5 flex flex-col shadow-22xl">
                            <div className="flex items-center justify-between mb-10 px-2">
                                <h3 className="text-2xl font-black italic tracking-tight flex items-center gap-4 text-white">
                                    <Send size={24} className="text-primary" />
                                    Protocols
                                </h3>
                                <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em]">Live Log</span>
                            </div>

                            <div className="space-y-4 flex-grow overflow-y-auto max-h-[400px] pr-2 custom-scrollbar">
                                {data?.recent_invites?.length > 0 ? data.recent_invites.map((invite: any) => (
                                    <div key={invite.invite_id} className="protocol-item p-6 helix-card bg-white/[0.02] rounded-[2.5rem] flex items-center justify-between hover:bg-white/[0.05] transition-all group/item cursor-pointer">
                                        <div className="flex items-center gap-5">
                                            <div className={cn(
                                                "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border transition-all duration-500 shadow-inner",
                                                invite.is_used ? "bg-green-500/10 text-green-400 border-green-500/10" : "bg-primary/5 text-primary border-primary/10"
                                            )}>
                                                <Mail size={18} />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-black italic tracking-tight truncate text-white">{invite.email}</p>
                                                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground mt-1">
                                                    {invite.is_used ? "Authorized Access" : "Awaiting Handshake"}
                                                </p>
                                            </div>
                                        </div>
                                        <ChevronRight className="w-5 h-5 text-muted-foreground group-hover/item:text-primary group-hover/item:translate-x-2 transition-all shrink-0" />
                                    </div>
                                )) : (
                                    <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 opacity-30">
                                        <Activity className="w-16 h-16 text-muted-foreground animate-pulse" />
                                        <p className="text-[10px] font-black uppercase tracking-[0.4em]">No active transmissions</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <InviteModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    adminEmail={data?.user?.email}
                    onSuccess={fetchDashboardData}
                />
            </div>
        </div>
    );
}
