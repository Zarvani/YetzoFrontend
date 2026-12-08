'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Clock, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';
import { useBookingStore } from '@/store/useBookingStore';
import { resolveMediaUrl, getLocalFallbackImage } from '@/lib/media';

export interface ImageSrcset {
  mobile?: string;
  tablet?: string;
  desktop?: string;
}

export interface CatalogSubcategoryItem {
  id: string;
  name: string;
  slug?: string;
  description?: string;
  image_url?: string;
  image_srcset?: ImageSrcset;
  included_items?: string[];
  excluded_items?: string[];
  services_count?: number;
}

export interface CatalogServiceItem {
  id: string;
  name: string;
  slug: string;
  description?: string;
  short_description?: string;
  image_url?: string;
  image_srcset?: ImageSrcset;
  image?: string;
  starting_price?: number;
  base_price?: number;
  estimated_duration_minutes?: number;
  supports_instant?: boolean;
  professional_tier?: string;
  requires_certification?: boolean;
  included_items?: string[];
  excluded_items?: string[];
  rating?: number | string;
  reviews_count?: number;
  category?: { id?: string; name?: string; slug?: string; image_url?: string; image_srcset?: ImageSrcset };
  subcategory?: { id?: string; name?: string; slug?: string; image_url?: string; image_srcset?: ImageSrcset };
  pricing_rules?: Array<{ id?: string; base_price?: number }>;
}

export interface CatalogCategoryItem {
  id: string;
  name: string;
  slug?: string;
  description?: string;
  image_url?: string;
  image_srcset?: ImageSrcset;
  professional_tier?: string;
  subcategories_count?: number;
  services_count?: number;
}

export function deduplicateCategories<T extends { name?: string; slug?: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((c) => {
    const key = String(c.name || c.slug || '')
      .toLowerCase()
      .trim()
      .replace(/s$/, '');
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function deduplicateServices<T extends { slug?: string; name?: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((s) => {
    const key = String(s.slug || s.name || '')
      .toLowerCase()
      .trim();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Displays a clickable category card with image, service count badge, and fallback handling. */
export function CategoryCatalogCard({ category }: { category: CatalogCategoryItem }) {
  const fallbackImg = getLocalFallbackImage(category.slug || category.name);
  const initialImg = resolveMediaUrl(category.image_url, fallbackImg);
  const [imgSrc, setImgSrc] = useState(initialImg);
  const srcSetStr =
    category.image_srcset?.mobile && category.image_srcset?.tablet && category.image_srcset?.desktop
      ? `${category.image_srcset.mobile} 400w, ${category.image_srcset.tablet} 800w, ${category.image_srcset.desktop} 1200w`
      : undefined;

  const href = `/services/${encodeURIComponent(category.slug || category.id)}`;
  const srvCount = Number(category.services_count ?? 0);
  const subCount = Number(category.subcategories_count ?? 0);

  return (
    <Link
      href={href}
      className="group bg-white border border-slate-200 rounded-sm overflow-hidden hover:border-[#2563EB] hover:shadow-md transition-all duration-200 flex flex-col justify-between h-full"
    >
      <div className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden">
        {imgSrc ? (
          <img
            src={imgSrc}
            srcSet={srcSetStr}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 17vw"
            alt={category.name}
            loading="lazy"
            onError={() => {
              if (imgSrc !== fallbackImg) setImgSrc(fallbackImg);
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full bg-slate-100 flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-[#2563EB]" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent pointer-events-none" />
        {srvCount > 0 && (
          <span className="absolute bottom-2 left-2 bg-white/95 backdrop-blur-xs text-slate-900 text-[10px] font-semibold font-heading px-2 py-0.5 rounded-sm shadow-xs">
            {srvCount} {srvCount === 1 ? 'Service' : 'Services'}
          </span>
        )}
      </div>

      <div className="p-3 sm:p-3.5 flex-1 flex flex-col justify-between gap-2">
        <h3 className="text-xs sm:text-[13px] font-semibold font-heading text-slate-900 group-hover:text-[#2563EB] transition-colors leading-snug line-clamp-2">
          {category.name}
        </h3>
        <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1.5 border-t border-slate-100">
          <span>{subCount > 0 ? `${subCount} sub-services` : 'View services'}</span>
          <ArrowRight className="w-3 h-3 text-slate-400 group-hover:text-[#2563EB] group-hover:translate-x-0.5 transition-all" />
        </div>
      </div>
    </Link>
  );
}

export function ServiceCatalogCard({ service }: { service: CatalogServiceItem }) {
  const router = useRouter();
  const price = Number(
    service.starting_price ||
    service.base_price ||
    service.pricing_rules?.[0]?.base_price ||
    0
  );
  const numericRating = Number(service.rating || 0);
  const fallbackImg = getLocalFallbackImage(service.category?.slug || service.category?.name || service.name);
  const initialImg = resolveMediaUrl(
    service.image_url || service.image,
    service.subcategory?.image_url || service.category?.image_url || fallbackImg
  );
  const [imgSrc, setImgSrc] = useState(initialImg);
  const srcSetStr = service.image_srcset?.mobile && service.image_srcset?.tablet && service.image_srcset?.desktop
    ? `${service.image_srcset.mobile} 400w, ${service.image_srcset.tablet} 800w, ${service.image_srcset.desktop} 1200w`
    : undefined;
  const description = service.description || service.short_description || '';

  const handleQuickBook = (e: React.MouseEvent) => {
    e.stopPropagation();
    const store = useBookingStore.getState();
    store.setService({
      id: service.id,
      name: service.name,
      description,
      pricing_rules: [
        {
          id: service.pricing_rules?.[0]?.id || 'base',
          base_price: price,
        },
      ],
      category: {
        id: service.category?.id || 'home-service',
        name: service.category?.name || 'Home Service',
        slug: service.category?.slug,
      },
    });
    store.setSchedule(true, new Date().toISOString().split('T')[0]);
    router.push('/customer/booking/schedule');
  };

  return (
    <div
      onClick={() => router.push(`/service/${service.slug}`)}
      className="bg-white border border-slate-200 rounded-sm overflow-hidden hover:border-blue-400 hover:shadow-md transition flex flex-col justify-between group cursor-pointer h-full"
    >
      <div className="relative h-40 sm:h-44 w-full bg-slate-100 overflow-hidden">
        {imgSrc ? (
          <img
            src={imgSrc}
            srcSet={srcSetStr}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            alt={service.name}
            loading="lazy"
            onError={() => {
              if (imgSrc !== fallbackImg) setImgSrc(fallbackImg);
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full bg-slate-800 flex items-center justify-center text-slate-400">
            <Sparkles className="w-6 h-6 text-sky-400" />
          </div>
        )}
        <div className="absolute top-2.5 left-2.5">
          <span className="text-[10px] font-semibold text-white bg-[#2563EB]/95 backdrop-blur-xs px-2 py-0.5 rounded-sm uppercase tracking-wider font-heading">
            {service.supports_instant !== false ? 'Instant SLA' : 'Verified'}
          </span>
        </div>
        {numericRating > 0 && (
          <div className="absolute top-2.5 right-2.5 bg-white/95 backdrop-blur-xs px-2 py-0.5 rounded-sm flex items-center gap-1 text-[11px] font-semibold text-slate-800 shadow-xs">
            <span className="text-amber-500">★</span>
            <span>{service.rating}</span>
          </div>
        )}
      </div>

      <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
        <div>
          {(service.category?.name || service.subcategory?.name) && (
            <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block mb-0.5 truncate">
              {service.subcategory?.name ? `${service.category?.name || ''} · ${service.subcategory.name}` : service.category?.name}
            </span>
          )}
          <h3 className="text-sm font-semibold font-heading text-slate-900 group-hover:text-[#2563EB] transition leading-snug">
            {service.name}
          </h3>
          {description && (
            <p className="text-[11px] text-slate-500 line-clamp-2 mt-1 leading-relaxed">
              {description}
            </p>
          )}
        </div>

        <div className="flex items-center gap-3 text-[11px] text-slate-500 pt-1">
          {(service.estimated_duration_minutes || 0) > 0 && (
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-400" />
              <span>{service.estimated_duration_minutes} mins</span>
            </div>
          )}
          <div className="flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-[#2563EB]" />
            <span>Verified Pro</span>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] text-slate-400 block uppercase tracking-wider font-heading">
              Starts at
            </span>
            <span className="text-base font-bold font-heading text-slate-900">₹{price}</span>
          </div>

          <button
            type="button"
            onClick={handleQuickBook}
            className="px-3.5 py-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-sm tracking-wide transition flex items-center gap-1 font-heading shrink-0"
          >
            <span>Book</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
