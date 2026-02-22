'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import Link from 'next/link';
import {
    Mail,
    Lock,
    ShieldCheck,
    ChevronLeft,
    CheckCircle2,
    ArrowRight,
    KeyRound,
    Cpu,
    Fingerprint,
    ShieldAlert
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { HelixInput } from '@/components/ui/HelixInput';
import { HelixButton } from '@/components/ui/HelixButton';

export default function ForgotPasswordPage() {
    const router = useRouter();
    const [step, setStep] = useState(1);

    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const getErrorMessage = (err: any): string => {
        const detail = err.response?.data?.detail;
        if (Array.isArray(detail)) return detail[0]?.msg || "Invalid neural input.";
        if (typeof detail === 'string') return detail;
        if (err.response?.data?.message) return err.response.data.message;
        return "Critical system timeout.";
    };

    const handleRequestOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        try {
            await api.post('/auth/forgot-password', { email: email.trim() });
            setMessage({ type: 'success', text: 'Secure reset sequence projected to your channel.' });
            setStep(2);
        } catch (err: any) {
            setMessage({ type: 'error', text: getErrorMessage(err) });
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage(null);

        if (password !== confirmPassword) {
            setMessage({ type: 'error', text: "Neural keys do not match synchronization." });
            return;
        }

        setLoading(true);
        try {
            const verifyRes = await api.post('/auth/verify-otp', {
                email: email.trim(),
                otp: otp.trim(),
                purpose: 'password_reset'
            });

            if (verifyRes.data.success && verifyRes.data.reset_token) {
                await api.post('/auth/reset-password', {
                    reset_token: verifyRes.data.reset_token,
                    new_password: password,
                    confirm_password: confirmPassword
                });

                router.push(`/login?email=${encodeURIComponent(email)}&reset=true`);
            } else {
                setMessage({ type: 'error', text: verifyRes.data.message || "Invalid authorization pattern." });
            }
        } catch (err: any) {
            setMessage({ type: 'error', text: getErrorMessage(err) });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-xl z-10">
            <Link href="/login" className="inline-flex items-center gap-3 text-muted-foreground hover:text-white transition-all mb-12 group helix-glass px-6 py-3 rounded-full border-white/5 hover:bg-white/10 shadow-lg">
                <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                <span className="text-[10px] font-black uppercase tracking-[0.4em]">Return to Core</span>
            </Link>

            <div className="helix-glass p-10 md:p-14 rounded-[4rem] border-white/5 shadow-22xl relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1.5 helix-gradient shadow-[0_0_15px_rgba(0,242,255,0.3)] rounded-t-[4rem]" />

                <div className="mb-12">
                    <div className="w-20 h-20 helix-gradient rounded-[2rem] flex items-center justify-center mb-8 shadow-[0_0_30px_rgba(0,242,255,0.4)] group-hover:scale-110 transition-transform duration-700">
                        {step === 1 ? <Cpu className="w-10 h-10 text-black" /> : <ShieldCheck className="w-10 h-10 text-black" />}
                    </div>
                    <h1 className="text-4xl font-black italic tracking-tighter text-white mb-4 leading-none lowercase">
                        {step === 1 ? 'Pattern' : 'Neural'} <span className="text-primary not-italic uppercase">{step === 1 ? 'RECOVERY' : 'SYNC'}</span>
                    </h1>
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground opacity-60 leading-relaxed max-w-xs">
                        {step === 1
                            ? 'Authorize identification sequence to initiate branch synchronization.'
                            : `Node identified: ${email}. Apply neural override pattern.`}
                    </p>
                </div>

                {message && (
                    <div className={cn(
                        "p-6 rounded-[2rem] mb-10 text-[11px] font-black uppercase tracking-widest flex items-start gap-4 animate-in fade-in slide-in-from-top-4 duration-500 border",
                        message.type === 'success'
                            ? "bg-primary/10 text-primary border-primary/10 shadow-[0_0_20px_rgba(0,242,255,0.1)]"
                            : "bg-red-500/10 text-red-500 border-red-500/10"
                    )}>
                        {message.type === 'success' ? <CheckCircle2 className="shrink-0 mt-0.5" size={18} /> : <ShieldAlert className="shrink-0 mt-0.5" size={18} />}
                        <p className="leading-relaxed">{message.text}</p>
                    </div>
                )}

                {step === 1 ? (
                    <form onSubmit={handleRequestOtp} className="space-y-8">
                        <HelixInput
                            label="Node Identifier"
                            icon={<Mail />}
                            type="email"
                            required
                            placeholder="name@helix.systems"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                        <HelixButton
                            type="submit"
                            variant="premium"
                            size="lg"
                            isLoading={loading}
                            className="w-full justify-center"
                            rightIcon={<ArrowRight className="w-5 h-5" />}
                        >
                            Initiate Override
                        </HelixButton>
                    </form>
                ) : (
                    <form onSubmit={handleResetPassword} className="space-y-10">
                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.5em] ml-4 px-1 opacity-60">Authorization Pattern</label>
                            <div className="relative group/input">
                                <Fingerprint className="absolute left-7 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within/input:text-primary transition-colors" size={24} />
                                <input
                                    type="text"
                                    maxLength={6}
                                    placeholder="000 000"
                                    required
                                    className="w-full pl-16 pr-6 py-6 bg-white/[0.03] border border-white/5 rounded-[2rem] outline-none focus:ring-4 focus:ring-primary/10 focus:bg-white/5 font-black text-3xl tracking-[0.5em] text-center text-white transition-all shadow-inner placeholder:text-muted-foreground/30"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-6">
                            <HelixInput
                                label="New Neural Access Key"
                                icon={<KeyRound />}
                                type="password"
                                required
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <HelixInput
                                label="Confirm Access Pattern"
                                icon={<Lock />}
                                type="password"
                                required
                                placeholder="••••••••"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                            />
                        </div>

                        <div className="flex flex-col gap-6 pt-4">
                            <HelixButton
                                type="submit"
                                variant="premium"
                                size="lg"
                                isLoading={loading}
                                className="w-full justify-center"
                                rightIcon={<CheckCircle2 className="w-5 h-5" />}
                            >
                                Finalize Protocol
                            </HelixButton>
                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="text-[9px] font-black text-primary uppercase tracking-[0.5em] hover:text-white transition-colors underline underline-offset-8"
                            >
                                Redefine Exploration Identifier
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
