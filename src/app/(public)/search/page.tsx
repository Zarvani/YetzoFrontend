'use client';
import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { apiClient, extractList } from '@/lib/apiClient';
import {
  ServiceCatalogCard,
  CatalogServiceItem,
  deduplicateServices,
} from '@/components/service/ServiceCatalogCard';

function SearchPageInner() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get('q') || searchParams.get('search') || '';
  const [query, setQuery] = useState(initialQ);
  const [results, setResults] = useState<CatalogServiceItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(Boolean(initialQ));

  const handleSearch = async (q: string) => {
    if (!q.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const data = await apiClient(`services/?q=${encodeURIComponent(q.trim())}&page_size=100`);
      setResults(deduplicateServices(extractList<CatalogServiceItem>(data)));
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setSearched(false);
      return;
    }
    const timeout = setTimeout(() => {
      if (query.trim().length >= 2) handleSearch(query);
    }, 350);
    return () => clearTimeout(timeout);
  }, [query]);

  const popular = ['AC Service', 'Deep Cleaning', 'Plumbing', 'Electrical', 'Pest Control', 'Painting'];

  return (
    <div className="min-h-screen bg-[#FAFAFA] font-body">
      <title>Search Services — Yetzo</title>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="max-w-2xl space-y-2">
          <span className="text-[10px] uppercase tracking-[0.2em] text-[#2563EB] font-bold font-heading">
            Live Catalog Search
          </span>
          <h1 className="text-2xl sm:text-3xl font-[200] font-heading text-slate-900">
            Search Home Services
          </h1>
          <div className="relative pt-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-5.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search AC service, cleaning, plumbing, carpenter, pest control..."
              className="w-full pl-10 pr-4 py-3 rounded-sm border border-slate-300 bg-white text-sm text-slate-900 focus:ring-2 focus:ring-[#2563EB] outline-none"
            />
          </div>
        </div>

        {!searched && (
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider font-heading mb-3">
              Popular Searches
            </p>
            <div className="flex flex-wrap gap-2">
              {popular.map((p, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => {
                    setQuery(p);
                    handleSearch(p);
                  }}
                  className="bg-white border border-slate-200 text-slate-700 font-semibold px-4 py-2 rounded-full text-xs hover:border-[#2563EB] hover:text-[#2563EB] transition-colors"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white h-72 rounded-sm animate-pulse border border-slate-200" />
            ))}
          </div>
        )}

        {searched && !loading && results.length === 0 && (
          <div className="text-center py-20 bg-white border border-slate-200 rounded-sm">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4 text-slate-400">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold font-heading text-slate-900">
              No results for &quot;{query}&quot;
            </h3>
            <p className="text-xs text-slate-500 mt-2">Try a different keyword or browse All Services</p>
          </div>
        )}

        {results.length > 0 && (
          <div className="space-y-4">
            <p className="text-xs font-semibold text-slate-500 font-heading uppercase tracking-wider">
              {results.length} results for &quot;{query}&quot;
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {results.map((srv) => (
                <ServiceCatalogCard key={srv.id} service={srv} />
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAFAFA] p-8 text-center text-xs text-slate-500">Loading search...</div>}>
      <SearchPageInner />
    </Suspense>
  );
}
