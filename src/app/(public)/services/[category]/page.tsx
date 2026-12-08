'use client';
import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Search, Layers, Sparkles, ChevronRight } from 'lucide-react';
import { apiClient, extractList } from '@/lib/apiClient';
import { resolveMediaUrl, getLocalFallbackImage } from '@/lib/media';
import {
  ServiceCatalogCard,
  CatalogCategoryItem,
  CatalogSubcategoryItem,
  CatalogServiceItem,
  deduplicateServices,
} from '@/components/service/ServiceCatalogCard';

function ServicesInCategoryContent() {
  const params = useParams();
  const categorySlug = params?.category as string;

  const [category, setCategory] = useState<CatalogCategoryItem | null>(null);
  const [subcategories, setSubcategories] = useState<CatalogSubcategoryItem[]>([]);
  const [selectedSub, setSelectedSub] = useState<string>('all');
  const [services, setServices] = useState<CatalogServiceItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!categorySlug) return;
    let active = true;
    Promise.all([
      apiClient<CatalogCategoryItem>(`categories/${categorySlug}/`).catch(() => null),
      apiClient(`categories/${categorySlug}/subcategories/`).catch(() => ({ results: [] })),
      apiClient(`services/?category=${encodeURIComponent(categorySlug)}&page_size=250`).catch(() => ({ results: [] })),
    ])
      .then(([catData, subData, srvData]) => {
        if (!active) return;
        setCategory(catData);
        setSubcategories(extractList<CatalogSubcategoryItem>(subData));
        setServices(deduplicateServices(extractList<CatalogServiceItem>(srvData)));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [categorySlug]);

  const displayedServices = selectedSub === 'all'
    ? services
    : services.filter((s) => s.subcategory?.id === selectedSub || s.subcategory?.slug === selectedSub);

  const categoryFallbackImg = getLocalFallbackImage(category?.slug || categorySlug);
  const categoryBannerImg = resolveMediaUrl(category?.image_url, categoryFallbackImg);

  return (
    <div className="min-h-screen bg-[#FAFAFA] font-body">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-heading">
          <Link href="/" className="hover:text-[#2563EB] transition">Home</Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
          <Link href="/services" className="hover:text-[#2563EB] transition">All Categories</Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
          <span className="text-slate-900 font-medium capitalize">
            {category?.name || categorySlug.replace(/-/g, ' ')}
          </span>
        </div>

        {/* Category Hero Banner */}
        <div className="bg-white border border-slate-200 rounded-sm overflow-hidden shadow-xs grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-4 lg:col-span-3 relative min-h-[180px] sm:min-h-[210px] bg-slate-100">
            <img
              src={categoryBannerImg}
              alt={category?.name || categorySlug}
              className="w-full h-full object-cover absolute inset-0"
            />
          </div>
          <div className="md:col-span-8 lg:col-span-9 p-6 sm:p-8 flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-[#2563EB] bg-blue-50 border border-blue-100 px-2.5 py-1 rounded-sm font-bold font-heading">
                  <Sparkles className="w-3 h-3" />
                  <span>Verified Category</span>
                </span>
                {!loading && (
                  <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-600 bg-slate-100 px-2.5 py-1 rounded-sm font-semibold font-heading">
                    <Layers className="w-3 h-3 text-slate-500" />
                    <span>{services.length} {services.length === 1 ? 'Service' : 'Services'}</span>
                    {subcategories.length > 0 && <span>· {subcategories.length} Subcategories</span>}
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-4xl font-[200] font-heading text-slate-900 tracking-tight capitalize">
                {category?.name || categorySlug.replace(/-/g, ' ')}
              </h1>
              {category?.description && (
                <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
                  {category.description}
                </p>
              )}
            </div>
            <div>
              <Link
                href="/#categories"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] font-heading"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Browse Other Categories</span>
              </Link>
            </div>
          </div>
        </div>

        {!loading && subcategories.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 font-heading">
                Select Subcategory ({subcategories.length})
              </h2>
              {selectedSub !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSelectedSub('all')}
                  className="text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  Show All
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {subcategories.map((sc) => {
                const isSelected = selectedSub === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setSelectedSub(isSelected ? 'all' : sc.id)}
                    className={`text-left bg-white rounded-sm border overflow-hidden transition group ${
                      isSelected ? 'border-[#2563EB] ring-2 ring-[#2563EB]/20' : 'border-slate-200 hover:border-blue-300'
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
                      <div className="text-xs font-semibold font-heading text-slate-900 line-clamp-2">{sc.name}</div>
                      {sc.description && (
                        <p className="text-[10px] text-slate-500 line-clamp-2 mt-0.5">{sc.description}</p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white h-72 rounded-sm animate-pulse border border-slate-200" />
            ))}
          </div>
        ) : displayedServices.length === 0 ? (
          <div className="text-center py-20 bg-white border border-slate-200 rounded-sm">
            <Search className="w-8 h-8 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-semibold font-heading text-slate-900">No services in this category yet</h3>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 font-heading">
                Available Services ({displayedServices.length})
              </h2>
              {selectedSub !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSelectedSub('all')}
                  className="text-xs font-semibold text-[#2563EB] hover:underline font-heading"
                >
                  Clear Filter
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {displayedServices.map((srv) => (
                <ServiceCatalogCard key={srv.id} service={srv} />
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function ServicesInCategoryPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center text-xs text-slate-500">Loading category...</div>}>
      <ServicesInCategoryContent />
    </Suspense>
  );
}
