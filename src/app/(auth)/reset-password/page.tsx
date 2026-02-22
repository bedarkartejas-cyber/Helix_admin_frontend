'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import api from '@/lib/api';
import {
    Lock,
    ChevronLeft,
    CheckCircle2,
    ArrowRight,
    KeyRound,
    RotateCw,
    ShieldAlert
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { HelixInput } from '@/components/ui/HelixInput';
import { HelixButton } from '@/components/ui/HelixButton';
import { HelixLoader } from '@/components/ui/HelixLoader';

function ResetPasswordForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get('token');

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const handleReset = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage(null);

        if (password !== confirmPassword) {
            setMessage({ type: 'error', text: "Neural keys do not match synchronization." });
            return;
        }

        setLoading(true);
        try {
            await api.post('/auth/reset-password', {
                reset_token: token,
                new_password: password,
                confirm_password: confirmPassword
            });

            setMessage({ type: 'success', text: 'Neural access key successfully redefined. Recalibrating...' });
            router.push('/login');
        } catch (err: any) {
            setMessage({ type: 'error', text: err.response?.data?.detail || 'Handshake failed: Invalid or expired sequence.' });
        } finally {
            setLoading(false);
        }
    };

    if (!token) {
        return (
            <div className="helix-glass p-10 md:p-14 rounded-[4rem] border-red-500/10 shadow-22xl max-w-xl text-center relative z-10 group">
                <div className="absolute top-0 left-0 w-full h-1.5 bg-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.3)] rounded-t-[4rem]" />
                <div className="w-20 h-20 bg-red-500/10 rounded-[2rem] flex items-center justify-center mb-10 border border-red-500/20 mx-auto group-hover:scale-110 transition-transform duration-700">
                    <ShieldAlert className="w-10 h-10 text-red-500" />
                </div>
                <h2 className="text-4xl font-black italic tracking-tighter mb-4 leading-none lowercase">Invalid <span className="text-red-500 not-italic uppercase">SEQUENCE</span></h2>
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground opacity-60 leading-relaxed mb-12">Authorization token not found. Sequence verification failed.</p>
                <Link href="/forgot-password" title="Return to Recovery" className="w-full bg-white/[0.03] border border-white/5 text-white py-6 rounded-[2.5rem] font-black uppercase tracking-[0.4em] text-[10px] hover:bg-white/5 transition-all flex items-center justify-center gap-3">
                    <ChevronLeft size={18} /> Recovery Shield
                </Link>
            </div>
        );
    }

    return (
        <div className="w-full max-w-xl z-10">
            <div className="helix-glass p-10 md:p-14 rounded-[4rem] border-white/5 shadow-22xl relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1.5 helix-gradient shadow-[0_0_15px_rgba(0,242,255,0.3)] rounded-t-[4rem]" />

                <div className="mb-12 text-center">
                    <div className="w-20 h-20 helix-gradient rounded-[2.5rem] flex items-center justify-center mb-8 shadow-[0_0_30px_rgba(0,242,255,0.4)] mx-auto group-hover:scale-110 transition-transform duration-700">
                        <RotateCw className="w-10 h-10 text-black animate-spin-slow" />
                    </div>
                    <h1 className="text-4xl font-black italic tracking-tighter text-white mb-4 leading-none lowercase">
                        Core <span className="text-primary not-italic uppercase">REDEFINITION</span>
                    </h1>
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground opacity-60 leading-relaxed max-w-xs mx-auto">Establish a new security foundation for your identity in the Matrix.</p>
                </div>

                {message && (
                    <div className={cn(
                        "p-6 rounded-[2rem] mb-10 text-[11px] font-black uppercase tracking-widest flex items-start gap-4 animate-in fade-in slide-in-from-top-4 duration-500 border",
                        message.type === 'success' ? "bg-primary/10 text-primary border-primary/10 shadow-[0_0_20px_rgba(0,242,255,0.1)]" : "bg-red-500/10 text-red-500 border-red-500/10"
                    )}>
                        {message.type === 'success' ? <CheckCircle2 className="shrink-0 mt-0.5" size={18} /> : <ShieldAlert className="shrink-0 mt-0.5" size={18} />}
                        <p className="leading-relaxed">{message.text}</p>
                    </div>
                )}

                <form onSubmit={handleReset} className="space-y-8">
                    <HelixInput
                        label="New Neural Access Key"
                        type="password"
                        icon={<KeyRound />}
                        placeholder="••••••••"
                        required
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    <HelixInput
                        label="Confirm Redefinition"
                        type="password"
                        icon={<Lock />}
                        placeholder="••••••••"
                        required
                        onChange={(e) => setConfirmPassword(e.target.value)}
                    />

                    <HelixButton
                        type="submit"
                        variant="premium"
                        size="lg"
                        isLoading={loading}
                        className="w-full justify-center mt-4"
                        rightIcon={<ArrowRight className="w-5 h-5" />}
                    >
                        Finalize Redefinition
                    </HelixButton>
                </form>
            </div>
        </div>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={<HelixLoader text="Syncing Protocol" />}>
            <ResetPasswordForm />
        </Suspense>
    );
}
