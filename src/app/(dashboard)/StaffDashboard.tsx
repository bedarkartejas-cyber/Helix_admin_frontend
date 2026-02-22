'use client';

import Link from 'next/link';

export default function StaffDashboard({ data }: { data: any }) {
    return (
        <div className="min-h-screen bg-gray-50 p-6 md:p-10 font-sans">
            <div className="max-w-7xl mx-auto">
                {/* Header Area (Same UI as Admin) */}
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Staff Portal</h1>
                        <p className="text-gray-500 font-medium">📍 {data?.branch?.branch_name} — Welcome, {data?.user?.name}</p>
                    </div>
                    <div className="flex items-center gap-3">
                        {/* No Invite Button Here */}
                        <button onClick={() => { localStorage.clear(); window.location.href = '/login'; }} className="bg-white border border-gray-200 text-gray-600 px-5 py-2.5 rounded-xl font-bold hover:bg-red-50 hover:text-red-600 transition">
                            Logout
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Side (Same UI as Admin) */}
                    <div className="lg:col-span-2 space-y-8">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
                            <div className="bg-emerald-500 p-3 rounded-xl text-white">👤</div>
                            <div>
                                <p className="text-xs text-gray-400 font-bold uppercase">Your Role</p>
                                <h3 className="text-2xl font-bold text-gray-800">Store Staff</h3>
                            </div>
                        </div>

                        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
                            <h2 className="text-xl font-bold text-gray-800 mb-2">Store Inventory</h2>
                            <p className="text-gray-400 mb-6">Browse and update stock for products at this location.</p>
                            <Link href="/inventory" className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition inline-block">
                                View Products →
                            </Link>
                        </div>
                    </div>

                    {/* Right Side: Replaced Invitations with Notice Board */}
                    <div className="bg-indigo-600 p-8 rounded-3xl text-white shadow-xl">
                        <h2 className="text-xl font-bold mb-3">Notice Board</h2>
                        <p className="text-indigo-100 text-sm leading-relaxed mb-4">
                            You have permissions to view inventory and update stock levels.
                            Contact your administrator for account-level changes.
                        </p>
                        <div className="bg-indigo-500/30 p-4 rounded-xl text-xs border border-indigo-400/20">
                            <strong>Support:</strong> Contact Store Management
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}