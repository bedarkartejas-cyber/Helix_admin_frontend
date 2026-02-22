'use client';

import React, { useState } from 'react';
import {
    X,
    Mail,
    CheckCircle2,
    AlertCircle,
    Loader2,
    Send
} from 'lucide-react';
import { cn } from '@/lib/utils';
import api from '@/lib/api';

interface InviteModalProps {
    isOpen: boolean;
    onClose: () => void;
    adminEmail: string;
    onSuccess?: () => void;
}

export function InviteModal({ isOpen, onClose, adminEmail, onSuccess }: InviteModalProps) {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    const handleSendInvite = async (e: React.FormEvent) => {
        e.preventDefault();
        const targetEmail = email.trim().toLowerCase();

        if (targetEmail === adminEmail?.toLowerCase()) {
            setStatus({ type: 'error', text: 'Security Alert: Self-integration is not permitted.' });
            return;
        }

        setLoading(true);
        setStatus(null);
        try {
            await api.post('/auth/send-invite', { email: targetEmail });
            setStatus({ type: 'success', text: `Access transmission sent to ${targetEmail}` });
            setEmail('');
            onSuccess?.();
        } catch (err: any) {
            setStatus({ type: 'error', text: err.response?.data?.detail || 'Transmission failure.' });
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-background/95 backdrop-blur-[50px] flex items-center justify-center p-6 z-[100] animate-in fade-in transition-all">
            <div className="helix-glass w-full max-w-lg rounded-[4rem] shadow-[0_0_100px_rgba(0,242,255,0.1)] p-12 border-white/10 relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-2 helix-gradient shadow-[0_0_20px_rgba(0,242,255,0.4)]" />

                <div className="flex justify-between items-center mb-12">
                    <div>
                        <h2 className="text-4xl font-black italic tracking-tighter mb-2 text-white">Personnel <span className="text-primary not-italic">Integrate</span></h2>
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Authorize new agent access to Helix grid</p>
                    </div>
                    <button onClick={() => { onClose(); setStatus(null); }} className="p-4 bg-white/5 rounded-[2rem] hover:text-red-400 transition-all font-black group/close">
                        <X size={24} className="group-hover:rotate-90 transition-transform text-white" />
                    </button>
                </div>

                <form onSubmit={handleSendInvite} className="space-y-8 relative z-10">
                    <div className="space-y-4">
                        <label className="block text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em] ml-2">Digital Address</label>
                        <div className="relative">
                            <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-muted-foreground" />
                            <input
                                type="email"
                                required
                                placeholder="agent.identity@helix.grid"
                                className="w-full pl-16 pr-8 py-7 bg-white/5 border border-white/5 rounded-[2.5rem] text-white outline-none focus:ring-4 focus:ring-primary/10 focus:bg-white/10 transition-all font-black italic tracking-tight text-lg"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                    </div>

                    {status && (
                        <div className={cn(
                            "p-6 rounded-[2.5rem] flex gap-5 animate-in slide-in-from-top-4 border shadow-inner transition-all",
                            status.type === 'success' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'
                        )}>
                            {status.type === 'success' ? <CheckCircle2 size={24} /> : <AlertCircle size={24} />}
                            <p className="text-sm font-black italic leading-relaxed">{status.text}</p>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full helix-gradient text-black py-8 rounded-[2.5rem] font-black uppercase tracking-[0.4em] hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_20px_60px_rgba(0,242,255,0.3)] disabled:opacity-50 flex items-center justify-center gap-4 text-xs"
                    >
                        {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <>Initialize Integration <Send size={20} /></>}
                    </button>
                </form>
            </div>
        </div>
    );
}
