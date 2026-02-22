'use client';

import { useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';

export default function AdminDashboard({ data, refresh }: { data: any, refresh: () => void }) {
    // --- State for the Invite Modal ---
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    // --- Handle Sending Invite ---
    const handleSendInvite = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setStatus(null);
        try {
            await api.post('/auth/send-invite', { email: email.trim().toLowerCase() });
            setStatus({ type: 'success', text: `Invitation link sent to ${email}!` });
            setEmail('');
            if (refresh) refresh(); // Refresh the list in the background
        } catch (err: any) {
            setStatus({
                type: 'error',
                text: err.response?.data?.detail || 'Failed to send invitation.'
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6 md:p-10 font-sans">
            <div className="max-w-7xl mx-auto">
                {/* Header Area */}
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Admin Dashboard</h1>
                        <p className="text-gray-500 font-medium">📍 {data?.branch?.branch_name} — Welcome, {data?.user?.name}</p>
                    </div>
                    <div className="flex items-center gap-3">
                        {/* INVITE BUTTON: Now opens the modal */}
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition"
                        >
                            Invite Staff
                        </button>
                        <button
                            onClick={() => { localStorage.clear(); window.location.href = '/login'; }}
                            className="bg-white border border-gray-200 text-gray-600 px-5 py-2.5 rounded-xl font-bold hover:bg-red-50 hover:text-red-600 transition"
                        >
                            Logout
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Stats Area */}
                    <div className="lg:col-span-2 space-y-8">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                            <div className="bg-indigo-500 p-3 rounded-xl text-white">👥</div>
                            <div>
                                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Total Team Size</p>
                                <h3 className="text-2xl font-bold text-gray-800">{data?.total_users} Members</h3>
                            </div>
                        </div>

                        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
                            <h2 className="text-xl font-bold text-gray-800 mb-2">Inventory Management</h2>
                            <p className="text-gray-400 mb-6">Full access to manage products for {data?.branch?.branch_name}.</p>
                            <Link href="/inventory" className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition inline-block">
                                Open Inventory →
                            </Link>
                        </div>
                    </div>

                    {/* Pending Invitations Sidebar */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <h2 className="text-lg font-bold text-gray-800 mb-6">Staff Invitations</h2>
                        <div className="space-y-4">
                            {data?.recent_invites?.length > 0 ? data.recent_invites.map((invite: any) => (
                                <div key={invite.invite_id} className="p-4 bg-gray-50 rounded-xl border border-gray-100 flex justify-between items-center">
                                    <p className="text-sm font-bold text-gray-800 truncate max-w-[120px]">{invite.email}</p>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${invite.is_used ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                                        {invite.is_used ? 'Joined' : 'Pending'}
                                    </span>
                                </div>
                            )) : (
                                <p className="text-gray-400 text-sm text-center py-4 italic">No invites sent yet.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* --- INVITATION MODAL --- */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-8 transform transition-all animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-gray-800">Invite New Staff</h2>
                            <button
                                onClick={() => { setIsModalOpen(false); setStatus(null); }}
                                className="text-gray-400 hover:text-gray-600 text-2xl"
                            >
                                &times;
                            </button>
                        </div>

                        <p className="text-gray-500 text-sm mb-6 leading-relaxed">
                            The user will receive an email with a secure link to join <strong>{data?.branch?.branch_name}</strong>.
                        </p>

                        <form onSubmit={handleSendInvite} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase mb-1 ml-1">Email Address</label>
                                <input
                                    type="email"
                                    required
                                    placeholder="colleague@example.com"
                                    className="w-full p-3 border border-gray-200 rounded-xl text-gray-800 outline-none focus:ring-2 focus:ring-indigo-500 transition"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>

                            {status && (
                                <div className={`p-4 rounded-xl text-sm font-medium ${status.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
                                    {status.text}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-indigo-600 text-white p-4 rounded-2xl font-bold hover:bg-indigo-700 transition shadow-lg shadow-indigo-100 disabled:bg-gray-400 disabled:shadow-none"
                            >
                                {loading ? 'Sending Invitation...' : 'Send Invite Link'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}