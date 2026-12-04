'use client';

import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, DollarSign, Users, Award, RefreshCw, Calendar, Loader2 } from 'lucide-react';
import { apiClient } from '@/lib/apiClient';

export default function AdminAnalyticsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [warrantyCount, setWarrantyCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const [bookingsRes, catsRes, claimsRes]: any = await Promise.all([
        apiClient('bookings/').catch(() => []),
        apiClient('categories/').catch(() => []),
        apiClient('reviews/warranty/claims/').catch(() => []),
      ]);
      setBookings(Array.isArray(bookingsRes) ? bookingsRes : bookingsRes?.results || bookingsRes?.data || []);
      setCategories(Array.isArray(catsRes) ? catsRes : catsRes?.results || catsRes?.data || []);
      const claimsList = Array.isArray(claimsRes) ? claimsRes : claimsRes?.results || claimsRes?.data || [];
      setWarrantyCount(claimsList.length);
    } catch (e) {
      console.warn('Analytics fetch error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const totalGMV = bookings.reduce((sum, b) => sum + Number(b.total_amount || 0), 0);
  const aov = bookings.length > 0 ? Math.round(totalGMV / bookings.length) : 0;
  const completedCount = bookings.filter((b) => b.status === 'COMPLETED').length;
  const instantBookings = bookings.filter((b) => b.is_instant);
  const instantCompleted = instantBookings.filter((b) => b.status === 'COMPLETED').length;
  const instantSla = instantBookings.length > 0 ? `${((instantCompleted / instantBookings.length) * 100).toFixed(1)}%` : 'N/A';
  const customerBookingCounts = bookings.reduce((acc: Record<string, number>, b) => {
    const cid = b.customer?.id || b.customer;
    if (cid) acc[String(cid)] = (acc[String(cid)] || 0) + 1;
    return acc;
  }, {});
  const totalUniqueCustomers = Object.keys(customerBookingCounts).length;
  const repeatCustomers = Object.values(customerBookingCounts).filter((cnt) => cnt > 1).length;
  const repeatRate = totalUniqueCustomers > 0 ? `${((repeatCustomers / totalUniqueCustomers) * 100).toFixed(1)}%` : '0.0%';
  const disputeRate = bookings.length > 0 ? `${((warrantyCount / bookings.length) * 100).toFixed(1)}%` : '0.0%';

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#0F172A] tracking-tight">Marketplace Analytics & BI</h1>
          <p className="text-xs text-slate-500 mt-1">Live cohort metrics, category revenue split, and dispatch efficiency.</p>
        </div>

        <button
          onClick={fetchAnalytics}
          className="px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition flex items-center gap-2 self-start sm:self-auto shadow-sm"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Analytics</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Average Order Value (AOV)</span>
          <div className="text-2xl font-black text-slate-900">₹{aov.toLocaleString('en-IN')}</div>
          <span className="text-[11px] text-blue-800 font-semibold block">Across {bookings.length} total bookings</span>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Repeat Customer Rate</span>
          <div className="text-2xl font-black text-slate-900">{repeatRate}</div>
          <span className="text-[11px] text-blue-800 font-semibold block">{repeatCustomers} repeat of {totalUniqueCustomers} users</span>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Instant Completion Rate</span>
          <div className="text-2xl font-black text-blue-600">{instantSla}</div>
          <span className="text-[11px] text-slate-500 block">{completedCount} completed orders overall</span>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Warranty Claim Rate</span>
          <div className="text-2xl font-black text-blue-600">{disputeRate}</div>
          <span className="text-[11px] text-slate-500 block">{warrantyCount} warranty claims logged</span>
        </div>
      </div>

      {/* Category Contribution */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900">Service Category Revenue Distribution</h2>
        <div className="space-y-4">
          {categories.map((c) => {
            const catRevenue = bookings
              .filter((b) => String(b.service?.category?.id || b.service?.category) === String(c.id))
              .reduce((sum, b) => sum + Number(b.total_amount || 0), 0);
            const p = totalGMV > 0 ? Math.round((catRevenue / totalGMV) * 100) : 0;
            return (
              <div key={c.id} className="space-y-1 text-xs">
                <div className="flex justify-between font-bold text-slate-800">
                  <span>{c.name}</span>
                  <span className="font-mono">{p}%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#2563EB] rounded-full transition-all duration-500"
                    style={{ width: `${p}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
