'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { gsap } from 'gsap';
import {
    Plus,
    Package,
    Trash2,
    Settings2,
    X,
    Search,
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    AlertCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import api from '@/lib/api';
import { LAPTOP_CATALOG, LaptopCatalogItem } from '@/constants/laptopCatalog';

import { Header } from '@/components/layout/Header';
import { HelixLoader } from '@/components/ui/HelixLoader';
import { HelixInput } from '@/components/ui/HelixInput';
import { HelixButton } from '@/components/ui/HelixButton';
import OfferManager from '@/components/features/inventory/OfferManager';

// ─────────────────────────────────────────────
//  Types
// ─────────────────────────────────────────────

interface Product {
    product_id: string;
    name: string;
    images: string;
    category: string;
    price: number;
    stock_quantity: number;
}

// ─────────────────────────────────────────────
//  Inventory Page
// ─────────────────────────────────────────────

export default function InventoryPage() {
    const containerRef = useRef<HTMLDivElement>(null);

    const [inventory, setInventory] = useState<Product[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isCatalogOpen, setIsCatalogOpen] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);
    const [userData, setUserData] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [initialSync, setInitialSync] = useState(true);
    const [editingOffers, setEditingOffers] = useState<Product | null>(null);
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

    // ── Catalog state ──
    const [selectedModel, setSelectedModel] = useState<LaptopCatalogItem | null>(null);
    const [manualDetails, setManualDetails] = useState({ price: '', stock_quantity: '' });
    const [catalogSearch, setCatalogSearch] = useState('');

    // ─── Data fetching ─────────────────────────
    const fetchInventory = useCallback(async () => {
        try {
            const res = await api.get('/products/');
            setInventory(res.data);
            const stored = localStorage.getItem('user');
            if (stored) {
                const user = JSON.parse(stored);
                setUserData(user);
                setIsAdmin(user.is_admin === true);
            }
        } catch {
            console.error('Failed to sync inventory.');
        } finally {
            setInitialSync(false);
        }
    }, []);

    useEffect(() => {
        fetchInventory();
    }, [fetchInventory]);

    // ─── GSAP card entrance ─────────────────────
    useEffect(() => {
        if (!initialSync) {
            const ctx = gsap.context(() => {
                gsap.from('.product-card', {
                    y: 24,
                    opacity: 0,
                    duration: 0.5,
                    stagger: 0.06,
                    ease: 'power2.out',
                    clearProps: 'all',
                });
            }, containerRef);
            return () => ctx.revert();
        }
    }, [initialSync]);

    // ─── Handlers ──────────────────────────────
    const handleAddToVault = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedModel) return;
        setLoading(true);
        try {
            await api.post('/products/', {
                name: selectedModel.name,
                images: selectedModel.images,
                url_link: selectedModel.url_link,
                category: selectedModel.category,
                price: parseFloat(manualDetails.price),
                stock_quantity: parseInt(manualDetails.stock_quantity, 10),
            });
            closeCatalog();
            await fetchInventory();
        } catch {
            alert('Failed to add product. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await api.delete(`/products/${id}`);
            setDeleteConfirm(null);
            fetchInventory();
        } catch {
            alert('Failed to delete product.');
        }
    };

    const closeCatalog = () => {
        setIsCatalogOpen(false);
        setSelectedModel(null);
        setManualDetails({ price: '', stock_quantity: '' });
        setCatalogSearch('');
    };

    // ─── Filtered lists ─────────────────────────
    const filteredInventory = inventory.filter((p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const filteredCatalog = LAPTOP_CATALOG.filter((l) =>
        l.name.toLowerCase().includes(catalogSearch.toLowerCase()) ||
        l.category?.toLowerCase().includes(catalogSearch.toLowerCase())
    );

    // ─── Loading state ──────────────────────────
    if (initialSync) {
        return <HelixLoader text="Inventory" subtext="Fetching products..." />;
    }

    return (
        <div className="flex-1 flex flex-col min-w-0 relative">
            <Header
                title="Inventory"
                showReturnLink
                showSearch
                onSearchChange={setSearchQuery}
                showAddButton={isAdmin}
                addButtonLabel="Add Product"
                onAddClick={() => setIsCatalogOpen(true)}
            />

            <main className="flex-1 overflow-y-auto">
                <div className="page-container py-8">

                    {/* Stats row */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                        <StatItem label="Total Products" value={inventory.length} />
                        <StatItem
                            label="In Stock"
                            value={inventory.filter((p) => p.stock_quantity > 0).length}
                            accent
                        />
                        <StatItem
                            label="Out of Stock"
                            value={inventory.filter((p) => p.stock_quantity === 0).length}
                            danger
                        />
                        <StatItem
                            label="Total Units"
                            value={inventory.reduce((s, p) => s + p.stock_quantity, 0)}
                        />
                    </div>

                    {/* Grid */}
                    {filteredInventory.length === 0 ? (
                        <EmptyState
                            isAdmin={isAdmin}
                            onAdd={() => setIsCatalogOpen(true)}
                        />
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5">
                            {filteredInventory.map((item) => (
                                <ProductCard
                                    key={item.product_id}
                                    item={item}
                                    isAdmin={isAdmin}
                                    onConfigureOffers={() => setEditingOffers(item)}
                                    onDeleteRequest={() => setDeleteConfirm(item.product_id)}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </main>

            {/* ── Offer Manager ── */}
            {editingOffers && (
                <OfferManager
                    productId={editingOffers.product_id}
                    productName={editingOffers.name}
                    productPrice={editingOffers.price}
                    productQuantity={editingOffers.stock_quantity}
                    onClose={() => {
                        setEditingOffers(null);
                        fetchInventory();
                    }}
                />
            )}

            {/* ── Delete Confirmation Modal ── */}
            {deleteConfirm && (
                <ConfirmModal
                    title="Delete Product"
                    description="This will permanently remove this product and all associated offers. This cannot be undone."
                    confirmLabel="Delete"
                    onConfirm={() => handleDelete(deleteConfirm)}
                    onCancel={() => setDeleteConfirm(null)}
                />
            )}

            {/* ── Catalog Modal ── */}
            {isCatalogOpen && (
                <CatalogModal
                    selectedModel={selectedModel}
                    manualDetails={manualDetails}
                    catalogSearch={catalogSearch}
                    filteredCatalog={filteredCatalog}
                    loading={loading}
                    onSelectModel={setSelectedModel}
                    onManualChange={setManualDetails}
                    onCatalogSearch={setCatalogSearch}
                    onSubmit={handleAddToVault}
                    onBack={() => setSelectedModel(null)}
                    onClose={closeCatalog}
                />
            )}
        </div>
    );
}

// ─────────────────────────────────────────────
//  Sub-components
// ─────────────────────────────────────────────

function StatItem({ label, value, accent, danger }: {
    label: string; value: number; accent?: boolean; danger?: boolean;
}) {
    return (
        <div className="helix-card rounded-2xl px-5 py-4">
            <p className="text-[10px] text-slate-500 font-medium uppercase tracking-[0.1em] mb-1">{label}</p>
            <p className={cn(
                'text-2xl font-bold tabular-nums',
                accent ? 'text-primary' : danger ? 'text-red-400' : 'text-white'
            )}>
                {value.toLocaleString()}
            </p>
        </div>
    );
}

function ProductCard({ item, isAdmin, onConfigureOffers, onDeleteRequest }: {
    item: Product;
    isAdmin: boolean;
    onConfigureOffers: () => void;
    onDeleteRequest: () => void;
}) {
    const inStock = item.stock_quantity > 0;

    return (
        <div className="product-card helix-card rounded-3xl overflow-hidden flex flex-col group">
            {/* Image area */}
            <div className="relative aspect-[4/3] bg-black/40 flex items-center justify-center p-8 border-b border-white/[0.04]">
                <img
                    src={item.images}
                    alt={item.name}
                    className="h-full w-full object-contain group-hover:scale-105 transition-transform duration-500 drop-shadow-2xl"
                />
                {/* Stock badge */}
                <div className="absolute top-4 right-4">
                    <span className={cn(
                        'badge',
                        inStock ? 'badge-success' : 'badge-danger'
                    )}>
                        {inStock ? `${item.stock_quantity} units` : 'Out of stock'}
                    </span>
                </div>
            </div>

            {/* Body */}
            <div className="flex flex-col flex-1 p-5 gap-4">
                <div className="flex-1">
                    <p className="text-[10px] text-primary/70 font-semibold uppercase tracking-[0.12em] mb-1">
                        {item.category}
                    </p>
                    <h3 className="text-sm font-semibold text-white leading-snug line-clamp-2">
                        {item.name}
                    </h3>
                </div>

                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-[10px] text-slate-600 uppercase tracking-wider mb-0.5">Price</p>
                        <p className="text-lg font-bold text-white tabular-nums">
                            ₹{Number(item.price).toLocaleString('en-IN')}
                        </p>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-1 border-t border-white/[0.05]">
                    <HelixButton
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={onConfigureOffers}
                        leftIcon={<Settings2 className="w-3.5 h-3.5" />}
                    >
                        Offers
                    </HelixButton>

                    {isAdmin && (
                        <HelixButton
                            variant="danger"
                            size="sm"
                            onClick={onDeleteRequest}
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                        </HelixButton>
                    )}
                </div>
            </div>
        </div>
    );
}

function EmptyState({ isAdmin, onAdd }: { isAdmin: boolean; onAdd: () => void }) {
    return (
        <div className="flex flex-col items-center justify-center py-32 gap-5 helix-card rounded-3xl">
            <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
                <Package className="w-8 h-8 text-slate-600" />
            </div>
            <div className="text-center">
                <h3 className="text-base font-semibold text-white mb-1">No products found</h3>
                <p className="text-sm text-slate-500">
                    {isAdmin ? 'Add your first product to get started.' : 'The inventory is empty.'}
                </p>
            </div>
            {isAdmin && (
                <HelixButton variant="primary" size="sm" onClick={onAdd} leftIcon={<Plus className="w-3.5 h-3.5" />}>
                    Add Product
                </HelixButton>
            )}
        </div>
    );
}

function ConfirmModal({ title, description, confirmLabel, onConfirm, onCancel }: {
    title: string;
    description: string;
    confirmLabel: string;
    onConfirm: () => void;
    onCancel: () => void;
}) {
    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-6 z-[200] animate-in fade-in duration-200">
            <div className="glass rounded-3xl p-8 w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200">
                <div className="flex items-start gap-4 mb-6">
                    <div className="w-10 h-10 rounded-2xl bg-red-500/10 border border-red-500/15 flex items-center justify-center shrink-0 mt-0.5">
                        <AlertCircle className="w-5 h-5 text-red-400" />
                    </div>
                    <div>
                        <h3 className="text-base font-semibold text-white mb-1">{title}</h3>
                        <p className="text-sm text-slate-400 leading-relaxed">{description}</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <HelixButton variant="secondary" size="md" className="flex-1" onClick={onCancel}>
                        Cancel
                    </HelixButton>
                    <HelixButton variant="danger" size="md" className="flex-1" onClick={onConfirm}>
                        {confirmLabel}
                    </HelixButton>
                </div>
            </div>
        </div>
    );
}

function CatalogModal({
    selectedModel,
    manualDetails,
    catalogSearch,
    filteredCatalog,
    loading,
    onSelectModel,
    onManualChange,
    onCatalogSearch,
    onSubmit,
    onBack,
    onClose,
}: {
    selectedModel: LaptopCatalogItem | null;
    manualDetails: { price: string; stock_quantity: string };
    catalogSearch: string;
    filteredCatalog: LaptopCatalogItem[];
    loading: boolean;
    onSelectModel: (m: LaptopCatalogItem) => void;
    onManualChange: (d: { price: string; stock_quantity: string }) => void;
    onCatalogSearch: (s: string) => void;
    onSubmit: (e: React.FormEvent) => void;
    onBack: () => void;
    onClose: () => void;
}) {
    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center p-6 z-[100] animate-in fade-in duration-200">
            <div className="glass-strong w-full max-w-5xl rounded-3xl shadow-2xl flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200 overflow-hidden">

                {/* Modal Header */}
                <div className="flex items-center justify-between px-8 py-6 border-b border-white/[0.06] shrink-0">
                    <div className="flex items-center gap-3">
                        {selectedModel && (
                            <button
                                onClick={onBack}
                                className="p-2 rounded-xl text-slate-500 hover:text-white hover:bg-white/[0.05] transition-all"
                            >
                                <ArrowLeft className="w-4 h-4" />
                            </button>
                        )}
                        <div>
                            <h2 className="text-lg font-semibold text-white">
                                {selectedModel ? 'Configure Product' : 'Product Catalog'}
                            </h2>
                            <p className="text-xs text-slate-500 mt-0.5">
                                {selectedModel
                                    ? `Set pricing and stock for ${selectedModel.name}`
                                    : 'Select a product to add to inventory'}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-xl text-slate-500 hover:text-white hover:bg-white/[0.05] transition-all"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-8">
                    {!selectedModel ? (
                        <>
                            {/* Search */}
                            <div className="relative mb-6">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                                <input
                                    type="text"
                                    placeholder="Search products..."
                                    value={catalogSearch}
                                    onChange={(e) => onCatalogSearch(e.target.value)}
                                    className="w-full pl-11 pr-4 py-3 bg-white/[0.04] border border-white/[0.07] rounded-2xl text-sm text-white placeholder:text-slate-600 outline-none focus:border-primary/30"
                                />
                            </div>

                            {/* Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {filteredCatalog.map((laptop) => (
                                    <button
                                        key={laptop.name}
                                        onClick={() => onSelectModel(laptop)}
                                        className="helix-card rounded-2xl p-5 text-left group transition-all hover:border-primary/20 hover:shadow-[0_0_0_1px_rgba(0,242,255,0.1)]"
                                    >
                                        <div className="aspect-[4/3] bg-black/40 rounded-xl flex items-center justify-center p-6 mb-4">
                                            <img
                                                src={laptop.images}
                                                alt={laptop.name}
                                                className="h-full w-full object-contain group-hover:scale-105 transition-transform duration-300"
                                            />
                                        </div>
                                        <p className="text-[10px] text-primary/60 font-semibold uppercase tracking-[0.1em] mb-1">
                                            {laptop.category}
                                        </p>
                                        <p className="text-sm font-medium text-white line-clamp-2 leading-snug">
                                            {laptop.name}
                                        </p>
                                    </button>
                                ))}
                            </div>
                        </>
                    ) : (
                        <form onSubmit={onSubmit} className="max-w-xl mx-auto space-y-8">
                            {/* Preview */}
                            <div className="flex items-center gap-6 p-6 helix-card rounded-2xl">
                                <div className="w-24 h-24 bg-black/40 rounded-2xl flex items-center justify-center p-4 shrink-0">
                                    <img
                                        src={selectedModel.images}
                                        alt={selectedModel.name}
                                        className="h-full w-full object-contain"
                                    />
                                </div>
                                <div>
                                    <div className="badge badge-primary mb-2">{selectedModel.category}</div>
                                    <h3 className="text-base font-semibold text-white leading-snug">
                                        {selectedModel.name}
                                    </h3>
                                </div>
                            </div>

                            {/* Fields */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                <HelixInput
                                    label="Price (₹)"
                                    type="number"
                                    required
                                    min={0}
                                    placeholder="e.g. 75000"
                                    value={manualDetails.price}
                                    onChange={(e) =>
                                        onManualChange({ ...manualDetails, price: e.target.value })
                                    }
                                />
                                <HelixInput
                                    label="Stock Quantity"
                                    type="number"
                                    required
                                    min={0}
                                    placeholder="e.g. 10"
                                    value={manualDetails.stock_quantity}
                                    onChange={(e) =>
                                        onManualChange({ ...manualDetails, stock_quantity: e.target.value })
                                    }
                                />
                            </div>

                            {/* Actions */}
                            <div className="flex gap-3">
                                <HelixButton
                                    type="button"
                                    variant="secondary"
                                    size="md"
                                    onClick={onBack}
                                    leftIcon={<ArrowLeft className="w-4 h-4" />}
                                >
                                    Back
                                </HelixButton>
                                <HelixButton
                                    type="submit"
                                    variant="premium"
                                    size="md"
                                    isLoading={loading}
                                    className="flex-1"
                                    rightIcon={<CheckCircle2 className="w-4 h-4" />}
                                >
                                    Add to Inventory
                                </HelixButton>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}
