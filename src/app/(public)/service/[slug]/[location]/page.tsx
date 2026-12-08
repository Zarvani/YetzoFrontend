'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { MapPin, Clock, ShieldCheck, ArrowRight } from 'lucide-react';
import { apiClient, extractList } from '@/lib/apiClient';
import { resolveMediaUrl, getLocalFallbackImage } from '@/lib/media';
import {
  ServiceCatalogCard,
  CatalogServiceItem,
  deduplicateServices,
} from '@/components/service/ServiceCatalogCard';

export default function ServiceLocationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = String(params?.slug || '');
  const locationSlug = String(params?.location || '');
  const cityLabel = locationSlug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

  const [service, setService] = useState<CatalogServiceItem | null>(null);
  const [related, setRelated] = useState<CatalogServiceItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    Promise.all([
      apiClient<CatalogServiceItem>(`services/${slug}/`).catch(() => null),
      apiClient('services/?page_size=24').catch(() => ({ results: [] })),
    ])
      .then(([srvData, allRes]) => {
        setService(srvData);
        const list = deduplicateServices(extractList<CatalogServiceItem>(allRes));
        setRelated(list.filter((s) => s.slug !== slug).slice(0, 4));
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const title = service?.name || slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  const heroImg = resolveMediaUrl(
    service?.image_url,
    service?.category?.image_url || getLocalFallbackImage(service?.category?.slug || slug)
  );
  const price = service?.starting_price || service?.base_price || 299;

  return (
    <div className="min-h-screen bg-[#FAFAFA] font-body">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        {loading ? (
          <div className="bg-white h-72 rounded-sm border border-slate-200 animate-pulse" />
        ) : (
          <div className="bg-white border border-slate-200 rounded-sm overflow-hidden grid md:grid-cols-12 shadow-sm">
            <div className="md:col-span-5 h-64 md:h-auto relative bg-slate-900">
              <img
                src={heroImg}
                alt={`${title} in ${cityLabel}`}
                onError={(e) => {
                  const fb = getLocalFallbackImage(service?.category?.slug || slug);
                  if (!e.currentTarget.src.endsWith(fb)) e.currentTarget.src = fb;
                }}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] bg-blue-50 px-2.5 py-1 rounded-sm">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Dispatch Within Minutes Available in {cityLabel}</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-[300] font-heading text-slate-900">
                  {title} in <span className="font-semibold text-[#2563EB]">{cityLabel}</span>
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {service?.description ||
                    `Book police-verified specialists for ${title} across ${cityLabel} with upfront flat rates and 30-day service rework support.`}
                </p>
                <div className="flex flex-wrap gap-4 pt-2 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#2563EB]" /> ~{service?.estimated_duration_minutes || 45} mins
                  </span>
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB]" /> 100% Police Verified Pros
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 font-heading block">
                    Starts at
                  </span>
                  <span className="text-2xl font-bold font-heading text-slate-900">₹{price}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Link
                    href={`/service/${slug}`}
                    className="px-4 py-2.5 border border-slate-200 rounded-sm text-xs font-semibold font-heading text-slate-700 hover:bg-slate-50"
                  >
                    Service Details
                  </Link>
                  <button
                    type="button"
                    onClick={() => router.push(`/customer/booking?serviceId=${encodeURIComponent(service?.id || slug)}`)}
                    className="px-5 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-sm text-xs font-semibold font-heading uppercase tracking-wider inline-flex items-center gap-1.5"
                  >
                    <span>Book Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {related.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-[300] font-heading text-slate-900">
              Popular Services in {cityLabel}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {related.map((srv) => (
                <ServiceCatalogCard key={srv.id} service={srv} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
