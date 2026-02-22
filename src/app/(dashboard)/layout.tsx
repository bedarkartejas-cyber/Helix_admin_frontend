'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import api from '@/lib/api';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { HelixLoader } from '@/components/ui/HelixLoader';
import { AmbientBackground } from '@/components/ui/AmbientBackground';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const pathname = usePathname();
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const fetchUserData = useCallback(async () => {
        try {
            const res = await api.get('/dashboard/summary');
            setData(res.data);

            // Basic role protection
            const isAdmin = res.data?.user?.is_admin;
            if (pathname.startsWith('/admin') && !isAdmin) {
                router.replace('/staff');
            }
            if (pathname.startsWith('/staff') && isAdmin) {
                // We allow admins to see staff dashboard if they want? 
                // Or redirect to admin. Usually admins stay in admin.
            }

        } catch (err: any) {
            if (err.response?.status === 401) {
                router.push('/login');
            }
        } finally {
            setLoading(false);
        }
    }, [router, pathname]);

    useEffect(() => {
        fetchUserData();
    }, [fetchUserData]);

    if (loading) {
        return <HelixLoader subtext="Synchronizing Neural Link..." />;
    }

    if (!data) return null;

    const isAdmin = data?.user?.is_admin;

    return (
        <div className="min-h-screen bg-[#02040a] text-foreground flex overflow-hidden selection:bg-primary/20 selection:text-white">
            <AmbientBackground />

            <Sidebar
                isAdmin={isAdmin}
                branchName={data?.branch?.branch_name}
            />

            <main className="flex-grow flex flex-col h-screen overflow-y-auto z-10 bg-[radial-gradient(ellipse_at_top,rgba(0,242,255,0.01),transparent)]">
                {/* 
                  Note: Header is sometimes page-specific (different titles/buttons).
                  We can either put it here and pass props via context, 
                  or just keep it in individual pages for now but simplify the pages.
                */}
                {children}
            </main>
        </div>
    );
}
