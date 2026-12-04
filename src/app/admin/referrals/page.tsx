'use client';

import React, { useState, useEffect } from 'react';
import { Gift } from 'lucide-react';
import { apiClient, extractList } from '@/lib/apiClient';

export default function AdminReferralsPage() {
  const [userCount, setUserCount] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);

  useEffect(() => {
    Promise.all([
      apiClient('users/admin/list/').catch(() => []),
      apiClient('bookings/').catch(() => []),
    ]).then(([uRes, bRes]) => {
      setUserCount(extractList(uRes).length);
      const bookings = extractList<{ status?: string }>(bRes);
      setCompletedCount(bookings.filter((b) => b.status === 'COMPLETED').length);
    });
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <Gift className="w-6 h-6 text-[#2563EB]" />
          <h1 className="text-2xl font-black text-[#0F172A] tracking-tight">Viral Referral & Growth Engine</h1>
        </div>
        <p className="text-xs text-slate-500 mt-1">Configure customer invite rewards, referral wallet credits, and fraud prevention rules.</p>
      </div>

      <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900">
        Dedicated referral attribution telemetry is not yet exposed by the backend; live account & completed order counts are shown below alongside configured incentive rules.
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Registered Platform Accounts</span>
          <div className="text-2xl font-black text-slate-900">{userCount.toLocaleString('en-IN')}</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Completed Orders</span>
          <div className="text-2xl font-black text-[#2563EB]">{completedCount.toLocaleString('en-IN')}</div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900">Current Referral Incentive Rules</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl space-y-1">
            <span className="font-bold text-blue-900 block">Inviter Bonus (Referrer)</span>
            <p className="text-blue-800">₹150 instant Yetzo Wallet credit upon referee&apos;s first completed job.</p>
          </div>
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl space-y-1">
            <span className="font-bold text-blue-900 block">Referee Welcome Gift</span>
            <p className="text-blue-800">₹150 off voucher code applied automatically at checkout.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
