'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { gsap } from 'gsap';
import {
    Package,
    MapPin,
    ArrowUpRight,
    Megaphone,
    ShieldCheck,
    Cpu
} from 'lucide-react';
import Link from 'next/link';

// New Shared Components
import { cn } from '@/lib/utils';
import { Header } from '@/components/layout/Header';
import { HelixStatCard } from '@/components/ui/StatCard';
import { HelixLoader } from '@/components/ui/HelixLoader';

export default function StaffDashboardPage() {
    const router = useRouter();
    const containerRef = useRef<HTMLDivElement>(null);
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const fetchDashboardData = useCallback(async () => {
        try {
            const res = await api.get('/dashboard/summary');
            if (res.data?.user?.is_admin === true) {
                router.replace('/admin');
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
                gsap.from(".dash-card", { y: 30, opacity: 0, duration: 0.8, stagger: 0.08, ease: "power2.out", delay: 0.2 });
            }, containerRef);
            return () => ctx.revert();
        }
    }, [loading, data]);

    if (loading) return <HelixLoader subtext="Syncing Operational Core" />;
    if (!data) return null;

    return (
        <div className="flex-grow flex flex-col h-screen overflow-y-auto">
            <Header
                title="Staff"
                subtitle="Interface"
                showSearch={false}
            />

            <div className="section-padding py-6 lg:py-10 space-y-12">
                {/* STATS GRID */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <HelixStatCard
                        icon={<ShieldCheck size={28} />}
                        label="Security clearance"
                        value="Authorized Access"
                        trend="Verified"
                    />
                    <HelixStatCard
                        icon={<MapPin size={28} />}
                        label="Zone assignment"
                        value={data?.branch?.branch_name}
                        trend="Live Unit"
                    />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    {/* HERO ACTION CARD */}
                    <div className="lg:col-span-2 dash-card">
                        <div className="helix-glass p-12 lg:p-16 rounded-[4rem] relative overflow-hidden group border-white/5 flex flex-col justify-between min-h-[500px] shadow-22xl">
                            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[150px] -mr-64 -mt-64 group-hover:scale-125 transition-transform duration-1000" />

                            <div className="relative z-10 max-w-lg">
                                <div className="inline-flex items-center gap-2 px-6 py-2 bg-primary/10 border border-primary/20 rounded-full text-primary text-[11px] font-black uppercase tracking-[0.3em] mb-10 shadow-lg">
                                    <Package size={14} />
                                    Inventory Command
                                </div>
                                <h2 className="text-6xl font-black italic tracking-tighter mb-8 leading-[0.9] text-white">Branch <span className="text-primary not-italic">Asset Matrix</span></h2>
                                <p className="text-muted-foreground leading-relaxed text-lg font-medium italic opacity-70 mb-12">Synchronize local inventory, define valuation protocols, and authorize financial offers within the Helix ecosystem.</p>

                                <Link href="/inventory" className="inline-flex items-center gap-5 helix-gradient text-black px-12 py-7 rounded-[2.5rem] font-black uppercase tracking-widest text-xs hover:scale-105 active:scale-95 transition-all shadow-[0_20px_50px_rgba(0,242,255,0.3)] group/btn">
                                    Enter Asset Vault
                                    <ArrowUpRight className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                </Link>
                            </div>

                            <div className="absolute bottom-[-50px] right-[-50px] opacity-10 blur-sm group-hover:opacity-20 group-hover:blur-0 transition-all duration-1000 rotate-12">
                                <Cpu size={400} className="text-primary" />
                            </div>
                        </div>
                    </div>

                    {/* BROADCAST CARD */}
                    <div className="dash-card">
                        <div className="helix-glass p-12 rounded-[3.5rem] h-full border-white/5 relative overflow-hidden group flex flex-col">
                            <div className="absolute top-0 right-0 w-40 h-40 bg-primary/10 rounded-full blur-3xl -mr-20 -mt-20 group-hover:scale-150 transition-transform duration-1000" />

                            <div className="flex items-center gap-4 mb-12">
                                <div className="w-14 h-14 helix-gradient rounded-2xl flex items-center justify-center text-black border border-white/10 shadow-lg shadow-primary/20">
                                    <Megaphone size={26} />
                                </div>
                                <h3 className="text-3xl font-black italic tracking-tighter text-white">Broadcast</h3>
                            </div>

                            <div className="space-y-10 relative z-10 flex-grow">
                                <div className="p-8 bg-black/40 rounded-[2.5rem] border border-white/5 hover:border-primary/20 transition-all">
                                    <p className="text-[12px] font-black text-primary uppercase tracking-[0.3em] mb-4">Core Alert</p>
                                    <p className="text-base font-bold text-white leading-relaxed italic opacity-80">
                                        "System audit complete. Branch credentials fully validated for high-priority inventory operations."
                                    </p>
                                </div>

                                <div className="p-8 bg-white/[0.02] rounded-[2.5rem] border border-white/5">
                                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-3 leading-tight opacity-50">Operational Memo</p>
                                    <p className="text-sm font-bold text-white leading-relaxed opacity-90">Please ensure all financial EMI plans are audited before local batch finalization.</p>
                                </div>
                            </div>

                            <div className="mt-12 pt-8 border-t border-white/5 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_10px_rgba(0,242,255,0.8)]" />
                                    <span className="text-[11px] font-black text-primary uppercase tracking-widest">Active Link</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
