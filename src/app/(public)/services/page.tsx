'use client';
import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, Sparkles } from 'lucide-react';
import { apiClient, extractList } from '@/lib/apiClient';
import {
  ServiceCatalogCard,
  CatalogCategoryItem,
  CatalogServiceItem,
  deduplicateCategories,
  deduplicateServices,
} from '@/components/service/ServiceCatalogCard';

function ServicesPageContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';

  const [categories, setCategories] = useState<CatalogCategoryItem[]>([]);
  const [subcategories, setSubcategories] = useState<any[]>([]);
  const [services, setServices] = useState<CatalogServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>(initialCategory);
  const [activeSubcategory, setActiveSubcategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      apiClient('categories/').catch(() => ({ results: [] })),
      apiClient('subcategories/?page_size=300').catch(() => ({ results: [] })),
      apiClient('services/?page_size=250').catch(() => ({ results: [] })),
    ])
      .then(([catData, subData, srvData]) => {
        if (!active) return;
        const cats = deduplicateCategories(extractList<CatalogCategoryItem>(catData));
        const subs = extractList<any>(subData);
        const srvs = deduplicateServices(extractList<CatalogServiceItem>(srvData));
        setCategories(cats);
        setSubcategories(subs);
        setServices(srvs);

        if (initialCategory !== 'all') {
          const matched = cats.find(
            (c) =>
              c.id === initialCategory ||
              c.slug === initialCategory ||
              c.name.toLowerCase() === initialCategory.toLowerCase()
          );
          if (matched) setActiveCategory(matched.id);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialCategory]);

  const visibleSubcategories = subcategories.filter(
    (sc) => activeCategory === 'all' || String(sc.category) === String(activeCategory)
  );

  const filtered = services.filter((s) => {
    const matchesCat =
      activeCategory === 'all' ||
      s.category?.id === activeCategory ||
      s.category?.slug === activeCategory;
    const matchesSub =
      activeSubcategory === 'all' ||
      s.subcategory?.id === activeSubcategory ||
      s.subcategory?.slug === activeSubcategory;
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (s.name || '').toLowerCase().includes(q) ||
      (s.description || '').toLowerCase().includes(q) ||
      (s.category?.name || '').toLowerCase().includes(q) ||
      (s.subcategory?.name || '').toLowerCase().includes(q);
    return matchesCat && matchesSub && matchesSearch;
  });

  return (
    <div className="bg-[#FAFAFA] font-body min-h-screen">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#2563EB] font-bold font-heading">
              Service Catalog
            </span>
            <h1 className="text-3xl sm:text-4xl font-[200] font-heading text-slate-900 tracking-tight mt-1">
              Explore Categories &amp; All Services
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Transparent flat rates, police-verified specialists, and instant doorstep dispatch within minutes.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter services (e.g. AC, cleaning, RO)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-sm border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        {!loading && categories.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            <button
              type="button"
              onClick={() => {
                setActiveCategory('all');
                setActiveSubcategory('all');
              }}
              className={`px-4 py-2 rounded-full text-xs font-medium transition flex items-center gap-2 shrink-0 ${
                activeCategory === 'all'
                  ? 'bg-[#2563EB] text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <Sparkles className={`w-3.5 h-3.5 ${activeCategory === 'all' ? 'text-white' : 'text-[#2563EB]'}`} />
              <span>All Categories ({categories.length})</span>
            </button>
            {categories.map((cat) => (
              <button
                type="button"
                key={cat.id}
                onClick={() => {
                  setActiveCategory(cat.id);
                  setActiveSubcategory('all');
                }}
                className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition shrink-0 ${
                  activeCategory === cat.id
                    ? 'bg-[#2563EB] text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Subcategory Filter Chips & Responsive Preview */}
        {!loading && activeCategory !== 'all' && visibleSubcategories.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {visibleSubcategories.map((sc) => {
              const selected = activeSubcategory === sc.id;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setActiveSubcategory(selected ? 'all' : sc.id)}
                  className={`text-left bg-white rounded-sm border overflow-hidden transition group ${
                    selected ? 'border-[#2563EB] ring-2 ring-[#2563EB]/20' : 'border-slate-200 hover:border-blue-300'
                  }`}
                >
                  {sc.image_url && (
                    <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                      <img
                        src={sc.image_url}
                        srcSet={
                          sc.image_srcset?.mobile && sc.image_srcset?.tablet && sc.image_srcset?.desktop
                            ? `${sc.image_srcset.mobile} 400w, ${sc.image_srcset.tablet} 800w, ${sc.image_srcset.desktop} 1200w`
                            : undefined
                        }
                        sizes="(max-width: 640px) 50vw, 20vw"
                        alt={sc.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}
                  <div className="p-2.5">
                    <div className="text-[11px] font-semibold font-heading text-slate-900 line-clamp-2">{sc.name}</div>
                    {typeof sc.services_count === 'number' && (
                      <div className="text-[10px] text-slate-500 mt-0.5">{sc.services_count} service{sc.services_count === 1 ? '' : 's'}</div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white h-72 rounded-sm animate-pulse border border-slate-200" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 bg-white border border-slate-200 rounded-sm">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4 text-slate-400">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold font-heading text-slate-900">No services found</h3>
            <p className="text-xs text-slate-500 mt-1">Try clearing your filter or selecting All Services.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filtered.map((srv) => (
              <ServiceCatalogCard key={srv.id} service={srv} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default function ServicesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center text-xs text-slate-500">Loading services...</div>}>
      <ServicesPageContent />
    </Suspense>
  );
}
