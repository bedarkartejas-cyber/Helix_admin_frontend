'use client';

import { AmbientBackground } from '@/components/ui/AmbientBackground';

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-[#02040a] text-foreground flex items-center justify-center p-6 relative overflow-hidden">
            <AmbientBackground />

            <div className="relative z-10 w-full max-w-[1200px] flex items-center justify-center">
                {children}
            </div>

            {/* Subtle architectural elements */}
            <div className="fixed inset-0 pointer-events-none">
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(0,242,255,0.02),transparent)]" />
                <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] opacity-20" />
            </div>
        </div>
    );
}
