'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import api from '@/lib/api';
import { OFFER_ASSETS } from '@/constants/offerAssets';
import { gsap } from 'gsap';
import {
    X,
    CreditCard,
    Smartphone,
    Zap,
    Box,
    Save,
    Edit2,
    Trash2,
    Loader2,
    Banknote,
    RefreshCw,
    CheckCircle2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { HelixInput } from '@/components/ui/HelixInput';
import { HelixButton } from '@/components/ui/HelixButton';

// ─────────────────────────────────────────────
//  Types
// ─────────────────────────────────────────────

interface OfferManagerProps {
    productId: string;
    productName: string;
    productPrice: number;
    productQuantity: number;
    onClose: () => void;
}

type TabId = 'details' | 'credit' | 'debit' | 'emi' | 'upi';

const TABS: { id: TabId; label: string; icon: React.ElementType }[] = [
    { id: 'details', label: 'Details', icon: Box },
    { id: 'credit', label: 'Credit', icon: CreditCard },
    { id: 'debit', label: 'Debit', icon: CreditCard },
    { id: 'emi', label: 'EMI', icon: Banknote },
    { id: 'upi', label: 'UPI', icon: Smartphone },
];

const OFFER_ROUTE_MAP: Record<string, string> = {
    credit: 'credit-card-offers',
    debit: 'debit-card-offers',
    emi: 'emi-plans',
    upi: 'upi-offers',
};

const safeLogoSrc = (url: unknown): string | null => {
    if (typeof url === 'string' && url.trim()) return url;
    return null;
};

// ─────────────────────────────────────────────
//  OfferManager
// ─────────────────────────────────────────────

export default function OfferManager({
    productId,
    productName,
    productPrice,
    productQuantity,
    onClose,
}: OfferManagerProps) {
    const panelRef = useRef<HTMLDivElement>(null);

    const [activeTab, setActiveTab] = useState<TabId>('details');
    const [loading, setLoading] = useState(false);
    const [existingOffers, setExistingOffers] = useState<any[]>([]);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    // ── Product details state ─────────────────
    const [details, setDetails] = useState({
        name: productName,
        price: productPrice,
        stock_quantity: productQuantity,
    });

    useEffect(() => {
        setDetails({ name: productName, price: productPrice, stock_quantity: productQuantity });
    }, [productName, productPrice, productQuantity]);

    // ── Offer form states ─────────────────────
    const initCard = {
        bank_name: '', bank_logo_url: '', card_network: 'Visa', network_logo_url: '',
        discount_percent: 10, max_discount_amount: 5000, min_purchase_value: 10000, offer_description: '',
    };
    const initEmi = {
        institute_name: '', institute_logo_url: '', tenure_months: 6,
        interest_rate_pa: 14, is_no_cost_emi: true, processing_fee: 0, min_purchase_amount: 5000,
    };
    const initUpi = {
        platform_name: '', platform_logo_url: '', discount_amount: 500,
        min_purchase_value: 5000, offer_description: '', is_flat_discount: true,
    };

    const [cardData, setCardData] = useState(initCard);
    const [emiData, setEmiData] = useState(initEmi);
    const [upiData, setUpiData] = useState(initUpi);

    // ── EMI preview ───────────────────────────
    const emiPreview = useMemo(() => {
        const p = details.price || 0;
        const t = emiData.tenure_months || 1;
        const r = emiData.is_no_cost_emi ? 0 : emiData.interest_rate_pa / 12 / 100;
        const monthly = r > 0
            ? Math.ceil((p * r * Math.pow(1 + r, t)) / (Math.pow(1 + r, t) - 1))
            : Math.ceil(p / t);
        return { monthly, total: monthly * t + (emiData.processing_fee || 0) };
    }, [details.price, emiData.tenure_months, emiData.interest_rate_pa, emiData.is_no_cost_emi, emiData.processing_fee]);

    // ── Entrance animation ────────────────────
    useEffect(() => {
        const ctx = gsap.context(() => {
            gsap.from(panelRef.current, {
                x: '100%',
                duration: 0.5,
                ease: 'power3.out',
            });
        });
        return () => ctx.revert();
    }, []);

    // ── Data fetching ─────────────────────────
    const fetchOffers = async () => {
        try {
            setLoading(true);
            const res = await api.get(`/products/${productId}/all-offers`);
            setExistingOffers(res.data || []);
        } catch {
            console.error('Failed to fetch offers');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOffers();
    }, [productId]);

    const showToast = (type: 'success' | 'error', text: string) => {
        setToast({ type, text });
        setTimeout(() => setToast(null), 3000);
    };

    // ── Handlers ──────────────────────────────
    const handleUpdateDetails = async () => {
        setLoading(true);
        try {
            await api.put(`/products/${productId}`, {
                name: details.name,
                price: Number(details.price),
                stock_quantity: Number(details.stock_quantity),
            });
            showToast('success', 'Product details updated successfully.');
        } catch {
            showToast('error', 'Failed to update details.');
        } finally {
            setLoading(false);
        }
    };

    const handleSaveOffer = async () => {
        if (activeTab === 'details') return;
        setLoading(true);
        try {
            const route = OFFER_ROUTE_MAP[activeTab];
            const data = activeTab === 'emi' ? emiData : activeTab === 'upi' ? upiData : cardData;
            if (editingId) {
                await api.put(`/products/${productId}/${route}/${editingId}`, data);
            } else {
                await api.post(`/products/${productId}/${route}`, data);
            }
            setEditingId(null);
            setCardData(initCard);
            setEmiData(initEmi);
            setUpiData(initUpi);
            await fetchOffers();
            showToast('success', editingId ? 'Offer updated.' : 'Offer added successfully.');
        } catch {
            showToast('error', 'Failed to save offer. Please check all fields.');
        } finally {
            setLoading(false);
        }
    };

    const handleEditOffer = (offer: any) => {
        setEditingId(offer.id);
        setActiveTab(offer.type as TabId);
        if (offer.type === 'credit' || offer.type === 'debit') setCardData({ ...offer });
        else if (offer.type === 'emi') setEmiData({ ...offer });
        else if (offer.type === 'upi') setUpiData({ ...offer });
    };

    const handleDeleteOffer = async (offer: any) => {
        if (!confirm('Delete this offer? This cannot be undone.')) return;
        setLoading(true);
        try {
            await api.delete(`/products/${productId}/${OFFER_ROUTE_MAP[offer.type]}/${offer.id}`);
            await fetchOffers();
            showToast('success', 'Offer removed.');
        } catch {
            showToast('error', 'Failed to delete offer.');
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        gsap.to(panelRef.current, {
            x: '100%',
            duration: 0.35,
            ease: 'power2.in',
            onComplete: onClose,
        });
    };

    const filteredOffers = existingOffers.filter((o) => o.type === activeTab);

    // ─────────────────────────────────────────────
    //  Render
    // ─────────────────────────────────────────────

    return (
        <div className="fixed inset-0 z-[150] flex justify-end">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={handleClose}
            />

            {/* Panel */}
            <div
                ref={panelRef}
                className="relative w-full md:w-[560px] h-full bg-[#030712] border-l border-white/[0.06] flex flex-col overflow-hidden shadow-2xl"
            >
                {/* Top accent */}
                <div className="absolute top-0 left-0 w-px h-full bg-gradient-to-b from-primary/40 via-primary/10 to-transparent" />

                {/* Toast */}
                {toast && (
                    <div className={cn(
                        'absolute top-4 right-4 left-4 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium shadow-2xl animate-in slide-in-from-top-2 duration-300',
                        toast.type === 'success'
                            ? 'bg-green-500/10 border border-green-500/20 text-green-400'
                            : 'bg-red-500/10 border border-red-500/20 text-red-400'
                    )}>
                        {toast.type === 'success'
                            ? <CheckCircle2 className="w-4 h-4 shrink-0" />
                            : <X className="w-4 h-4 shrink-0" />}
                        {toast.text}
                    </div>
                )}

                {/* Header */}
                <div className="shrink-0 flex items-center justify-between px-6 py-4 border-b border-white/[0.06] bg-black/20">
                    <div>
                        <h2 className="text-base font-semibold text-white">Manage Offers</h2>
                        <p className="text-xs text-slate-500 mt-0.5 truncate max-w-[300px]">{productName}</p>
                    </div>
                    <button
                        onClick={handleClose}
                        className="p-2 rounded-xl text-slate-500 hover:text-white hover:bg-white/[0.05] transition-all"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Tabs */}
                <div className="shrink-0 flex items-center gap-1 px-4 py-3 border-b border-white/[0.05] overflow-x-auto">
                    {TABS.map((tab) => {
                        const Icon = tab.icon;
                        const count = existingOffers.filter((o) => o.type === tab.id).length;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => { setActiveTab(tab.id); setEditingId(null); }}
                                className={cn(
                                    'flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all',
                                    activeTab === tab.id
                                        ? 'bg-primary/10 text-primary border border-primary/20'
                                        : 'text-slate-500 hover:text-slate-300 hover:bg-white/[0.04] border border-transparent'
                                )}
                            >
                                <Icon className="w-3.5 h-3.5 shrink-0" />
                                {tab.label}
                                {tab.id !== 'details' && count > 0 && (
                                    <span className={cn(
                                        'text-[9px] font-bold px-1.5 py-0.5 rounded-full',
                                        activeTab === tab.id ? 'bg-primary/20 text-primary' : 'bg-white/8 text-slate-400'
                                    )}>{count}</span>
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto">

                    {/* ── Details Tab ── */}
                    {activeTab === 'details' && (
                        <div className="p-6 space-y-6 animate-in fade-in duration-200">
                            <SectionCard title="Product Information">
                                <div className="space-y-4">
                                    <HelixInput
                                        label="Product Name"
                                        type="text"
                                        value={details.name}
                                        onChange={(e) => setDetails({ ...details, name: e.target.value })}
                                    />
                                    <div className="grid grid-cols-2 gap-4">
                                        <HelixInput
                                            label="Price (₹)"
                                            type="number"
                                            min={0}
                                            value={details.price}
                                            onChange={(e) => setDetails({ ...details, price: Number(e.target.value) })}
                                        />
                                        <HelixInput
                                            label="Stock Qty"
                                            type="number"
                                            min={0}
                                            value={details.stock_quantity}
                                            onChange={(e) =>
                                                setDetails({ ...details, stock_quantity: Number(e.target.value) })
                                            }
                                        />
                                    </div>
                                </div>
                            </SectionCard>

                            <HelixButton
                                variant="premium"
                                size="md"
                                isLoading={loading}
                                onClick={handleUpdateDetails}
                                leftIcon={<Save className="w-4 h-4" />}
                                className="w-full justify-center"
                            >
                                Save Changes
                            </HelixButton>
                        </div>
                    )}

                    {/* ── Offer Tabs ── */}
                    {activeTab !== 'details' && (
                        <div className="p-6 space-y-6 animate-in fade-in duration-200">

                            {/* Provider picker */}
                            <SectionCard title="Payment Provider">
                                <ProviderGrid
                                    activeTab={activeTab}
                                    cardData={cardData}
                                    emiData={emiData}
                                    upiData={upiData}
                                    setCardData={setCardData}
                                    setEmiData={setEmiData}
                                    setUpiData={setUpiData}
                                />
                            </SectionCard>

                            {/* Offer config */}
                            <SectionCard title={editingId ? 'Edit Offer' : 'New Offer'}>
                                {(activeTab === 'credit' || activeTab === 'debit') && (
                                    <div className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <HelixInput
                                                label="Discount %"
                                                type="number" min={0} max={100}
                                                value={cardData.discount_percent}
                                                onChange={(e) =>
                                                    setCardData({ ...cardData, discount_percent: Number(e.target.value) })
                                                }
                                            />
                                            <HelixInput
                                                label="Max Discount (₹)"
                                                type="number" min={0}
                                                value={cardData.max_discount_amount}
                                                onChange={(e) =>
                                                    setCardData({ ...cardData, max_discount_amount: Number(e.target.value) })
                                                }
                                            />
                                        </div>
                                        <HelixInput
                                            label="Min Purchase (₹)"
                                            type="number" min={0}
                                            value={cardData.min_purchase_value}
                                            onChange={(e) =>
                                                setCardData({ ...cardData, min_purchase_value: Number(e.target.value) })
                                            }
                                        />
                                    </div>
                                )}

                                {activeTab === 'emi' && (
                                    <div className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <HelixInput
                                                label="Tenure (months)"
                                                type="number" min={1}
                                                value={emiData.tenure_months}
                                                onChange={(e) =>
                                                    setEmiData({ ...emiData, tenure_months: Number(e.target.value) })
                                                }
                                            />
                                            <HelixInput
                                                label="Min Purchase (₹)"
                                                type="number" min={0}
                                                value={emiData.min_purchase_amount}
                                                onChange={(e) =>
                                                    setEmiData({ ...emiData, min_purchase_amount: Number(e.target.value) })
                                                }
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <HelixInput
                                                label="Interest Rate (% p.a.)"
                                                type="number" min={0}
                                                disabled={emiData.is_no_cost_emi}
                                                value={emiData.is_no_cost_emi ? 0 : emiData.interest_rate_pa}
                                                onChange={(e) =>
                                                    setEmiData({ ...emiData, interest_rate_pa: Number(e.target.value) })
                                                }
                                            />
                                            <HelixInput
                                                label="Processing Fee (₹)"
                                                type="number" min={0}
                                                value={emiData.processing_fee}
                                                onChange={(e) =>
                                                    setEmiData({ ...emiData, processing_fee: Number(e.target.value) })
                                                }
                                            />
                                        </div>

                                        {/* No Cost toggle */}
                                        <button
                                            type="button"
                                            onClick={() => setEmiData({ ...emiData, is_no_cost_emi: !emiData.is_no_cost_emi })}
                                            className="w-full flex items-center justify-between p-4 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:bg-white/[0.05] transition-all"
                                        >
                                            <div className="flex items-center gap-3">
                                                <Zap className={cn('w-4 h-4', emiData.is_no_cost_emi ? 'text-primary' : 'text-slate-600')} />
                                                <div className="text-left">
                                                    <p className="text-sm font-medium text-white">No-cost EMI</p>
                                                    <p className="text-[11px] text-slate-500">Waive interest charges</p>
                                                </div>
                                            </div>
                                            <div className={cn(
                                                'w-10 h-6 rounded-full p-0.5 transition-colors duration-200',
                                                emiData.is_no_cost_emi ? 'bg-primary' : 'bg-white/10'
                                            )}>
                                                <div className={cn(
                                                    'w-5 h-5 rounded-full bg-white shadow transition-transform duration-200',
                                                    emiData.is_no_cost_emi ? 'translate-x-4' : 'translate-x-0'
                                                )} />
                                            </div>
                                        </button>

                                        {/* EMI Preview */}
                                        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-between">
                                            <div>
                                                <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Monthly EMI</p>
                                                <p className="text-xl font-bold text-white">
                                                    ₹{emiPreview.monthly.toLocaleString()}
                                                    <span className="text-xs text-slate-500 font-normal ml-1">/ mo</span>
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Total Payable</p>
                                                <p className="text-base font-bold text-primary">₹{emiPreview.total.toLocaleString()}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'upi' && (
                                    <div className="grid grid-cols-2 gap-4">
                                        <HelixInput
                                            label="Discount Amount (₹)"
                                            type="number" min={0}
                                            value={upiData.discount_amount}
                                            onChange={(e) =>
                                                setUpiData({ ...upiData, discount_amount: Number(e.target.value) })
                                            }
                                        />
                                        <HelixInput
                                            label="Min Purchase (₹)"
                                            type="number" min={0}
                                            value={upiData.min_purchase_value}
                                            onChange={(e) =>
                                                setUpiData({ ...upiData, min_purchase_value: Number(e.target.value) })
                                            }
                                        />
                                    </div>
                                )}
                            </SectionCard>

                            {/* Actions */}
                            <div className="flex gap-3">
                                {editingId && (
                                    <HelixButton
                                        variant="secondary"
                                        size="md"
                                        onClick={() => {
                                            setEditingId(null);
                                            setCardData(initCard);
                                            setEmiData(initEmi);
                                            setUpiData(initUpi);
                                        }}
                                        leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
                                    >
                                        Cancel
                                    </HelixButton>
                                )}
                                <HelixButton
                                    variant="premium"
                                    size="md"
                                    isLoading={loading}
                                    onClick={handleSaveOffer}
                                    leftIcon={<Save className="w-3.5 h-3.5" />}
                                    className="flex-1 justify-center"
                                >
                                    {editingId ? 'Update Offer' : 'Add Offer'}
                                </HelixButton>
                            </div>

                            {/* Existing offers list */}
                            {filteredOffers.length > 0 && (
                                <SectionCard title={`Active Offers (${filteredOffers.length})`}>
                                    <div className="space-y-2">
                                        {filteredOffers.map((offer) => (
                                            <OfferRow
                                                key={offer.id}
                                                offer={offer}
                                                onEdit={() => handleEditOffer(offer)}
                                                onDelete={() => handleDeleteOffer(offer)}
                                            />
                                        ))}
                                    </div>
                                </SectionCard>
                            )}

                            {filteredOffers.length === 0 && !loading && (
                                <div className="text-center py-12 text-slate-600">
                                    <Banknote className="w-10 h-10 mx-auto mb-3 opacity-30" />
                                    <p className="text-sm">No offers yet. Add one above.</p>
                                </div>
                            )}

                            {loading && (
                                <div className="flex items-center justify-center py-8 text-slate-600 gap-3">
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span className="text-sm">Loading...</span>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────
//  Sub-components
// ─────────────────────────────────────────────

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div className="space-y-3">
            <h3 className="text-[10px] font-semibold text-slate-500 uppercase tracking-[0.12em]">{title}</h3>
            <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-4">
                {children}
            </div>
        </div>
    );
}

function ProviderGrid({ activeTab, cardData, emiData, upiData, setCardData, setEmiData, setUpiData }: any) {
    const assets =
        activeTab === 'upi' ? OFFER_ASSETS?.upi
            : activeTab === 'emi' ? OFFER_ASSETS?.emiInstitutes
                : OFFER_ASSETS?.banks;

    const getCurrentName = () => {
        if (activeTab === 'upi') return upiData.platform_name;
        if (activeTab === 'emi') return emiData.institute_name;
        return cardData.bank_name;
    };

    const handleSelect = (item: any) => {
        if (activeTab === 'credit' || activeTab === 'debit')
            setCardData((p: any) => ({ ...p, bank_name: item.name, bank_logo_url: item.url }));
        else if (activeTab === 'emi')
            setEmiData((p: any) => ({ ...p, institute_name: item.name, institute_logo_url: item.url }));
        else
            setUpiData((p: any) => ({ ...p, platform_name: item.name, platform_logo_url: item.url }));
    };

    const selected = getCurrentName();

    return (
        <div className="grid grid-cols-4 gap-2">
            {(assets || []).map((item: any) => {
                const isActive = selected === item.name;
                const logo = safeLogoSrc(item.url);
                return (
                    <button
                        key={item.name}
                        type="button"
                        onClick={() => handleSelect(item)}
                        className={cn(
                            'flex flex-col items-center gap-2 p-3 rounded-xl border transition-all duration-200',
                            isActive
                                ? 'bg-primary/10 border-primary/25 text-primary'
                                : 'bg-white/[0.02] border-white/[0.06] text-slate-600 hover:border-white/12 hover:text-slate-400'
                        )}
                    >
                        <div className="h-7 flex items-center justify-center">
                            {logo ? (
                                <img
                                    src={logo}
                                    alt={item.name}
                                    className={cn(
                                        'max-h-full max-w-full object-contain filter brightness-0 invert transition-opacity',
                                        isActive ? 'opacity-100' : 'opacity-30'
                                    )}
                                />
                            ) : (
                                <Box className="w-5 h-5 opacity-30" />
                            )}
                        </div>
                        <span className="text-[9px] font-medium uppercase tracking-[0.05em] truncate w-full text-center">
                            {item.name}
                        </span>
                    </button>
                );
            })}
        </div>
    );
}

function OfferRow({ offer, onEdit, onDelete }: {
    offer: any; onEdit: () => void; onDelete: () => void;
}) {
    const logo = safeLogoSrc(offer.display_logo);

    const detail =
        offer.type === 'emi'
            ? `₹${offer.monthly_installment?.toLocaleString()}/mo · ${offer.tenure_months} months`
            : offer.type === 'upi'
                ? `Flat ₹${offer.discount_amount} off`
                : `${offer.discount_percent}% off up to ₹${offer.max_discount_amount?.toLocaleString()}`;

    return (
        <div className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.04] hover:border-white/[0.08] transition-all group">
            <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center shrink-0 p-2">
                {logo ? (
                    <img src={logo} alt="" className="w-full h-full object-contain filter brightness-0 invert opacity-50" />
                ) : (
                    <Box className="w-4 h-4 text-slate-600" />
                )}
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{offer.display_name}</p>
                <p className="text-[11px] text-slate-500 truncate">{detail}</p>
            </div>
            {offer.is_no_cost_emi && (
                <span className="badge badge-primary shrink-0">NCE</span>
            )}
            <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                <button
                    onClick={onEdit}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-white/[0.06] transition-all"
                >
                    <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                    onClick={onDelete}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/8 transition-all"
                >
                    <Trash2 className="w-3.5 h-3.5" />
                </button>
            </div>
        </div>
    );
}
