'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Zap, Clock, ShieldCheck, MapPin, Check,
  ArrowRight, Star, Layers, Sparkles, Repeat,
  Lock, Award, Utensils, ChefHat, Bath, Shirt,
  Wrench, Hammer, Wind, Bug, Paintbrush, Truck, Droplets
} from 'lucide-react';
import { apiClient } from '@/lib/apiClient';
import { useLocationStore } from '@/store/useLocationStore';
import { useBookingStore } from '@/store/useBookingStore';
import { ServiceCatalogCard, CategoryCatalogCard } from '@/components/service/ServiceCatalogCard';

const renderChoreIcon = (name: string = '') => {
  const n = name.toLowerCase();
  if (n.includes('cook') || n.includes('food') || n.includes('meal')) return <ChefHat className="w-4 h-4 text-[#2563EB]" />;
  if (n.includes('dish') || n.includes('utensil')) return <Utensils className="w-4 h-4 text-[#2563EB]" />;
  if (n.includes('bath') || n.includes('toilet') || n.includes('washroom')) return <Bath className="w-4 h-4 text-[#2563EB]" />;
  if (n.includes('ac') || n.includes('cool')) return <Wind className="w-4 h-4 text-[#2563EB]" />;
  if (n.includes('laundry') || n.includes('cloth')) return <Shirt className="w-4 h-4 text-[#2563EB]" />;
  if (n.includes('plumb') || n.includes('pipe') || n.includes('tap')) return <Droplets className="w-4 h-4 text-[#2563EB]" />;
  return <Sparkles className="w-4 h-4 text-[#2563EB]" />;
};

export default function Homepage() {
  const router = useRouter();
  const { selectedCity, setSelectedCity, cities, fetchCities } = useLocationStore();
  const currentCityObj = cities.find((c) => c.name.toLowerCase() === (selectedCity || '').toLowerCase());
  const isCityOperational = currentCityObj ? (currentCityObj.is_active !== false) : true;

  const [selectedChores, setSelectedChores] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'instant' | 'later' | 'recurring'>('instant');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [showAllCategories, setShowAllCategories] = useState<boolean>(false);
  const [liveServices, setLiveServices] = useState<any[]>([]);
  const [liveCategories, setLiveCategories] = useState<any[]>([]);
  const [liveReviews, setLiveReviews] = useState<any[]>([]);
  const [loadingServices, setLoadingServices] = useState<boolean>(true);

  useEffect(() => {
    fetchCities();
    Promise.all([
      apiClient('services/').catch(() => ({ results: [] })),
      apiClient('services/categories/').catch(() => ({ results: [] })),
      apiClient('reviews/').catch(() => ({ results: [] })),
    ])
      .then(([srvRes, catRes, revRes]: [any, any, any]) => {
        const rawServices = srvRes?.results || srvRes?.data || (Array.isArray(srvRes) ? srvRes : []);
        const rawCats = catRes?.results || catRes?.data || (Array.isArray(catRes) ? catRes : []);
        const rawReviews = revRes?.results || revRes?.data || (Array.isArray(revRes) ? revRes : []);
        const seenCatKeys = new Set<string>();
        const cList = rawCats.filter((c: any) => {
          const key = String(c.name || c.slug || '').toLowerCase().trim().replace(/s$/, '');
          if (!key || seenCatKeys.has(key)) return false;
          seenCatKeys.add(key);
          return true;
        });
        const seenSrvKeys = new Set<string>();
        const sList = rawServices.filter((s: any) => {
          const key = String(s.slug || s.name || '').toLowerCase().trim();
          if (!key || seenSrvKeys.has(key)) return false;
          seenSrvKeys.add(key);
          return true;
        });
        setLiveServices(sList);
        setLiveCategories(cList);
        setLiveReviews(rawReviews);
        if (sList.length > 0) {
          setSelectedChores(sList.slice(0, 2).map((s: any) => s.id));
        }
      })
      .finally(() => {
        setLoadingServices(false);
      });
  }, [fetchCities]);

  const toggleStackChore = (id: string) => {
    if (selectedChores.includes(id)) {
      if (selectedChores.length === 1) return;
      setSelectedChores(selectedChores.filter((c) => c !== id));
    } else {
      setSelectedChores([...selectedChores, id]);
    }
  };

  const stackableServices = liveServices.slice(0, 6);
  const stackedItems = stackableServices.filter((s: any) => selectedChores.includes(s.id));
  const demoDuration = stackedItems.reduce((acc: number, c: any) => acc + (c.estimated_duration_minutes || 30), 0);
  const demoSubtotal = stackedItems.reduce((acc: number, c: any) => acc + Number(c.starting_price || c.pricing_rules?.[0]?.base_price || 0), 0);
  const demoDiscount = stackedItems.length >= 2 ? Math.round(demoSubtotal * 0.1) : 0;
  const demoTotal = demoSubtotal > 0 ? demoSubtotal - demoDiscount + 49 : 0;
  const avgRating = liveReviews.length > 0
    ? (liveReviews.reduce((s: number, r: any) => s + Number(r.rating || 5), 0) / liveReviews.length).toFixed(1)
    : null;

  return (
    <div className="min-h-screen bg-[#FAFAFA] font-body text-slate-900">

      {/* 01. Hero Section */}
      <section id="instant-dispatch" className="scroll-mt-20 bg-white border-b border-slate-200 relative overflow-hidden pt-10 pb-16 sm:pb-24">
        {/* Subtle geometric gradient */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-50/50 rounded-full blur-3xl -mr-40 -mt-40 pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

            {/* Left Column: Value Proposition & Booking CTA */}
            <div className="lg:col-span-7 space-y-6">

              {/* Live Status Pill */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-sm bg-blue-50 border border-blue-200/80 text-blue-900 text-xs">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#2563EB]"></span>
                </span>
                <span className="font-heading font-medium tracking-wide">
                  Instant House Help Within Minutes{selectedCity ? ` · Live in ${selectedCity}` : ' · Verified Local Pros'}
                </span>
              </div>

              {/* Thin Montserrat Headline */}
              <div className="space-y-3">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-[200] font-heading text-slate-900 tracking-tight leading-[1.08]">
                  Trusted house help, <br />
                  <span className="font-[400] text-blue-700">at your door in minutes.</span>
                </h1>
                <p className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed font-body">
                  Instant domestic maids, cooks, deep cleaning &amp; utensils on demand. 100% police verified, SOP trained, and backed by 30-day rework support.
                </p>
              </div>

              {/* Instant vs Scheduled Mode Tabs */}
              <div className="pt-2">
                <div className="p-1 bg-slate-100 rounded-sm inline-flex border border-slate-200 text-xs font-heading">
                  <button
                    onClick={() => setActiveTab('instant')}
                    className={`px-4 py-2 rounded-sm transition flex items-center gap-1.5 ${activeTab === 'instant' ? 'bg-white text-slate-900 font-medium shadow-sm' : 'text-slate-600 hover:text-slate-900'
                      }`}
                  >
                    <Zap className="w-3.5 h-3.5 text-[#2563EB] fill-[#2563EB]" />
                    <span>Instant (Within Minutes)</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('later')}
                    className={`px-4 py-2 rounded-sm transition flex items-center gap-1.5 ${activeTab === 'later' ? 'bg-white text-slate-900 font-medium shadow-sm' : 'text-slate-600 hover:text-slate-900'
                      }`}
                  >
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    <span>Schedule Ahead</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('recurring')}
                    className={`px-4 py-2 rounded-sm transition flex items-center gap-1.5 ${activeTab === 'recurring' ? 'bg-white text-slate-900 font-medium shadow-sm' : 'text-slate-600 hover:text-slate-900'
                      }`}
                  >
                    <Repeat className="w-3.5 h-3.5 text-amber-500" />
                    <span>Daily Maid Pass</span>
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <Link
                  href="/customer/booking"
                  className="px-7 py-3.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-xs uppercase tracking-wider rounded-sm shadow-sm transition flex items-center justify-center gap-2 font-heading"
                >
                  <span>Book Instant Help</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

                <Link
                  href="/customer/booking/schedule"
                  className="px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-medium text-xs uppercase tracking-wider rounded-sm transition flex items-center justify-center gap-2 font-heading"
                >
                  <span>Explore Daily Routine Pass</span>
                </Link>
              </div>

              {/* Social Proof Strip */}
              <div className="pt-4 flex flex-wrap items-center gap-6 text-xs text-slate-500 border-t border-slate-100">
                {avgRating ? (
                  <div className="flex items-center gap-1.5">
                    <div className="flex text-amber-400">
                      {'★'.repeat(5)}
                    </div>
                    <strong className="text-slate-900 font-semibold font-heading">{avgRating} / 5</strong>
                    <span>({liveReviews.length} verified reviews)</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#2563EB]" />
                    <strong className="text-slate-900 font-semibold font-heading">{liveServices.length} Live Services</strong>
                    <span>across {liveCategories.length} categories</span>
                  </div>
                )}
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#2563EB]" />
                  <span>100% Background & Police Verified</span>
                </div>
              </div>

            </div>

            {/* Right Column: Live Radar Simulation & Dispatch Card */}
            <div className="lg:col-span-5">
              <div className="bg-white border border-slate-200 rounded-md p-6 shadow-[0_2px_12px_rgba(0,0,0,0.04)] space-y-5">

                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2 w-2 shrink-0">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-[#2563EB]"></span>
                    </span>
                    <span className="text-xs font-semibold font-heading uppercase tracking-wider text-slate-900">
                      Live Hyper-Local Dispatch
                    </span>
                  </div>
                  <span className="text-[11px] text-blue-700 bg-blue-50 px-2 py-0.5 rounded-sm font-semibold">
                    Arrival Within Minutes
                  </span>
                </div>

                {/* Live Specialist Photo Visual */}
                <div className="relative h-52 sm:h-56 bg-slate-100 rounded-sm overflow-hidden border border-slate-200">
                  <Image
                    src="/images/cleaning.jpg"
                    alt="Verified Yetzo House Help Specialist"
                    fill
                    className="object-cover object-top"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent pointer-events-none"></div>

                  <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-xs text-slate-900 text-[10px] font-semibold px-2.5 py-1 rounded-sm shadow-xs font-heading">
                    Instant Cluster Match
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-[11px] text-white font-medium">
                    <span className="bg-slate-950/65 backdrop-blur-xs px-2.5 py-1 rounded-sm">
                      3km hyper-local dispatch zone
                    </span>
                    <span className="bg-[#2563EB] px-2 py-1 rounded-sm text-[10px] font-semibold uppercase tracking-wider font-heading shrink-0">
                      Live Fleet
                    </span>
                  </div>
                </div>

                {/* Live Pro Profile Snapshot */}
                <div className="p-3 bg-slate-50 rounded-sm border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-sm bg-blue-800 text-white font-heading font-medium flex items-center justify-center text-sm">
                      YS
                    </div>
                    <div>
                      <div className="text-xs font-semibold font-heading text-slate-900">Verified Doorstep Specialist</div>
                      <div className="text-[11px] text-slate-500">Police Verified · SOP Trained</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-sm">
                      Verified
                    </span>
                  </div>
                </div>

                <Link
                  href="/customer/booking"
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs uppercase tracking-wider rounded-sm transition flex items-center justify-center gap-1.5 font-heading"
                >
                  <span>Dispatch Helper to My Location</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 02. Browse by Category (Visual Image Cards right after Hero) */}
      <section id="categories" className="py-14 sm:py-16 border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#2563EB] font-bold font-heading">
                {liveCategories.length > 0 ? `${liveCategories.length} Service Categories` : 'Service Categories'}
              </span>
              <h2 className="text-3xl sm:text-4xl font-[200] font-heading text-slate-900 tracking-tight mt-1">
                Browse by Category
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 font-body mt-1">
                Pick any home service category to view all sub-services, transparent rates, and instant booking slots.
              </p>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] transition font-heading uppercase tracking-wider shrink-0"
            >
              <span>All Categories</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loadingServices ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5 sm:gap-4">
              {Array.from({ length: 12 }).map((_, idx) => (
                <div key={idx} className="bg-slate-50 border border-slate-200 rounded-sm overflow-hidden animate-pulse">
                  <div className="aspect-[4/3] bg-slate-200/70" />
                  <div className="p-3 space-y-2">
                    <div className="h-3.5 bg-slate-200 rounded-sm w-4/5" />
                    <div className="h-2.5 bg-slate-100 rounded-sm w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : liveCategories.length > 0 ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5 sm:gap-4">
                {(showAllCategories ? liveCategories : liveCategories.slice(0, 12)).map((cat: any) => (
                  <CategoryCatalogCard key={cat.id} category={cat} />
                ))}
              </div>

              {liveCategories.length > 12 && (
                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAllCategories((prev) => !prev)}
                    className="inline-flex items-center gap-2 px-6 py-2.5 bg-slate-50 hover:bg-white border border-slate-200 hover:border-[#2563EB] text-slate-800 hover:text-[#2563EB] text-xs uppercase tracking-wider font-semibold font-heading rounded-sm transition"
                  >
                    <span>
                      {showAllCategories
                        ? 'Show Top 12 Categories'
                        : `View All ${liveCategories.length} Categories`}
                    </span>
                    <ArrowRight className={`w-3.5 h-3.5 transition-transform ${showAllCategories ? '-rotate-90' : ''}`} />
                  </button>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </section>

      {/* 03. Explore Categories & Live Services */}
      <section id="services" className="py-16 sm:py-20 border-b border-slate-200 bg-slate-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#2563EB] font-bold font-heading">
                Service Catalog
              </span>
              <h2 className="text-3xl sm:text-4xl font-[200] font-heading text-slate-900 tracking-tight mt-1">
                Explore Categories & Popular Services
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 font-body mt-1">
                Transparent flat rates, police-verified specialists, and instant doorstep dispatch within minutes.
              </p>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] transition font-heading uppercase tracking-wider"
            >
              <span>View All Services</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Dynamic Interactive Category Filter Pills from Database */}
          <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none mb-8">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-4 py-2 rounded-full text-xs font-medium transition flex items-center gap-2 shrink-0 ${
                activeCategory === 'all'
                  ? 'bg-[#2563EB] text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <Sparkles className={`w-3.5 h-3.5 ${activeCategory === 'all' ? 'text-white' : 'text-[#2563EB]'}`} />
              <span>All Services</span>
            </button>
            {liveCategories.map((cat: any) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-2 rounded-full text-xs font-medium transition flex items-center gap-2 shrink-0 ${
                    isActive
                      ? 'bg-[#2563EB] text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>

          {!isCityOperational ? (
            /* Coming Soon Animation & Notification State for Non-Operational Cities */
            <div className="bg-white border border-slate-200 rounded-sm p-8 sm:p-14 text-center max-w-2xl mx-auto shadow-sm">
              <div className="w-20 h-20 mx-auto mb-5 relative flex items-center justify-center">
                <span className="w-20 h-20 rounded-full bg-blue-100/60 animate-ping absolute"></span>
                <div className="w-16 h-16 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center text-[#2563EB] shadow-xs relative">
                  <MapPin className="w-8 h-8 animate-bounce text-[#2563EB]" />
                </div>
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold mb-3">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                <span>Fleet Expansion Underway</span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-[300] font-heading text-slate-900 tracking-tight">
                Yetzo is Coming to <span className="font-semibold text-[#2563EB]">{selectedCity}</span> in a few days!
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto mt-2 leading-relaxed">
                We are currently onboarding police-verified helpers, setting up micro-hubs, and calibrating our instant dispatch network in {selectedCity}.
              </p>

              <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedCity('Bangalore')}
                  className="px-5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-sm transition font-heading"
                >
                  Switch to Active City (Bangalore)
                </button>
                <Link
                  href="/partner"
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-sm transition font-heading"
                >
                  Join as Partner in {selectedCity}
                </Link>
              </div>
            </div>
          ) : (
            /* Service Cards Grid loaded live from PostgreSQL */
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {liveServices
                  .filter((s: any) => activeCategory === 'all' || s.category?.id === activeCategory || s.category?.slug === activeCategory || s.category === activeCategory)
                  .slice(0, activeCategory === 'all' ? 12 : 50)
                  .map((service: any) => (
                    <ServiceCatalogCard key={service.id} service={service} />
                  ))}
              </div>
              {activeCategory === 'all' && liveServices.length > 12 && (
                <div className="text-center">
                  <Link
                    href="/services"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 hover:border-blue-400 text-slate-800 text-xs uppercase tracking-wider font-semibold font-heading rounded-sm shadow-xs transition"
                  >
                    <span>Explore All {liveServices.length} Services &amp; 99 Subcategories</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#2563EB]" />
                  </Link>
                </div>
              )}
            </div>
          )}

        </div>
      </section>

      {/* 03. Task Stacking Showcase (Yetzo Core Feature) */}
      <section id="task-stacking" className="scroll-mt-20 py-16 sm:py-20 border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">

          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#2563EB] font-bold font-heading">
              Yetzo Signature Feature
            </span>
            <h2 className="text-3xl sm:text-4xl font-[200] font-heading text-slate-900 tracking-tight">
              Why pay separate fees? <br />
              <span className="font-[400] text-slate-900">Stack chores in one single visit.</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-body">
              Combine sweeping, dishwashing, cooking, and bathroom cleaning. One certified professional handles everything without double base charges.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

            {/* Chores Grid (Left 8 cols) loaded live from PostgreSQL */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {stackableServices.map((service: any) => {
                const isSelected = selectedChores.includes(service.id);
                const price = service.starting_price || service.pricing_rules?.[0]?.base_price || 199;
                return (
                  <div
                    key={service.id}
                    onClick={() => toggleStackChore(service.id)}
                    className={`p-4 rounded-sm border cursor-pointer transition flex items-start justify-between ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/40 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 mt-0.5 ${
                          isSelected ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-sm bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                            {renderChoreIcon(service.name)}
                          </div>
                          <h3 className="text-xs font-semibold font-heading text-slate-900">
                            {service.name}
                          </h3>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1 leading-snug line-clamp-2">
                          {service.description}
                        </p>
                        <div className="flex items-center gap-2 mt-2 text-[10px] text-slate-400">
                          <span>~{service.estimated_duration_minutes || 30} mins</span>
                          <span>•</span>
                          <span className="text-blue-700 font-medium">15m Arrival SLA</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0 pl-2">
                      <span className="text-xs font-semibold font-heading text-slate-900">
                        ₹{price}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Dynamic Interactive Counter (Right 4 cols) */}
            <div className="lg:col-span-4">
              <div className="bg-[#0B0F19] text-white rounded-md p-6 shadow-xl space-y-5 border border-slate-800 sticky top-24">

                <div className="border-b border-white/10 pb-4">
                  <span className="text-[10px] uppercase tracking-wider text-sky-400 font-heading font-bold">
                    Live Stacking Calculator
                  </span>
                  <div className="text-xl font-[300] font-heading mt-1 text-white">
                    {stackedItems.length} Chores Combined
                  </div>
                  <div className="text-xs text-slate-300 mt-0.5">
                    Estimated duration: <strong className="text-white">{demoDuration} minutes</strong>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  {stackedItems.map((c) => {
                    const itemPrice = c.starting_price || c.base_price || c.pricing_rules?.[0]?.base_price || 199;
                    return (
                    <div key={c.id} className="flex justify-between items-center text-slate-200">
                      <span className="truncate max-w-[180px] text-slate-200">{c.name}</span>
                      <span className="font-heading text-white">₹{itemPrice}</span>
                    </div>
                    );
                  })}
                </div>

                <div className="border-t border-white/10 pt-4 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span className="text-slate-300">Task Subtotal</span>
                    <span className="font-heading text-white">₹{demoSubtotal}</span>
                  </div>

                  {demoDiscount > 0 && (
                    <div className="flex justify-between text-sky-400 font-semibold bg-blue-950/60 p-2 rounded-sm border border-blue-800/40">
                      <span>Stacking Discount (10%)</span>
                      <span className="font-heading text-sky-300">-₹{demoDiscount}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-slate-300">
                    <span className="text-slate-300">Platform Convenience Fee</span>
                    <span className="font-heading text-white">₹49</span>
                  </div>

                  <div className="border-t border-white/10 pt-3 flex justify-between items-baseline text-base font-bold text-white">
                    <span className="font-heading text-white">Total Payable</span>
                    <span className="text-xl text-sky-400 font-heading">₹{demoTotal}</span>
                  </div>
                </div>

                <Link
                  href={`/customer/booking?stack=${selectedChores.join(',')}`}
                  className="w-full py-3 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium text-xs uppercase tracking-wider rounded-sm shadow-sm transition flex items-center justify-center gap-2 font-heading"
                >
                  <span>Book This Task Bundle</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 04. Yetzo-Verified Safety & Technology Section */}
      <section className="py-16 sm:py-20 border-b border-slate-200 bg-[#FAFAFA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">

          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#2563EB] font-bold font-heading">
              Safety & Compliance
            </span>
            <h2 className="text-3xl sm:text-4xl font-[200] font-heading text-slate-900 tracking-tight">
              Safety standards that lead the industry.
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-body">
              Every professional undergoes a 4-tier verification protocol before entering any customer home.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            <div className="bg-white border border-slate-200 rounded-sm p-6 space-y-3 shadow-sm">
              <div className="w-9 h-9 rounded-sm bg-blue-100 text-blue-800 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-medium font-heading text-slate-900">
                100% Police & Govt ID Verified
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Biometric Aadhaar check, permanent address verification, and court criminal history clearance conducted by third-party background certifiers.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-sm p-6 space-y-3 shadow-sm">
              <div className="w-9 h-9 rounded-sm bg-slate-900 text-white flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-base font-medium font-heading text-slate-900">
                Encrypted Bodycam Session
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Optional bodycam recording session. Video is encrypted on device, automatically face-blurred, and purged after 48 hours unless a dispute is flagged.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-sm p-6 space-y-3 shadow-sm">
              <div className="w-9 h-9 rounded-sm bg-amber-100 text-amber-800 flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <h3 className="text-base font-medium font-heading text-slate-900">
                30-Day Service Guarantee
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Complimentary rework warranty on eligible visits. Any agreed checklist issue reported within 30 days is resolved promptly by our operations team.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 04. 11 Cities Coverage Strip */}
      <section className="py-12 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-blue-600 font-bold font-heading">
                Operational Reach
              </span>
              <h3 className="text-xl font-[300] font-heading text-slate-900">
                Serving 11 Metropolitan Cities
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Express instant dispatch available across all major micro-clusters.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 text-xs font-medium">
              {[
                'Bengaluru', 'Mumbai', 'Delhi NCR', 'Gurgaon', 'Noida',
                'Pune', 'Hyderabad', 'Faridabad', 'Ghaziabad', 'Navi Mumbai', 'Thane'
              ].map((city) => (
                <span
                  key={city}
                  className="px-2.5 py-1 rounded-sm bg-slate-50 border border-slate-200 text-slate-700 hover:border-blue-500 transition"
                >
                  {city}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 05. App Download Banner */}
      <section className="py-20 bg-[#0B0F19] text-white relative overflow-hidden">
        <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Info Column */}
            <div className="lg:col-span-7 space-y-5">
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#38BDF8] font-bold font-heading">
                Yetzo Mobile Experience
              </span>
              <h2 className="text-3xl sm:text-4xl font-[200] font-heading leading-tight text-white">
                House help within minutes, <br />
                <span className="text-sky-400 font-[300]">right in the palm of your hand.</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-body max-w-xl">
                Experience the fastest domestic help dispatch in India. Download the Yetzo Customer App for instant booking, live GPS technician radar, and zero-cancellation daily routine passes.
              </p>

              {/* App Features List */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-blue-900/60 flex items-center justify-center text-sky-400">
                    <Check className="w-3 h-3 text-sky-400 stroke-[3]" />
                  </div>
                  <span>Real-time GPS Live Telemetry</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-blue-900/60 flex items-center justify-center text-sky-400">
                    <Check className="w-3 h-3 text-sky-400 stroke-[3]" />
                  </div>
                  <span>15% Multi-Chore Task Stacking</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-blue-900/60 flex items-center justify-center text-sky-400">
                    <Check className="w-3 h-3 text-sky-400 stroke-[3]" />
                  </div>
                  <span>Instant UPI & Card Escrow Holding</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-blue-900/60 flex items-center justify-center text-sky-400">
                    <Check className="w-3 h-3 text-sky-400 stroke-[3]" />
                  </div>
                  <span>100% Police & SOP Verified Fleet</span>
                </div>
              </div>

              {/* Store Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-4">
                <a
                  href="https://play.google.com"
                  target="_blank"
                  rel="noreferrer"
                  className="px-6 py-3 bg-white hover:bg-slate-100 text-slate-900 text-xs font-semibold rounded-sm transition font-heading flex items-center gap-3 shadow-sm group"
                >
                  <svg className="w-5 h-5 text-slate-900 fill-current shrink-0" viewBox="0 0 24 24">
                    <path d="M3.609 1.814L13.792 12 3.61 22.186a1.996 1.996 0 0 1-.61-1.436V3.25c0-.547.222-1.045.609-1.436zm11.233 11.233l2.392 2.392-11.45 6.44 9.058-8.832zm2.392-4.094l-2.392 2.392-9.058-8.832 11.45 6.44zm1.196 1.848a1.996 1.996 0 0 1 0 2.296l-1.942 1.092-2.392-2.24 2.392-2.24 1.942 1.092z"/>
                  </svg>
                  <div className="text-left">
                    <p className="text-[9px] text-slate-500 uppercase tracking-wider font-body leading-none">Get it on</p>
                    <p className="font-bold text-xs leading-tight">Google Play</p>
                  </div>
                </a>
                <a
                  href="https://apple.com"
                  target="_blank"
                  rel="noreferrer"
                  className="px-6 py-3 bg-white hover:bg-slate-100 text-slate-900 text-xs font-semibold rounded-sm transition font-heading flex items-center gap-3 shadow-sm group"
                >
                  <svg className="w-5 h-5 text-slate-900 fill-current shrink-0" viewBox="0 0 24 24">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.38c.62-.75 1.04-1.8 0.92-2.85-.9.04-1.99.6-2.61 1.34-.55.63-1.03 1.67-.9 2.71 1 .08 2.02-.45 2.59-1.2"/>
                  </svg>
                  <div className="text-left">
                    <p className="text-[9px] text-slate-500 uppercase tracking-wider font-body leading-none">Download on the</p>
                    <p className="font-bold text-xs leading-tight">App Store</p>
                  </div>
                </a>
              </div>
            </div>

            {/* Right: App Preview Mockup */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="relative group">
                <Image
                  src="/yetzo_app_mockup.png"
                  alt="Yetzo Mobile App"
                  width={320}
                  height={560}
                  className="w-full max-w-[280px] sm:max-w-[320px] h-auto object-contain drop-shadow-[0_20px_50px_rgba(37,99,235,0.3)] transition-transform duration-300 group-hover:scale-105"
                  priority
                />
              </div>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
}
