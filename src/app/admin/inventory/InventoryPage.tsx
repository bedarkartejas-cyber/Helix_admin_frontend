'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import OfferManager from '@/components/features/inventory/OfferManager'; // Adjust path if moved to components
import ProductEditModal from './ProductEditModal'; // Adjust path if moved to components

export default function InventoryPage() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Modal States
    const [selectedProduct, setSelectedProduct] = useState<any>(null);
    const [viewMode, setViewMode] = useState<'none' | 'edit' | 'offers'>('none');

    // 1. Load All Products
    const fetchProducts = async () => {
        setLoading(true);
        try {
            const res = await api.get('/products');
            setProducts(res.data);
        } catch (err) {
            console.error("Inventory Fetch Error:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    // 2. Delete Logic
    const handleDelete = async (id: string, name: string) => {
        if (!confirm(`Are you sure you want to delete "${name}"? This will also remove all linked Bank and UPI offers.`)) return;

        try {
            await api.delete(`/products/${id}`);
            setProducts(products.filter((p: any) => p.id !== id));
            alert("Product and linked offers deleted successfully.");
        } catch (err) {
            alert("Failed to delete product.");
        }
    };

    // 3. Filtered View
    const filteredProducts = products.filter((p: any) =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return (
        <div className="h-screen w-full flex flex-col items-center justify-center bg-white">
            <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Syncing Inventory...</p>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#F8FAFC] p-6 md:p-12 font-sans">

            {/* Header Section */}
            <div className="max-w-6xl mx-auto mb-10">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <h1 className="text-5xl font-black text-slate-900 tracking-tighter italic">INVENTORY.</h1>
                        <p className="text-slate-400 font-bold text-xs uppercase tracking-[0.3em] mt-2">
                            Manage Products & Financial Multi-Offers
                        </p>
                    </div>

                    <div className="flex items-center gap-4">
                        <input
                            type="text"
                            placeholder="Search products..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-white border-none shadow-sm rounded-2xl px-6 py-4 text-sm font-bold text-slate-600 focus:ring-2 ring-indigo-500 w-64 transition-all"
                        />
                        <div className="bg-indigo-600 text-white px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-indigo-100">
                            Items: {filteredProducts.length}
                        </div>
                    </div>
                </div>
            </div>

            {/* Product Grid */}
            <div className="max-w-6xl mx-auto grid gap-4">
                {filteredProducts.length > 0 ? (
                    filteredProducts.map((product: any) => (
                        <div
                            key={product.id}
                            className="bg-white rounded-[32px] p-2 pr-6 border border-slate-100 flex flex-col md:flex-row items-center justify-between hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-500 group"
                        >
                            <div className="flex items-center gap-6 p-2">
                                {/* Thumbnail */}
                                <div className="w-20 h-20 bg-slate-50 rounded-[24px] flex items-center justify-center overflow-hidden border border-slate-50">
                                    {product.image_url ? (
                                        <img src={product.image_url} alt="" className="w-full h-full object-contain p-2" />
                                    ) : (
                                        <span className="text-[10px] font-black text-slate-300 uppercase">No Img</span>
                                    )}
                                </div>

                                {/* Info */}
                                <div>
                                    <h3 className="text-xl font-black text-slate-800 tracking-tight">{product.name}</h3>
                                    <div className="flex items-center gap-4 mt-1">
                                        <span className="text-indigo-600 font-black text-sm">₹{product.price.toLocaleString()}</span>
                                        <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                                        <span className={`text-[10px] font-black uppercase tracking-widest ${product.quantity > 5 ? 'text-emerald-500' : 'text-rose-500'}`}>
                                            Stock: {product.quantity}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center gap-2 py-4 md:py-0">
                                <button
                                    onClick={() => { setSelectedProduct(product); setViewMode('edit'); }}
                                    className="px-6 py-3 rounded-2xl bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 hover:text-white transition-all"
                                >
                                    Edit Info
                                </button>

                                <button
                                    onClick={() => { setSelectedProduct(product); setViewMode('offers'); }}
                                    className="px-6 py-3 rounded-2xl bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all"
                                >
                                    Manage Offers
                                </button>

                                <button
                                    onClick={() => handleDelete(product.id, product.name)}
                                    className="w-12 h-12 flex items-center justify-center rounded-2xl bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white transition-all"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-20 bg-white rounded-[40px] border-2 border-dashed border-slate-100">
                        <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No products found matching your search.</p>
                    </div>
                )}
            </div>

            {/* --- MODAL LOGIC --- */}

            {/* Offer Manager Drawer (The code we built earlier) */}
            {viewMode === 'offers' && selectedProduct && (
                <OfferManager
                    productId={selectedProduct.id}
                    productName={selectedProduct.name}
                    productPrice={selectedProduct.price}
                    productQuantity={selectedProduct.quantity}
                    onClose={() => setViewMode('none')}
                />
            )}

            {/* Product Editor Modal */}
            {viewMode === 'edit' && selectedProduct && (
                <ProductEditModal
                    product={selectedProduct}
                    onClose={() => {
                        setViewMode('none');
                        fetchProducts(); // Refresh list after edit
                    }}
                />
            )}
        </div>
    );
}