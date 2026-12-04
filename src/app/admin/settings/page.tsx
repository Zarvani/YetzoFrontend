'use client';

import React, { useState, useEffect } from 'react';
import { Settings, Save, CheckCircle2, AlertCircle } from 'lucide-react';
import { apiClient } from '@/lib/apiClient';

export default function AdminSettingsPage() {
  const [commissionRate, setCommissionRate] = useState('20');
  const [convenienceFee, setConvenienceFee] = useState('49');
  const [instantTimeoutMins, setInstantTimeoutMins] = useState('15');
  const [bodycamRetentionHours, setBodycamRetentionHours] = useState('48');
  const [gstRate, setGstRate] = useState('18');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadSettings = async () => {
      try {
        const res = await apiClient<{ success?: boolean; data?: Record<string, string> }>('/admin-core/settings/');
        if (!active) return;
        const s = res?.data;
        if (s) {
          if (s.commission_rate) setCommissionRate(String(s.commission_rate));
          if (s.convenience_fee) setConvenienceFee(String(s.convenience_fee));
          if (s.instant_timeout_mins) setInstantTimeoutMins(String(s.instant_timeout_mins));
          if (s.bodycam_retention_hours) setBodycamRetentionHours(String(s.bodycam_retention_hours));
          if (s.gst_rate) setGstRate(String(s.gst_rate));
        }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load backend system settings.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadSettings();
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      await apiClient('/admin-core/settings/', {
        method: 'PATCH',
        body: {
          commission_rate: commissionRate,
          convenience_fee: convenienceFee,
          instant_timeout_mins: instantTimeoutMins,
          bodycam_retention_hours: bodycamRetentionHours,
          gst_rate: gstRate,
        },
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to persist system settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Settings className="w-6 h-6 text-[#2563EB]" />
            <h1 className="text-2xl font-black text-[#0F172A] tracking-tight">System Settings & Global Parameters</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">Configure marketplace take rates, dispatch SLA timeouts, and compliance retentions in the backend database.</p>
        </div>

        {saved && (
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Saved to DB
          </span>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-xs font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
        <form onSubmit={handleSave} className="space-y-5 text-xs">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Platform Commission Rate (%)</label>
              <input
                type="number"
                value={commissionRate}
                onChange={(e) => setCommissionRate(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-300 font-mono font-bold text-slate-900 focus:ring-2 focus:ring-[#2563EB]"
                required
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">Partner gets 80% net split</span>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Safety & Convenience Fee (₹)</label>
              <input
                type="number"
                value={convenienceFee}
                onChange={(e) => setConvenienceFee(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-300 font-mono font-bold text-slate-900 focus:ring-2 focus:ring-[#2563EB]"
                required
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">Waived for Yetzo Club members</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Yetzo Instant Instant Arrival SLA (Minutes)</label>
              <input
                type="number"
                value={instantTimeoutMins}
                onChange={(e) => setInstantTimeoutMins(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-300 font-mono font-bold text-slate-900 focus:ring-2 focus:ring-[#2563EB]"
                required
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">Default 15m cluster threshold</span>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Yetzo Bodycam Retention (Hours)</label>
              <input
                type="number"
                value={bodycamRetentionHours}
                onChange={(e) => setBodycamRetentionHours(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-300 font-mono font-bold text-slate-900 focus:ring-2 focus:ring-[#2563EB]"
                required
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">DPDP Act compliant auto-purge</span>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">GST Tax Rate (%)</label>
            <input
              type="number"
              value={gstRate}
              onChange={(e) => setGstRate(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-300 font-mono font-bold text-slate-900 focus:ring-2 focus:ring-[#2563EB]"
              required
            />
            <span className="text-[10px] text-slate-400 mt-0.5 block">SAC Code 9987 (18% Statutory Rate)</span>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading || saving}
              className="w-full py-3.5 bg-slate-900 hover:bg-black disabled:opacity-50 text-white font-bold rounded-xl shadow transition text-xs flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save System Parameters'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
