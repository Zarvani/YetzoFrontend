'use client';

import React, { useState } from 'react';
import { Bell, Send, CheckCircle2, AlertCircle, Users, Loader2 } from 'lucide-react';
import { apiClient } from '@/lib/apiClient';

export default function AdminNotificationsPage() {
  const [userId, setUserId] = useState('');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId.trim() || !title.trim() || !message.trim()) {
      setErrorMsg('Recipient user UUID, title, and message body are required.');
      return;
    }

    try {
      setSending(true);
      setErrorMsg(null);
      await apiClient('notifications/internal/send/', {
        method: 'POST',
        body: {
          user_id: userId.trim(),
          title: title.trim(),
          body: message.trim(),
          channel: 'PUSH',
        },
      });

      setSuccessMsg(`Push notification sent to user ${userId.trim()}.`);
      setTitle('');
      setMessage('');
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to dispatch notification.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <div className="flex items-center gap-2">
          <Bell className="w-6 h-6 text-[#2563EB]" />
          <h1 className="text-2xl font-black text-[#0F172A] tracking-tight">System Push Notification Console</h1>
        </div>
        <p className="text-xs text-slate-500 mt-1">Dispatch targeted operational alerts to a specific customer or partner account.</p>
      </div>

      {successMsg && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl text-xs text-blue-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
        <form onSubmit={handleBroadcast} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Recipient User ID (UUID)</label>
            <input
              type="text"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              placeholder="e.g. 550e8400-e29b-41d4-a716-446655440000"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-mono text-xs text-slate-900"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Notification Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Summer Monsoon Maintenance Alert"
              className="w-full p-3 rounded-xl border border-slate-300 font-semibold text-slate-900 focus:ring-2 focus:ring-[#2563EB]"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Message Body *</label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write broadcast message text..."
              className="w-full p-3 rounded-xl border border-slate-300 text-slate-900 focus:ring-2 focus:ring-[#2563EB]"
              required
            />
          </div>

          <button
            type="submit"
            disabled={sending || !title.trim()}
            className="w-full py-3.5 bg-slate-900 hover:bg-black text-white font-bold rounded-xl shadow transition text-xs flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {sending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Broadcasting to FCM / APNS...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Broadcast Push Notification</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
