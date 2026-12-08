'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, AlertCircle, Loader2, Phone, User, ShieldCheck } from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';

export default function CustomerSignupPage() {
  const router = useRouter();

  const [phone, setPhone] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || phone.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const digits = phone.replace(/\D/g, '');
      const clean10 = digits.length > 10 && digits.startsWith('91') ? digits.slice(-10) : digits;
      const formattedPhone = `+91${clean10}`;

      const res = await fetch('/api/proxy/v1/auth/otp/send/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone_number: formattedPhone }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        if (fullName.trim()) {
          localStorage.setItem('yetzo_pending_name', fullName.trim());
        }
        router.push(`/auth/verify-otp?phone=${encodeURIComponent(formattedPhone)}`);
      } else {
        setError(data.error || data.detail || 'Could not send verification OTP. Please check your number.');
      }
    } catch {
      setError('Network connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell step={1}>
      <div className="space-y-2">
        <span className="text-[10px] uppercase tracking-[0.2em] text-[#2563EB] font-bold font-heading block">
          Create Customer Account
        </span>
        <h1 className="text-3xl font-[200] font-heading text-slate-900 tracking-tight">
          Join <span className="font-[500] text-[#2563EB]">Yetzo</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
          Book police-verified helpers, cooks, AC technicians, and deep cleaners on demand.
        </p>
      </div>

      {error && (
        <div className="bg-rose-50 text-rose-700 px-4 py-3 rounded-sm text-xs font-medium flex items-center gap-2 border border-rose-200">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSignup} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="customer-signup-name"
            className="block text-[11px] font-heading uppercase tracking-wider text-slate-700 font-semibold"
          >
            Full Name <span className="text-slate-400 normal-case">(Optional)</span>
          </label>
          <div className="flex items-center rounded-sm bg-slate-50/80 border border-slate-200 focus-within:bg-white focus-within:border-[#2563EB] focus-within:ring-4 focus-within:ring-blue-500/10 transition-all overflow-hidden">
            <div className="px-3.5 py-3 text-slate-400">
              <User className="w-4 h-4 text-[#2563EB]" />
            </div>
            <input
              id="customer-signup-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Priya Sharma"
              className="w-full bg-transparent pr-4 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="customer-signup-phone"
            className="block text-[11px] font-heading uppercase tracking-wider text-slate-700 font-semibold"
          >
            Mobile Number *
          </label>
          <div className="flex items-center rounded-sm bg-slate-50/80 border border-slate-200 focus-within:bg-white focus-within:border-[#2563EB] focus-within:ring-4 focus-within:ring-blue-500/10 transition-all overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3.5 border-r border-slate-200 bg-white text-slate-700 text-xs font-heading font-semibold shrink-0">
              <Phone className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>+91</span>
            </div>
            <input
              id="customer-signup-phone"
              type="tel"
              inputMode="numeric"
              required
              maxLength={10}
              value={phone}
              onChange={(e) => {
                setError(null);
                setPhone(e.target.value.replace(/\D/g, ''));
              }}
              placeholder="98765 43210"
              className="w-full bg-transparent px-4 py-3.5 text-sm sm:text-base font-heading font-semibold tracking-wider text-slate-900 placeholder:text-slate-400 placeholder:font-normal focus:outline-none"
            />
          </div>
          <p className="text-[11px] text-slate-500">
            We&apos;ll send an instant 6-digit SMS OTP for passwordless registration.
          </p>
        </div>

        <button
          type="submit"
          disabled={loading || phone.length < 10}
          className="w-full h-12 rounded-sm bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-45 text-white font-heading font-semibold text-xs uppercase tracking-[0.14em] shadow-lg shadow-blue-600/20 transition-all active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Sending OTP...</span>
            </>
          ) : (
            <>
              <span>Continue with OTP</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="pt-5 border-t border-slate-100 space-y-3.5">
        <div className="text-xs text-slate-500 text-center">
          Already registered?{' '}
          <Link href="/auth/login" className="text-[#2563EB] hover:underline font-semibold">
            Sign in
          </Link>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-slate-500 bg-slate-50 border border-slate-200/80 rounded-sm px-3.5 py-2.5">
          <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0" />
          <span>
            By continuing, you agree to Yetzo&apos;s{' '}
            <Link href="/terms" className="text-slate-800 hover:text-[#2563EB] underline font-medium">
              Terms
            </Link>{' '}
            &amp;{' '}
            <Link href="/privacy" className="text-slate-800 hover:text-[#2563EB] underline font-medium">
              Privacy Policy
            </Link>.
          </span>
        </div>
      </div>
    </AuthShell>
  );
}
