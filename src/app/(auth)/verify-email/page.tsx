'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import api from '@/lib/api';
import Link from 'next/link';
import {
    Mail,
    ShieldCheck,
    ChevronLeft,
    CheckCircle2,
    ArrowRight,
    Clock,
    RefreshCw
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { HelixButton } from '@/components/ui/HelixButton';
import { HelixLoader } from '@/components/ui/HelixLoader';

function VerifyEmailContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [timer, setTimer] = useState(600);
    const [loading, setLoading] = useState(false);
    const [otpSent, setOtpSent] = useState(false);
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    useEffect(() => {
        const urlEmail = searchParams.get('email');
        const storedEmail = localStorage.getItem('user_email');
        const finalEmail = urlEmail || storedEmail || '';
        setEmail(finalEmail);

        if (localStorage.getItem('from_login_verification') === 'true') {
            sendOTP(finalEmail);
            localStorage.removeItem('from_login_verification');
        }
    }, [searchParams]);

    useEffect(() => {
        if (!otpSent) return;
        const interval = setInterval(() => {
            setTimer((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(interval);
    }, [otpSent]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleOtpChange = (value: string, index: number) => {
        const numericValue = value.replace(/\D/g, '');
        if (numericValue === '' && value !== '') return;

        const newOtp = [...otp];
        newOtp[index] = numericValue.substring(numericValue.length - 1);
        setOtp(newOtp);

        if (numericValue && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const sendOTP = async (targetEmail: string) => {
        try {
            setLoading(true);
            await api.post('/auth/send-otp', {
                email: targetEmail,
                purpose: 'verification'
            });
            setOtpSent(true);
            setTimer(600);
        } catch (err: any) {
            console.error("OTP send error:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleVerify = async (e?: React.FormEvent) => {
        e?.preventDefault();
        const fullOtp = otp.join('');
        if (fullOtp.length !== 6) return;

        try {
            setLoading(true);
            const res = await api.post('/auth/verify-otp', {
                email,
                otp: fullOtp,
                purpose: 'verification'
            });

            if (res.data.success) {
                localStorage.removeItem('user_email');
                router.push(`/login?email=${encodeURIComponent(email)}&verified=true`);
            }
        } catch (err: any) {
            console.error("Verification error:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (otp.every(digit => digit !== '')) {
            handleVerify();
        }
    }, [otp]);

    return (
        <div className="w-full max-w-xl z-10">
            <Link href="/login" className="inline-flex items-center gap-3 text-muted-foreground hover:text-white transition-all mb-12 group helix-glass px-6 py-3 rounded-full border-white/5 hover:bg-white/10 shadow-lg">
                <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                <span className="text-[10px] font-black uppercase tracking-[0.4em]">Abort Protocol</span>
            </Link>

            <div className="helix-glass p-10 md:p-14 rounded-[4rem] border-white/5 shadow-22xl relative overflow-hidden text-center group">
                <div className="absolute top-0 left-0 w-full h-1.5 helix-gradient shadow-[0_0_15px_rgba(0,242,255,0.3)] rounded-t-[4rem]" />

                <div className="mb-12 flex flex-col items-center">
                    <div className="w-20 h-20 helix-gradient rounded-[2rem] flex items-center justify-center mb-8 shadow-[0_0_30px_rgba(0,242,255,0.4)] group-hover:scale-110 transition-transform duration-700">
                        <ShieldCheck className="w-10 h-10 text-black" />
                    </div>
                    <h1 className="text-4xl font-black italic tracking-tighter text-white mb-4 leading-none">
                        Neural <span className="text-primary not-italic">Sync</span>
                    </h1>
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground opacity-60 max-w-xs mx-auto mb-10 leading-relaxed">
                        A specialized authorization pattern has been projected to your interface.
                    </p>
                </div>

                <div className="bg-white/[0.03] p-8 rounded-[2.5rem] mb-12 border border-white/5 shadow-inner flex flex-col items-center">
                    <p className="text-[9px] font-black text-primary uppercase tracking-[0.5em] mb-3 opacity-60">Target Node Identity</p>
                    <p className="text-base font-bold text-white flex items-center gap-3">
                        <Mail className="w-4 h-4 text-primary" />
                        {email || 'Encrypted Identity'}
                    </p>
                </div>

                {!otpSent ? (
                    <HelixButton
                        onClick={() => sendOTP(email)}
                        variant="premium"
                        size="lg"
                        isLoading={loading}
                        disabled={!email}
                        className="w-full justify-center"
                        rightIcon={<ArrowRight size={18} />}
                    >
                        Synchronize Neural Matrix
                    </HelixButton>
                ) : (
                    <form onSubmit={handleVerify} className="space-y-12">
                        <div className="flex justify-center gap-3 md:gap-5">
                            {otp.map((digit, idx) => (
                                <input
                                    key={idx}
                                    ref={(el) => { inputRefs.current[idx] = el; }}
                                    type="text"
                                    maxLength={1}
                                    value={digit}
                                    onChange={(e) => handleOtpChange(e.target.value, idx)}
                                    onKeyDown={(e) => handleKeyDown(e, idx)}
                                    className="otp-input w-12 h-18 md:w-16 md:h-24 text-center text-3xl font-black bg-white/[0.03] border border-white/5 rounded-[1.5rem] focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all text-white shadow-inner"
                                />
                            ))}
                        </div>

                        <div className="flex items-center justify-between px-4">
                            <div className={cn(
                                "flex items-center gap-3 text-[10px] font-black tracking-[0.3em] uppercase",
                                timer < 60 ? "text-red-400 animate-pulse" : "text-primary/60"
                            )}>
                                <Clock size={14} className="group-hover:rotate-12 transition-transform" />
                                Expiring: {formatTime(timer)}
                            </div>
                            <button
                                type="button"
                                onClick={() => sendOTP(email)}
                                className="text-[10px] font-black text-primary uppercase tracking-[0.3em] hover:text-white transition-colors flex items-center gap-3 group/btn"
                            >
                                <RefreshCw size={14} className="group-hover/btn:rotate-180 transition-all duration-700" />
                                Resynchronize
                            </button>
                        </div>

                        <HelixButton
                            type="submit"
                            variant="premium"
                            size="lg"
                            isLoading={loading}
                            disabled={timer === 0}
                            className="w-full justify-center"
                            rightIcon={<CheckCircle2 size={20} />}
                        >
                            Authorize Sync
                        </HelixButton>
                    </form>
                )}
            </div>
        </div>
    );
}

export default function VerifyEmailPage() {
    return (
        <Suspense fallback={<HelixLoader text="Syncing Protocol" />}>
            <VerifyEmailContent />
        </Suspense>
    );
}
