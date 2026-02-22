'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Loader2, Store, Cpu } from 'lucide-react';

export default function DashboardRedirector() {
    const router = useRouter();

    useEffect(() => {
        const checkRoleAndRedirect = async () => {
            try {
                const res = await api.get('/dashboard/summary');
                const isAdmin = res.data?.user?.is_admin;
                if (isAdmin) {
                    router.replace('/admin');
                } else {
                    router.replace('/staff');
                }
            } catch (err) {
                router.push('/login');
            }
        };

        checkRoleAndRedirect();
    }, [router]);

    return (
        <div className="min-h-screen bg-[#02040a] flex flex-col items-center justify-center gap-8 relative overflow-hidden">
            <div className="relative z-10 flex flex-col items-center gap-8">
                <div className="w-20 h-20 helix-gradient rounded-[2.5rem] flex items-center justify-center shadow-[0_0_30px_rgba(0,242,255,0.4)] animate-pulse">
                    <Cpu className="w-10 h-10 text-black" />
                </div>
                <div className="flex flex-col items-center gap-4">
                    <div className="w-10 h-10 border-t-2 border-r-2 border-primary rounded-full animate-spin shadow-[0_0_15px_rgba(0,242,255,0.2)]" />
                    <p className="text-[10px] font-black text-primary animate-pulse tracking-[0.5em] uppercase italic">
                        Authenticating Stream
                    </p>
                </div>
            </div>

            <div className="noise-overlay" />
        </div>
    );
}