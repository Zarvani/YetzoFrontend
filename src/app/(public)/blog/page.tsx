'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { BookOpen, ArrowRight, Sparkles } from 'lucide-react';
import { apiClient, extractList } from '@/lib/apiClient';
import { resolveMediaUrl } from '@/lib/media';

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content?: string;
  cover_image?: string;
  created_at?: string;
}

export default function BlogPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [posts, setPosts] = useState<BlogPost[]>([]);

  useEffect(() => {
    apiClient('cms/blogs/')
      .then((res) => setPosts(extractList<BlogPost>(res)))
      .catch(() => setPosts([]))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-[#FAFAFA] font-body">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="space-y-2 max-w-2xl">
          <span className="text-[10px] uppercase tracking-[0.2em] text-[#2563EB] font-bold font-heading">
            Yetzo Journal
          </span>
          <h1 className="text-3xl sm:text-4xl font-[200] font-heading text-slate-900 tracking-tight">
            Home Care Guides &amp; Seasonal Checklists
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Practical guides from certified AC technicians, deep-cleaning specialists, plumbers, and home pros.
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="bg-white h-80 rounded-sm border border-slate-200 animate-pulse" />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-sm p-12 text-center space-y-4">
            <BookOpen className="w-8 h-8 text-[#2563EB] mx-auto" />
            <h2 className="text-xl font-semibold font-heading text-slate-900">Fresh articles coming soon</h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Our editorial team is preparing home maintenance guides. In the meantime, explore our instant catalog.
            </p>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2563EB] text-white rounded-sm text-xs font-semibold font-heading uppercase tracking-wider"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Explore Services</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <Link
                key={post.id || post.slug}
                href={`/blog/${post.slug}`}
                className="bg-white border border-slate-200 rounded-sm overflow-hidden hover:border-blue-400 hover:shadow-md transition flex flex-col group"
              >
                <div className="h-44 bg-slate-100 overflow-hidden">
                  <img
                    src={resolveMediaUrl(post.cover_image, '/images/cleaning.jpg')}
                    alt={post.title}
                    onError={(e) => {
                      if (!e.currentTarget.src.endsWith('/images/cleaning.jpg')) {
                        e.currentTarget.src = '/images/cleaning.jpg';
                      }
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h2 className="text-base font-semibold font-heading text-slate-900 group-hover:text-[#2563EB] transition">
                      {post.title}
                    </h2>
                    {post.excerpt && (
                      <p className="text-xs text-slate-500 line-clamp-2 mt-1.5 leading-relaxed">{post.excerpt}</p>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] font-heading">
                    Read Guide <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
