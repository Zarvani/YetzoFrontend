'use client';

import React, { useState, useEffect } from 'react';
import { ToggleLeft, ToggleRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { apiClient, extractList } from '@/lib/apiClient';

interface FeatureFlag {
  id: string;
  key: string;
  name: string;
  desc: string;
  benchmark: string;
  enabled: boolean;
}

export default function AdminFeatureFlagsPage() {
  const [flags, setFlags] = useState<FeatureFlag[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadFlags = async () => {
      try {
        const json = await apiClient('/admin-core/feature-flags/');
        if (!active) return;
        setFlags(extractList<FeatureFlag>(json));
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load feature flags.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadFlags();
    return () => {
      active = false;
    };
  }, []);

  const toggleFlag = async (id: string) => {
    const target = flags.find((f) => f.id === id);
    if (!target) return;
    const nextState = !target.enabled;
    setError(null);

    try {
      await apiClient(`/admin-core/feature-flags/${id}/`, {
        method: 'PATCH',
        body: { enabled: nextState },
      });
      setFlags((prev) => prev.map((f) => (f.id === id ? { ...f, enabled: nextState } : f)));
      setFeedback(`Feature flag ${target.key} switched to ${nextState ? 'ENABLED' : 'DISABLED'}.`);
      setTimeout(() => setFeedback(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update feature flag.');
    }
  };

  return (
    <div className="space-y-6 font-body">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <span className="text-[10px] uppercase tracking-wider text-blue-600 font-bold font-heading">
            Rollout Governance
          </span>
          <h1 className="text-2xl sm:text-3xl font-[300] font-heading text-slate-900 tracking-tight mt-0.5">
            Enterprise Feature Flags & Rollout Controls
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Toggle dark-dispatch velocity, bodycam encryption, and warranty guarantee engines backed by PostgreSQL state.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-blue-50 text-blue-800 border border-blue-200 rounded-sm text-xs font-semibold font-heading">
            {flags.filter((f) => f.enabled).length}/{flags.length} Flags Active
          </span>
        </div>
      </div>

      {loading && (
        <div className="p-4 bg-white border border-slate-200 rounded-sm text-xs text-slate-500">
          Loading backend feature flags...
        </div>
      )}

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-sm text-xs text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {feedback && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-sm text-xs text-blue-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Grid of Flags */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {flags.map((flag) => (
          <div
            key={flag.id}
            className={`p-5 rounded-sm border transition flex flex-col justify-between space-y-4 ${
              flag.enabled
                ? 'bg-white border-slate-200 shadow-xs'
                : 'bg-slate-50/60 border-slate-200 opacity-70'
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 font-heading block">
                    {flag.benchmark}
                  </span>
                  <h3 className="font-heading font-medium text-slate-900 text-sm mt-0.5">
                    {flag.name}
                  </h3>
                </div>

                <button
                  onClick={() => toggleFlag(flag.id)}
                  className="transition shrink-0 text-slate-800"
                >
                  {flag.enabled ? (
                    <ToggleRight className="w-8 h-8 text-[#2563EB]" />
                  ) : (
                    <ToggleLeft className="w-8 h-8 text-slate-300" />
                  )}
                </button>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed font-body">
                {flag.desc}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono">
              <span className="text-slate-400 font-bold">{flag.key}</span>
              <span
                className={`px-2 py-0.5 rounded-sm text-[10px] font-semibold border ${
                  flag.enabled
                    ? 'bg-blue-50 text-blue-800 border-blue-200'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                {flag.enabled ? 'ACTIVE' : 'PAUSED'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
