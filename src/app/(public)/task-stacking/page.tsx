'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Layers, Check, ArrowRight, Clock, ShieldCheck, Sparkles } from 'lucide-react';
import { apiClient, extractList } from '@/lib/apiClient';
import { useBookingStore } from '@/store/useBookingStore';

interface StackService {
  id: string;
  name: string;
  slug: string;
  description?: string;
  starting_price?: number;
  estimated_duration_minutes?: number;
  category?: { id?: string; name?: string; slug?: string };
  pricing_rules?: Array<{ id?: string; base_price?: number }>;
}

export default function TaskStackingPage() {
  const router = useRouter();
  const [services, setServices] = useState<StackService[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiClient('services/?page_size=100')
      .then((res) => {
        if (!active) return;
        const list = extractList<StackService>(res);
        setServices(list);
        if (list.length >= 2) {
          setSelectedIds([list[0].id, list[1].id]);
        } else if (list.length === 1) {
          setSelectedIds([list[0].id]);
        }
      })
      .catch(() => {
        if (active) setServices([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleService = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((item) => item !== id)
          : prev
        : [...prev, id]
    );
  };

  const selectedItems = useMemo(
    () => services.filter((s) => selectedIds.includes(s.id)),
    [services, selectedIds]
  );

  const pricingSummary = useMemo(() => {
    const subtotal = selectedItems.reduce(
      (sum, item) => sum + (item.starting_price || item.pricing_rules?.[0]?.base_price || 299),
      0
    );
    const totalDuration = selectedItems.reduce(
      (sum, item) => sum + (item.estimated_duration_minutes || 45),
      0
    );
    const hasBundleDiscount = selectedItems.length >= 2;
    const discount = hasBundleDiscount ? Math.round(subtotal * 0.1) : 0;
    const taxable = Math.max(0, subtotal - discount);
    const taxes = Math.round(taxable * 0.18);
    const platformFee = selectedItems.length > 0 ? 49 : 0;
    const total = taxable + taxes + platformFee;
    const separatePlatformSavings =
      selectedItems.length > 1 ? (selectedItems.length - 1) * 49 + discount : 0;

    return {
      subtotal,
      totalDuration,
      discount,
      taxes,
      platformFee,
      total,
      separatePlatformSavings,
      hasBundleDiscount,
    };
  }, [selectedItems]);

  const handleBookStacked = () => {
    if (selectedItems.length === 0) return;
    const [primary, ...extras] = selectedItems;
    const store = useBookingStore.getState();
    store.resetBooking();

    const toStoreService = (s: StackService) => ({
      id: s.id,
      name: s.name,
      description: s.description,
      pricing_rules: [
        {
          id: s.pricing_rules?.[0]?.id || 'base',
          base_price: s.starting_price || s.pricing_rules?.[0]?.base_price || 299,
        },
      ],
      category: {
        id: s.category?.id || 'stack',
        name: s.category?.name || 'Home Service',
        slug: s.category?.slug,
      },
    });

    store.setService(toStoreService(primary));
    store.setAdditionalServices(extras.map(toStoreService));
    store.setSchedule(true, new Date().toISOString().split('T')[0]);
    router.push('/customer/booking/schedule');
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] font-body text-slate-900">
      <section className="bg-white border-b border-slate-200 py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-[10px] uppercase tracking-[0.2em] text-[#2563EB] font-bold font-heading">
            Yetzo Signature Multi-Chore Bundle
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-[200] font-heading text-slate-900 tracking-tight mt-2">
            Stack chores in one visit.{' '}
            <span className="font-[400] text-[#2563EB]">Save 10% + extra fees.</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mt-3 leading-relaxed">
            Combine sweeping, utensils, meal prep, bathroom sanitization, or repairs in a single dispatch.
            Select 2 or more services below to unlock the automated 10% Task Stacking discount and pay only one ₹49 visit fee.
          </p>
        </div>
      </section>

      <section className="py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Chore Selection Grid */}
          <div className="lg:col-span-8">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="h-28 bg-white border border-slate-200 rounded-sm animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {services.map((srv) => {
                  const isSelected = selectedIds.includes(srv.id);
                  const price = srv.starting_price || srv.pricing_rules?.[0]?.base_price || 299;
                  return (
                    <button
                      type="button"
                      key={srv.id}
                      onClick={() => toggleService(srv.id)}
                      className={`text-left p-4 rounded-sm border transition flex items-start justify-between gap-3 ${
                        isSelected
                          ? 'bg-blue-50/70 border-[#2563EB] shadow-xs'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {srv.category?.name || 'Service'}
                        </span>
                        <h3 className="text-sm font-semibold font-heading text-slate-900 mt-0.5">
                          {srv.name}
                        </h3>
                        <p className="text-[11px] text-slate-500 line-clamp-2 mt-1">
                          {srv.description}
                        </p>
                        <div className="flex items-center gap-3 mt-2 text-xs">
                          <span className="font-bold text-slate-900">₹{price}</span>
                          <span className="text-slate-500 flex items-center gap-1 text-[11px]">
                            <Clock className="w-3 h-3" />
                            {srv.estimated_duration_minutes || 45}m
                          </span>
                        </div>
                      </div>
                      <div
                        className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 mt-1 ${
                          isSelected
                            ? 'bg-[#2563EB] border-[#2563EB] text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Live Bundle Calculator */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="bg-white border border-slate-200 rounded-md p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <Layers className="w-5 h-5 text-[#2563EB]" />
                  <h2 className="text-base font-bold font-heading text-slate-900">
                    Your Stacked Visit
                  </h2>
                </div>
                <span className="px-2.5 py-1 bg-blue-50 text-[#2563EB] rounded-full text-[11px] font-bold">
                  {selectedItems.length} Selected
                </span>
              </div>

              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {selectedItems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between text-xs py-1 border-b border-slate-50">
                    <span className="font-medium text-slate-700 truncate pr-2">{item.name}</span>
                    <span className="font-semibold text-slate-900 shrink-0">
                      ₹{item.starting_price || item.pricing_rules?.[0]?.base_price || 299}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 text-xs pt-2 border-t border-slate-100">
                <div className="flex justify-between text-slate-600">
                  <span>Estimated Visit Duration</span>
                  <span className="font-semibold text-slate-900">{pricingSummary.totalDuration} mins</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Chores Subtotal</span>
                  <span className="font-semibold text-slate-900">₹{pricingSummary.subtotal}</span>
                </div>
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Task Stacking Discount (10%)</span>
                  <span>-₹{pricingSummary.discount}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>GST (18%)</span>
                  <span>₹{pricingSummary.taxes}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Single Visit Platform Fee</span>
                  <span>₹{pricingSummary.platformFee}</span>
                </div>
                <div className="flex justify-between text-base font-bold font-heading text-slate-900 pt-3 border-t border-slate-200">
                  <span>Total Payable</span>
                  <span>₹{pricingSummary.total}</span>
                </div>
              </div>

              {pricingSummary.separatePlatformSavings > 0 ? (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-sm text-xs text-emerald-800 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    You save <strong>₹{pricingSummary.separatePlatformSavings}</strong> vs booking separately!
                  </span>
                </div>
              ) : (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-sm text-xs text-amber-800">
                  Select at least <strong>2 services</strong> to unlock the 10% Task Stacking discount.
                </div>
              )}

              <button
                type="button"
                disabled={selectedItems.length === 0}
                onClick={handleBookStacked}
                className="w-full py-3.5 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white text-xs font-bold uppercase tracking-wider rounded-sm shadow-sm transition flex items-center justify-center gap-2 font-heading"
              >
                <span>Schedule Stacked Visit</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>Includes 30-day service rework guarantee</span>
              </p>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
