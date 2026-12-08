'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Zap,
  MapPin,
  ArrowRight,
  Radio,
  CheckCircle2,
} from 'lucide-react';
import { apiClient, extractList } from '@/lib/apiClient';
import { useLocationStore } from '@/store/useLocationStore';
import {
  ServiceCatalogCard,
  CatalogServiceItem,
  deduplicateServices,
} from '@/components/service/ServiceCatalogCard';

export default function InstantDispatchPage() {
  const { selectedCity, cities, fetchCities, openLocationModal } = useLocationStore();
  const [services, setServices] = useState<CatalogServiceItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchCities();
    apiClient('services/?page_size=250')
      .then((res) => {
        if (!active) return;
        const list = deduplicateServices(extractList<CatalogServiceItem>(res));
        setServices(list.filter((s) => s.supports_instant !== false));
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
  }, [fetchCities]);

  return (
    <div className="min-h-screen bg-[#FAFAFA] font-body text-slate-900">
      {/* Hero */}
      <section className="bg-white border-b border-slate-200 py-12 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-sm bg-blue-50 border border-blue-200 text-blue-900 text-xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#2563EB]"></span>
              </span>
              <span className="font-heading font-semibold uppercase tracking-wider">
                Instant Dispatch Within Minutes
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-[200] font-heading tracking-tight text-slate-900 leading-[1.1]">
              Verified professionals at your door{' '}
              <span className="font-[400] text-[#2563EB]">within minutes.</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
              Our micro-cluster dispatch engine locates the nearest police-verified specialist in your zone,
              locks their slot atomically, and streams live GPS telemetry from acceptance to doorstep OTP.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <Link
                href="/customer/booking"
                className="px-6 py-3.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold uppercase tracking-wider rounded-sm shadow-sm transition flex items-center justify-center gap-2 font-heading"
              >
                <Zap className="w-4 h-4 fill-white" />
                <span>Book Instant Help Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => openLocationModal()}
                className="px-5 py-3.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs font-semibold uppercase tracking-wider rounded-sm transition flex items-center justify-center gap-2 font-heading"
              >
                <MapPin className="w-4 h-4 text-[#2563EB]" />
                <span>{selectedCity ? `City: ${selectedCity}` : 'Select Your City'}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-[#0B0F19] text-white rounded-md p-6 sm:p-7 border border-slate-800 shadow-lg space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <Radio className="w-4 h-4 text-[#38BDF8] animate-pulse" />
                  <span className="text-xs font-heading font-semibold uppercase tracking-wider">
                    Live Dispatch Pipeline
                  </span>
                </div>
                <span className="text-[11px] text-emerald-400 font-mono">INSTANT DISPATCH SLA</span>
              </div>

              <div className="space-y-4">
                {[
                  { step: '01', title: 'Spatial Zone Match', desc: 'Matches GPS coordinates against verified online pros in your cluster.' },
                  { step: '02', title: 'Atomic Slot Lock', desc: 'Prevents double-booking with PostgreSQL transaction & row locks.' },
                  { step: '03', title: '4-Digit Doorstep OTP', desc: 'Service starts and ends only after verified customer PIN entry.' },
                  { step: '04', title: '30-Day Service Guarantee', desc: 'Every completed visit is backed by dedicated rework support.' },
                ].map((item) => (
                  <div key={item.step} className="flex items-start gap-3">
                    <span className="text-[11px] font-mono font-bold px-2 py-1 rounded bg-blue-600/20 text-[#38BDF8] border border-blue-500/30 shrink-0">
                      {item.step}
                    </span>
                    <div>
                      <p className="text-xs font-bold font-heading text-white">{item.title}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Active Cities Strip */}
      {cities.length > 0 && (
        <section className="bg-slate-50 border-b border-slate-200 py-5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 font-heading mr-2">
              Active Fleet Hubs:
            </span>
            {cities.map((c) => (
              <span
                key={c.id}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-slate-200 rounded-full text-xs text-slate-700"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>{c.name}</span>
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Instant Eligible Services */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#2563EB] font-bold font-heading">
                Rapid Arrival Catalog
              </span>
              <h2 className="text-2xl sm:text-3xl font-[200] font-heading text-slate-900 mt-1">
                Ready for Dispatch Within Minutes
              </h2>
            </div>
            <Link
              href="/task-stacking"
              className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] flex items-center gap-1 font-heading uppercase tracking-wider"
            >
              <span>Bundle 2+ Chores & Save 10%</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-72 bg-white border border-slate-200 rounded-sm animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {services.slice(0, 16).map((service) => (
                <ServiceCatalogCard key={service.id} service={service} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
