'use client';
import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Search } from 'lucide-react';
import { apiClient, extractList } from '@/lib/apiClient';
import {
  ServiceCatalogCard,
  CatalogCategoryItem,
  CatalogServiceItem,
  deduplicateServices,
} from '@/components/service/ServiceCatalogCard';

function ServicesInCategoryContent() {
  const params = useParams();
  const categorySlug = params?.category as string;

  const [category, setCategory] = useState<CatalogCategoryItem | null>(null);
  const [services, setServices] = useState<CatalogServiceItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!categorySlug) return;
    let active = true;
    Promise.all([
      apiClient<CatalogCategoryItem>(`categories/${categorySlug}/`).catch(() => null),
      apiClient(`services/?category=${encodeURIComponent(categorySlug)}&page_size=100`).catch(() => ({ results: [] })),
    ])
      .then(([catData, srvData]) => {
        if (!active) return;
        setCategory(catData);
        setServices(deduplicateServices(extractList<CatalogServiceItem>(srvData)));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [categorySlug]);

  return (
    <div className="min-h-screen bg-[#FAFAFA] font-body">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
        <div className="space-y-3">
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] font-heading"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Services</span>
          </Link>
          <h1 className="text-3xl sm:text-4xl font-[200] font-heading text-slate-900 tracking-tight capitalize">
            {category?.name || categorySlug.replace(/-/g, ' ')}
          </h1>
          {category?.description && (
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">{category.description}</p>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white h-72 rounded-sm animate-pulse border border-slate-200" />
            ))}
          </div>
        ) : services.length === 0 ? (
          <div className="text-center py-20 bg-white border border-slate-200 rounded-sm">
            <Search className="w-8 h-8 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-semibold font-heading text-slate-900">No services in this category yet</h3>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {services.map((srv) => (
              <ServiceCatalogCard key={srv.id} service={srv} />
            ))}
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
