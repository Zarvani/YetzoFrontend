'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, BookOpen, Calendar } from 'lucide-react';
import { apiClient } from '@/lib/apiClient';
import { resolveMediaUrl } from '@/lib/media';

export default function BlogDetailPage() {
  const params = useParams<{ slug?: string }>();
  const slug = params?.slug;
  const [isLoading, setIsLoading] = useState(true);
  const [post, setPost] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setIsLoading(true);
    apiClient(`cms/blogs/${encodeURIComponent(slug)}/`)
      .then((payload: any) => setPost(payload?.data || payload))
      .catch((err: any) => setError(err?.message || 'Article not found'))
      .finally(() => setIsLoading(false));
  }, [slug]);

  return (
    <div className="min-h-screen bg-[#FAFAFA] font-body">
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] font-heading"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Yetzo Journal</span>
        </Link>

        {isLoading ? (
          <div className="bg-white border border-slate-200 rounded-sm p-8 space-y-4 animate-pulse">
            <div className="h-56 bg-slate-200 rounded-sm" />
            <div className="h-7 bg-slate-200 rounded w-3/4" />
            <div className="h-4 bg-slate-200 rounded w-full" />
            <div className="h-4 bg-slate-200 rounded w-5/6" />
          </div>
        ) : error || !post ? (
          <div className="bg-white border border-slate-200 rounded-sm p-12 text-center space-y-3">
            <BookOpen className="w-8 h-8 text-slate-400 mx-auto" />
            <h1 className="text-xl font-semibold font-heading text-slate-900">Article Not Found</h1>
            <p className="text-xs text-slate-500">{error || 'This guide could not be loaded.'}</p>
            <Link
              href="/services"
              className="inline-block mt-2 px-5 py-2.5 bg-[#2563EB] text-white text-xs font-semibold rounded-sm font-heading"
            >
              Browse Services
            </Link>
          </div>
        ) : (
          <article className="bg-white border border-slate-200 rounded-sm overflow-hidden shadow-sm">
            {post.cover_image && (
              <div className="h-64 sm:h-80 w-full bg-slate-100 overflow-hidden">
                <img
                  src={resolveMediaUrl(post.cover_image, '/images/cleaning.jpg')}
                  alt={post.title || 'Article'}
                  onError={(e) => {
                    if (!e.currentTarget.src.endsWith('/images/cleaning.jpg')) {
                      e.currentTarget.src = '/images/cleaning.jpg';
                    }
                  }}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="p-6 sm:p-10 space-y-5">
              {post.created_at && (
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{new Date(post.created_at).toLocaleDateString()}</span>
                </div>
              )}
              <h1 className="text-2xl sm:text-4xl font-[300] font-heading text-slate-900 leading-tight">
                {post.title}
              </h1>
              {post.excerpt && (
                <p className="text-sm text-slate-600 font-medium border-l-2 border-[#2563EB] pl-4">
                  {post.excerpt}
                </p>
              )}
              <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line pt-2">
                {post.content || post.body || ''}
              </div>
            </div>
          </article>
        )}
      </main>
    </div>
  );
}
