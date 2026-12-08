'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Star, ThumbsUp, MessageSquare } from 'lucide-react';
import { apiClient } from '@/lib/apiClient';

export default function ReviewsPage() {
  const router = useRouter();
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient('reviews/?is_featured=true').then((d: any) => {
      setReviews(d?.results || d || []);
    }).catch(() => setReviews([])).finally(() => setLoading(false));
  }, []);

  const avgScore = reviews.length > 0
    ? (reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / reviews.length).toFixed(2)
    : '0.0';
  const platformStats = [
    { value: reviews.length > 0 ? `${avgScore} / 5` : 'No ratings yet', label: 'Verified Customer Rating', icon: <Star className="w-5 h-5 text-amber-400 fill-amber-400 inline" /> },
    { value: 'Minutes', label: 'Instant Arrival Target', icon: <ThumbsUp className="w-5 h-5 text-sky-400 inline" /> },
    { value: String(reviews.length), label: 'Published Reviews', icon: <MessageSquare className="w-5 h-5 text-sky-400 inline" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <title>Customer Reviews — Yetzo</title>
      

      {/* Hero */}
      <section className="bg-gradient-to-br from-slate-900 to-blue-950 text-white py-20 px-4 text-center">
        <h1 className="text-5xl font-black mb-4">What Our Customers Say</h1>
        <p className="text-slate-300 font-medium text-xl">Real reviews from real people who've experienced Yetzo</p>
        <div className="flex justify-center gap-10 mt-10">
          {platformStats.map((s, i) => (
            <div key={i} className="text-center">
              <div className="flex items-center justify-center gap-2 text-2xl sm:text-3xl font-[300] font-heading text-white">
                {s.icon}
                <span>{s.value}</span>
              </div>
              <p className="text-slate-400 font-heading font-medium text-xs mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <main className="max-w-4xl mx-auto px-4 py-12">
        {loading ? (
          <div className="grid md:grid-cols-2 gap-6">{Array(6).fill(0).map((_,i) => <div key={i} className="bg-white h-40 rounded-3xl animate-pulse border border-slate-200"></div>)}</div>
        ) : reviews.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-2 shadow-sm">
            <MessageSquare className="w-8 h-8 text-slate-300 mx-auto" />
            <h2 className="text-base font-bold text-slate-900">No Customer Reviews Yet</h2>
            <p className="text-xs text-slate-500">
              Verified reviews appear here automatically once completed service visits are rated by customers.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {reviews.map((r: any) => (
              <div key={r.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <div className="flex gap-1 mb-3">
                  {[1,2,3,4,5].map(s => <svg key={s} className={`w-5 h-5 ${s <= r.rating ? 'text-yellow-500' : 'text-slate-200'}`} fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.951-.69l1.07-3.292z"/></svg>)}
                </div>
                <p className="text-slate-700 font-medium leading-relaxed mb-4">"{r.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-black text-sm">{r.customer?.first_name?.[0] || 'U'}</div>
                  <div>
                    <p className="font-black text-slate-900 text-sm">{r.customer?.first_name} {r.customer?.last_name}</p>
                    <p className="text-xs text-slate-500 font-medium">{r.service?.name}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
