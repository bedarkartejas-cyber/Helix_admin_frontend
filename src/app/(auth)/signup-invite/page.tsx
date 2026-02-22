'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import {
    Lock,
    ChevronLeft,
    ArrowRight,
    KeyRound,
    Building2,
    Mail,
    UserCircle,
    Zap,
    Fingerprint,
    ShieldAlert
} from 'lucide-react';
import Link from 'next/link';
import { HelixInput } from '@/components/ui/HelixInput';
import { HelixButton } from '@/components/ui/HelixButton';
import { HelixLoader } from '@/components/ui/HelixLoader';

function InviteContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const token = searchParams.get('token');

    const [details, setDetails] = useState<any>(null);
    const [formData, setFormData] = useState({
        name: '',
        password: '',
        confirm_password: ''
    });
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (token) {
            fetchInviteDetails();
        } else {
            setError("Secure handshake failed: No invitation token found.");
            setLoading(false);
        }
    }, [token]);

    const fetchInviteDetails = async () => {
        try {
            const res = await api.get(`/auth/invite-details/${token}`);
            setDetails(res.data);
        } catch (err: any) {
            setError(err.response?.data?.detail || "This invitation has been revoked or has expired.");
        } finally {
            setLoading(false);
        }
    };

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();

        if (formData.password !== formData.confirm_password) {
            alert("Security discrepancy: Passwords do not match.");
            return;
        }

        setSubmitting(true);
        try {
            const res = await api.post('/auth/invite-signup', {
                token: token,
                name: formData.name,
                password: formData.password,
                confirm_password: formData.confirm_password
            });

            localStorage.clear();
            sessionStorage.clear();

            if (res.data.access_token) {
                localStorage.setItem('access_token', res.data.access_token);
                router.push('/dashboard');
            } else {
                throw new Error("Authentication failed: No token received.");
            }
        } catch (err: any) {
            const detail = err.response?.data?.detail;
            alert(typeof detail === 'string' ? detail : "Onboarding failed. Please contact your administrator.");
            setSubmitting(false);
        }
    };

    if (loading) return <HelixLoader subtext="Verifying Credentials" />;

    if (error) return (
        <div className="helix-glass p-10 md:p-14 rounded-[4rem] border-red-500/10 shadow-22xl max-w-xl text-center relative z-10 group">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.3)] rounded-t-[4rem]" />
            <div className="w-20 h-20 bg-red-500/10 rounded-[2rem] flex items-center justify-center mb-10 border border-red-500/20 mx-auto group-hover:scale-110 transition-transform duration-700">
                <ShieldAlert className="w-10 h-10 text-red-500" />
            </div>
            <h2 className="text-4xl font-black italic tracking-tighter mb-4 leading-none lowercase">Invite <span className="text-red-500 not-italic uppercase">ERROR</span></h2>
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground opacity-60 leading-relaxed mb-12">{error}</p>
            <Link href="/login" className="w-full bg-white/[0.03] border border-white/5 text-white py-6 rounded-[2.5rem] font-black uppercase tracking-[0.4em] text-[10px] hover:bg-white/5 transition-all flex items-center justify-center gap-3">
                <ChevronLeft size={18} />
                Exit Portal
            </Link>
        </div>
    );

    return (
        <div className="w-full max-w-5xl z-10 flex flex-col items-center">
            <div className="mb-16 text-center group">
                <div className="inline-flex items-center gap-3 px-6 py-2.5 bg-primary/10 border border-primary/20 rounded-full text-primary text-[10px] font-black uppercase tracking-[0.4em] mb-8 shadow-lg group-hover:scale-105 transition-transform duration-500">
                    <Fingerprint size={16} />
                    Identity Synchronized
                </div>
                <h1 className="text-5xl md:text-7xl font-black italic tracking-tighter text-white mb-6 leading-none lowercase">
                    Welcome to the <span className="text-primary not-italic uppercase">ENGINE</span>
                </h1>
                <p className="text-[11px] font-black uppercase tracking-[0.4em] text-muted-foreground opacity-60 max-w-xl mx-auto leading-relaxed">
                    Configure your neural interface to gain access to operational assets and Helix management consoles.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 w-full">
                {/* Details Column */}
                <div className="lg:col-span-12 xl:col-span-4 space-y-6">
                    <div className="helix-glass p-10 rounded-[3rem] border-white/5 relative overflow-hidden flex flex-col justify-end min-h-[300px] group/card">
                        <div className="absolute top-0 right-0 p-12 opacity-5 scale-150 group-hover/card:scale-175 transition-transform duration-1000">
                            <Building2 size={120} className="text-primary" />
                        </div>
                        <div className="relative z-10">
                            <p className="text-[9px] font-black text-primary uppercase tracking-[0.5em] mb-3">Assignment Unit</p>
                            <h2 className="text-3xl font-black italic text-white mb-6 lowercase">{details?.branch_name}</h2>
                            <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-emerald-400">
                                <Zap size={14} className="animate-pulse" />
                                Branch Operations Staff
                            </div>
                        </div>
                    </div>

                    <div className="p-10 bg-white/[0.03] rounded-[3rem] border border-white/5 shadow-inner">
                        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.5em] mb-6 px-1 opacity-60">Authorized By</p>
                        <div className="flex items-center gap-5">
                            <div className="w-14 h-14 rounded-2xl helix-gradient flex items-center justify-center text-black border border-white/5 shadow-lg">
                                <UserCircle size={28} />
                            </div>
                            <div>
                                <p className="font-black text-white text-lg lowercase tracking-tight">{details?.invited_by}</p>
                                <p className="text-[9px] font-black text-primary uppercase tracking-widest mt-1 opacity-60">Administrator Node</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Form Column */}
                <div className="lg:col-span-12 xl:col-span-8">
                    <div className="helix-glass p-10 md:p-14 rounded-[4rem] border-white/5 shadow-22xl relative overflow-hidden group">
                        <div className="absolute top-0 left-0 w-full h-1.5 helix-gradient shadow-[0_0_15px_rgba(0,242,255,0.3)] rounded-t-[4rem]" />

                        <form onSubmit={handleSignup} className="space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <HelixInput
                                    label="Registered Node Email"
                                    icon={<Mail />}
                                    value={details?.email || ''}
                                    readOnly
                                    disabled
                                />
                                <HelixInput
                                    label="Full Neural Identifier"
                                    icon={<UserCircle />}
                                    placeholder="e.g. Alexa Pierce"
                                    required
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-white/5">
                                <HelixInput
                                    label="Neural Access Key"
                                    type="password"
                                    icon={<KeyRound />}
                                    placeholder="••••••••"
                                    required
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                />
                                <HelixInput
                                    label="Confirm Access Pattern"
                                    type="password"
                                    icon={<Lock />}
                                    placeholder="••••••••"
                                    required
                                    onChange={(e) => setFormData({ ...formData, confirm_password: e.target.value })}
                                />
                            </div>

                            <HelixButton
                                type="submit"
                                variant="premium"
                                size="lg"
                                isLoading={submitting}
                                className="w-full justify-center mt-8"
                                rightIcon={<ArrowRight className="w-5 h-5" />}
                            >
                                Finalize Integration
                            </HelixButton>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function SignupInvitePage() {
    return (
        <Suspense fallback={<HelixLoader text="Initializing" subtext="Preparing Link" />}>
            <InviteContent />
        </Suspense>
    );
}
