'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import Link from 'next/link';
import { gsap } from 'gsap';
import { HelixInput } from '@/components/ui/HelixInput';
import { HelixButton } from '@/components/ui/HelixButton';
import {
    Store,
    User,
    Mail,
    Lock,
    MapPin,
    ArrowRight,
    Sparkles,
    AlertCircle,
    Cpu,
    Fingerprint,
    Globe,
    ShieldCheck
} from 'lucide-react';

export default function SignupPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        name: '', email: '', password: '', confirm_password: '',
        store_name: '', store_address: '', city: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        if (formData.password !== formData.confirm_password) {
            setError("Neural patterns do not match. Re-enter keys.");
            return;
        }

        setLoading(true);
        try {
            await api.post('/auth/first-signup', formData);
            localStorage.setItem('user_email', formData.email);
            router.push(`/verify-email?email=${encodeURIComponent(formData.email)}`);
        } catch (err: any) {
            setError(err.response?.data?.detail || "indexing failed. System timeout.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="glass-premium p-12 md:p-16 rounded-[4rem] shadow-[0_30px_80px_rgba(0,0,0,0.6),0_0_60px_rgba(0,242,255,0.08)] w-full max-w-2xl relative z-10 border border-primary/10 group">
            {/* Top gradient line */}
            <div className="absolute top-0 left-0 right-0 h-1 helix-gradient shadow-[0_0_30px_rgba(0,242,255,0.5)] rounded-t-[4rem]" />

            <div className="text-center mb-14">
                <div className="w-24 h-24 helix-gradient rounded-3xl flex items-center justify-center text-black mx-auto mb-8 shadow-[0_0_40px_rgba(0,242,255,0.4)] group-hover:scale-110 group-hover:shadow-[0_0_60px_rgba(0,242,255,0.5)] transition-all duration-500">
                    <Cpu className="w-12 h-12" />
                </div>
                <h1 className="text-5xl font-black italic tracking-tighter text-white mb-3">Entity Indexing</h1>
                <p className="text-[10px] font-bold uppercase tracking-[0.5em] text-slate-500">Register new operational node in <span className="text-primary font-black">Helix Matrix</span></p>

                <div className="mt-10 px-8 py-3 glass-premium border border-primary/20 rounded-full inline-flex items-center gap-3 text-[9px] font-black uppercase tracking-widest text-primary shadow-[0_0_20px_rgba(0,242,255,0.1)]">
                    <ShieldCheck className="w-4 h-4" />
                    Neural verification required
                    <Sparkles className="w-4 h-4 animate-pulse" />
                </div>
            </div>

            {error && (
                <div className="p-6 rounded-[2rem] mb-10 bg-red-500/10 text-red-400 border border-red-500/20 text-[11px] font-bold uppercase tracking-wider flex gap-4 items-center animate-in fade-in slide-in-from-top-4 duration-500">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <HelixInput
                        label="Full Name / ID"
                        icon={<User />}
                        required
                        placeholder="John Doe"
                        value={formData.name}
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                    />
                    <HelixInput
                        label="Communication Channel"
                        icon={<Mail />}
                        type="email"
                        required
                        placeholder="john@helix.com"
                        value={formData.email}
                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <HelixInput
                        label="Neural Key (min 8)"
                        icon={<Fingerprint />}
                        type="password"
                        required
                        placeholder="••••••••"
                        value={formData.password}
                        onChange={e => setFormData({ ...formData, password: e.target.value })}
                    />
                    <HelixInput
                        label="Confirm Pattern"
                        icon={<Lock />}
                        type="password"
                        required
                        placeholder="••••••••"
                        value={formData.confirm_password}
                        onChange={e => setFormData({ ...formData, confirm_password: e.target.value })}
                    />
                </div>

                <div className="pt-6 border-t border-white/5">
                    <p className="text-[9px] font-bold uppercase tracking-[0.5em] text-primary/60 mb-6 ml-4 px-2">Node Identification</p>
                    <HelixInput
                        label="Branch Designation"
                        icon={<Store />}
                        required
                        placeholder="Main Sector"
                        value={formData.store_name}
                        onChange={e => setFormData({ ...formData, store_name: e.target.value })}
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <HelixInput
                        label="Geospatial Address"
                        icon={<MapPin />}
                        required
                        placeholder="Neural District 7"
                        value={formData.store_address}
                        onChange={e => setFormData({ ...formData, store_address: e.target.value })}
                    />
                    <HelixInput
                        label="City / Sector"
                        icon={<Globe />}
                        required
                        placeholder="Neo-Tokyo"
                        value={formData.city}
                        onChange={e => setFormData({ ...formData, city: e.target.value })}
                    />
                </div>

                <HelixButton
                    type="submit"
                    variant="premium"
                    size="lg"
                    isLoading={loading}
                    className="w-full justify-center mt-10"
                    rightIcon={<ArrowRight className="w-5 h-5" />}
                >
                    Establish Node & Verify
                </HelixButton>
            </form>

            <div className="mt-14 pt-10 border-t border-white/5 text-center">
                <Link href="/login" className="text-slate-400 hover:text-white transition-colors text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-3">
                    Already Indexed? <span className="text-primary underline underline-offset-4">Return to Core</span>
                </Link>
            </div>
        </div>
    );
}
