'use client';

import React, { useState, useEffect } from 'react';
import { CreditCard, RefreshCw, Loader2 } from 'lucide-react';
import { apiClient } from '@/lib/apiClient';

interface PaymentItem {
  id: string;
  booking?: { id: string; booking_number: string };
  amount: number;
  payment_method: string;
  status: string;
  created_at: string;
  gateway_payment_id?: string;
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [platformRevenue, setPlatformRevenue] = useState(0);
  const [partnerEscrow, setPartnerEscrow] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const [bRes, invRes, earnRes]: any = await Promise.all([
        apiClient('bookings/').catch(() => []),
        apiClient('finance/invoices/').catch(() => []),
        apiClient('finance/earnings/').catch(() => []),
      ]);
      const bList = Array.isArray(bRes) ? bRes : bRes?.results || bRes?.data || [];
      const invList = Array.isArray(invRes) ? invRes : invRes?.results || invRes?.data || [];
      const earnList = Array.isArray(earnRes) ? earnRes : earnRes?.results || earnRes?.data || [];

      const invByBooking = new Map<string, any>();
      invList.forEach((inv: any) => {
        if (inv.booking) invByBooking.set(String(inv.booking), inv);
      });

      let feeSum = 0;
      let netSum = 0;
      earnList.forEach((e: any) => {
        feeSum += Number(e.commission_deducted ?? 0);
        netSum += Number(e.net_earning ?? 0);
      });
      if (feeSum === 0 && invList.length > 0) {
        feeSum = invList.reduce((s: number, i: any) => s + Number(i.platform_fee ?? 0), 0);
      }

      setPlatformRevenue(Math.round(feeSum));
      setPartnerEscrow(Math.round(netSum));
      setPayments(
        bList.map((b: any, idx: number) => {
          const inv = invByBooking.get(String(b.id));
          return {
            id: b.id || `pay_${idx + 1}`,
            booking: { id: b.id, booking_number: b.booking_reference || b.booking_number || String(b.id).slice(0, 8) },
            amount: Number(inv?.total ?? b.total_amount ?? 0),
            platform_fee: Number(inv?.platform_fee ?? b.platform_fee ?? 0),
            payment_method: b.payment_method || 'RAZORPAY',
            status: b.status === 'COMPLETED' ? 'RELEASED' : b.status === 'REFUNDED' ? 'REFUNDED' : 'ESCROW_LOCKED',
            created_at: b.created_at,
            gateway_payment_id: b.booking_reference || String(b.id).slice(0, 8),
          };
        })
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const totalCollected = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-[#2563EB]" />
            <h1 className="text-2xl font-black text-[#0F172A] tracking-tight">Financial Treasury & Payment Gateways</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">Audit customer collections, Razorpay escrow hold, and 80/20 platform fee splits.</p>
        </div>

        <button
          onClick={fetchPayments}
          className="px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition flex items-center gap-2 self-start sm:self-auto shadow-sm"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Treasury</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Customer Volume</span>
          <div className="text-2xl font-black text-slate-900">₹{totalCollected.toLocaleString()}</div>
          <span className="text-[11px] text-slate-500">Gross inflows</span>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Net Platform Revenue (20%)</span>
          <div className="text-2xl font-black text-[#2563EB]">₹{platformRevenue.toLocaleString()}</div>
          <span className="text-[11px] text-blue-800 font-semibold">Commission earnings</span>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Partner Escrow Pool (80%)</span>
          <div className="text-2xl font-black text-blue-600">₹{partnerEscrow.toLocaleString()}</div>
          <span className="text-[11px] text-slate-500">Disbursed on End OTP</span>
        </div>
      </div>

      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-16 flex items-center justify-center gap-2 text-xs text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin text-[#2563EB]" />
            Loading financial ledger...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Payment Ref</th>
                  <th className="py-3 px-4">Booking Ref</th>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4">Total Paid</th>
                  <th className="py-3 px-4">Platform Fee</th>
                  <th className="py-3 px-4 text-right">Escrow Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {p.gateway_payment_id || p.id}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-600">
                      #{p.booking?.booking_number || p.booking?.id?.slice(0, 8)}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-700">
                      {p.payment_method}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      ₹{p.amount}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-[#2563EB]">
                      ₹{Number((p as any).platform_fee || 0)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          p.status === 'RELEASED'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
