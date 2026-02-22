'use client';

import { useState } from 'react';
import api from '@/lib/api';

interface ProductEditModalProps {
    product: any;
    onClose: () => void;
}

export default function ProductEditModal({ product, onClose }: ProductEditModalProps) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: product.name || '',
        price: product.price || 0,
        quantity: product.quantity || 0,
        description: product.description || '',
        image_url: product.image_url || ''
    });

    const handleSave = async () => {
        setLoading(true);
        try {
            // Standard PUT request to update the product by ID
            await api.put(`/products/${product.id}`, formData);
            alert("Product information synced successfully!");
            onClose(); // This triggers the refresh in InventoryPage
        } catch (err: any) {
            console.error("Update Error:", err);
            const msg = err.response?.data?.detail || "Failed to update product details.";
            alert(`Error: ${msg}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-lg rounded-[48px] p-10 shadow-2xl shadow-black/20 animate-in zoom-in-95 duration-300">

                {/* Modal Header */}
                <div className="flex justify-between items-start mb-8">
                    <div>
                        <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic">Edit Details</h2>
                        <p className="text-indigo-600 font-bold text-[10px] tracking-widest uppercase">ID: {product.id}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:text-rose-500 transition-colors"
                    >
                        &times;
                    </button>
                </div>

                {/* Form Body */}
                <div className="space-y-5">

                    <div className="space-y-1">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Product Title</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-indigo-500 focus:bg-white outline-none font-bold text-slate-700 transition-all"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Price (₹)</label>
                            <input
                                type="number"
                                value={formData.price}
                                onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                                className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-indigo-500 focus:bg-white outline-none font-bold text-slate-700 transition-all"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Stock Quantity</label>
                            <input
                                type="number"
                                value={formData.quantity}
                                onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) })}
                                className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-indigo-500 focus:bg-white outline-none font-bold text-slate-700 transition-all"
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Image URL</label>
                        <input
                            type="text"
                            value={formData.image_url}
                            onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                            placeholder="https://..."
                            className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-indigo-500 focus:bg-white outline-none font-bold text-slate-700 transition-all"
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Short Description</label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="w-full p-4 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-indigo-500 focus:bg-white outline-none font-bold text-slate-700 min-h-[100px] transition-all"
                        />
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-4">
                        <button
                            onClick={onClose}
                            className="flex-1 py-5 rounded-[24px] font-black text-[10px] uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-all"
                        >
                            Discard
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={loading}
                            className="flex-[2] py-5 bg-slate-900 text-white rounded-[24px] font-black text-[10px] uppercase tracking-widest shadow-xl shadow-slate-200 hover:bg-indigo-600 hover:shadow-indigo-100 transition-all active:scale-95"
                        >
                            {loading ? "Syncing..." : "Update Product"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}