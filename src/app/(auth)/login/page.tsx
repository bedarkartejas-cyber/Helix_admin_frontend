'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { gsap } from 'gsap';
import {
    Mail,
    Lock,
    ArrowRight,
    CheckCircle2,
    AlertCircle,
    Info,
    Cpu,
    Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { AmbientBackground } from '@/components/ui/AmbientBackground';
import { HelixInput } from '@/components/ui/HelixInput';
import { HelixLoader } from '@/components/ui/HelixLoader';
import { HelixButton } from '@/components/ui/HelixButton';

// ─────────────────────────────────────────────
//  Login Form
// ─────────────────────────────────────────────

type AlertType = 'success' | 'error' | 'info';
interface Alert {
    type: AlertType;
    text: string;
    email?: string;
}

function LoginContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const formRef = useRef<HTMLFormElement>(null);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [alert, setAlert] = useState<Alert | null>(null);

    // ── Entrance animation ────────────────────
    useEffect(() => {
        const ctx = gsap.context(() => {
            gsap.from('[data-anim]', {
                y: 30,
                opacity: 0,
                duration: 0.8,
                stagger: 0.1,
                ease: 'power3.out',
                clearProps: 'all',
            });
        }, formRef);
        return () => ctx.revert();
    }, []);

    // ── Pre-fill from query params ────────────
    useEffect(() => {
        if (searchParams.get('verified') === 'true') {
            setAlert({ type: 'success', text: 'Email verified successfully. You can now sign in.' });
            setEmail(searchParams.get('email') || '');
        }
    }, [searchParams]);

    // ── Submit ────────────────────────────────
    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setAlert(null);

        try {
            const res = await api.post('/auth/login', { email, password });
            localStorage.setItem('access_token', res.data.access_token);
            localStorage.setItem('user', JSON.stringify(res.data.user));
            router.push('/dashboard');
        } catch (err: any) {
            const detail = err.response?.data?.detail;
            if (detail?.requires_verification) {
                localStorage.setItem('from_login_verification', 'true');
                localStorage.setItem('user_email', email);
                setAlert({ type: 'info', text: 'Please verify your email before signing in.', email });
            } else {
                setAlert({
                    type: 'error',
                    text: typeof detail === 'string' ? detail : 'Invalid email or password.',
                });
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-md relative z-10">
            {/* Card */}
            <div className="glass-premium rounded-3xl p-12 shadow-[0_25px_80px_rgba(0,0,0,0.6),0_0_60px_rgba(0,242,255,0.05)] border border-primary/10">

                {/* Header */}
                <div className="text-center mb-12" data-anim>
                    <div className="w-16 h-16 helix-gradient rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-[0_0_40px_rgba(0,242,255,0.35)] group-hover:scale-105 transition-transform">
                        <Cpu className="w-8 h-8 text-black" />
                    </div>
                    <h1 className="text-3xl font-black italic tracking-tighter text-white mb-2">Welcome back</h1>
                    <p className="text-sm text-slate-400 font-light">Sign in to Helix Intelligence</p>
                </div>

                {/* Alert */}
                {alert && (
                    <div
                        data-anim
                        className={cn(
                            'flex items-start gap-3 p-5 rounded-2xl mb-8 text-sm',
                            alert.type === 'success' && 'bg-green-500/10 border border-green-500/20 text-green-400',
                            alert.type === 'error' && 'bg-red-500/10 border border-red-500/20 text-red-400',
                            alert.type === 'info' && 'bg-primary/10 border border-primary/20 text-primary',
                        )}
                    >
                        {alert.type === 'success' && <CheckCircle2 className="w-5 h-5 mt-0.5 shrink-0" />}
                        {alert.type === 'error' && <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />}
                        {alert.type === 'info' && <Info className="w-5 h-5 mt-0.5 shrink-0" />}
                        <div className="space-y-2">
                            <p>{alert.text}</p>
                            {alert.type === 'info' && alert.email && (
                                <Link
                                    href={`/verify-email?email=${encodeURIComponent(alert.email)}`}
                                    className="flex items-center gap-1.5 text-primary hover:text-white transition-colors text-xs font-semibold underline underline-offset-4"
                                >
                                    Verify email <ArrowRight className="w-3 h-3" />
                                </Link>
                            )}
                        </div>
                    </div>
                )}

                {/* Form */}
                <form ref={formRef} onSubmit={handleLogin} className="space-y-6">
                    <div data-anim>
                        <HelixInput
                            label="Email address"
                            type="email"
                            required
                            autoComplete="email"
                            placeholder="you@company.com"
                            icon={<Mail />}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <div data-anim>
                        <div className="flex items-center justify-between mb-2">
                            <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-[0.15em]">
                                Password
                            </label>
                            <Link
                                href="/forgot-password"
                                className="text-[10px] text-primary hover:text-white transition-colors font-semibold"
                            >
                                Forgot password?
                            </Link>
                        </div>
                        <HelixInput
                            type="password"
                            required
                            autoComplete="current-password"
                            placeholder="••••••••"
                            icon={<Lock />}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <div data-anim className="pt-2">
                        <HelixButton
                            type="submit"
                            variant="premium"
                            size="lg"
                            isLoading={loading}
                            className="w-full justify-center"
                            rightIcon={<ArrowRight className="w-4 h-4" />}
                        >
                            Sign In
                        </HelixButton>
                    </div>
                </form>

                {/* Footer */}
                <div data-anim className="mt-10 pt-8 border-t border-white/5 text-center">
                    <p className="text-sm text-slate-400">
                        Don&apos;t have an account?{' '}
                        <Link
                            href="/signup"
                            className="text-primary hover:text-white transition-colors font-semibold"
                        >
                            Sign up
                        </Link>
                    </p>
                </div>
            </div>

            {/* Footer note */}
            <p className="text-center text-[10px] text-slate-600 mt-8 font-medium tracking-wider">
                Helix Intelligence © 2025 · Secure access portal
            </p>
        </div>
    );
}

// ─────────────────────────────────────────────
//  Page export (Suspense boundary for useSearchParams)
// ─────────────────────────────────────────────

export default function LoginPage() {
    return (
        <Suspense fallback={<HelixLoader text="Loading" subtext="Please wait..." />}>
            <LoginContent />
        </Suspense>
    );
}
