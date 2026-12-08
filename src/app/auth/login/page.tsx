'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, AlertCircle, CheckCircle2, Loader2, Phone, ShieldCheck } from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams?.get('next') || searchParams?.get('redirect') || '';

  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isPhoneValid = phone.length === 10;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || phone.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setLoading(true);
    setError('');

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
        const nextParam = nextUrl && nextUrl.startsWith('/') ? `&next=${encodeURIComponent(nextUrl)}` : '';
        router.push(`/auth/verify-otp?phone=${encodeURIComponent(formattedPhone)}${nextParam}`);
      } else {
        setError(data.error || data.detail || 'Failed to send OTP. Please try again.');
      }
    } catch {
      setError('A network error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell step={1}>
      <div className="space-y-2">
        <span className="text-[10px] uppercase tracking-[0.2em] text-[#2563EB] font-bold font-heading block">
          Customer Sign In
        </span>
        <h1 className="text-3xl font-[200] font-heading text-slate-900 tracking-tight">
          Welcome back to{' '}
          <span className="font-[500] text-[#2563EB]">Yetzo</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
          Enter your 10-digit mobile number to book services, track bookings, and manage your home schedule.
        </p>
      </div>

      {error && (
        <div className="bg-rose-50 text-rose-700 px-4 py-3 rounded-sm text-xs font-medium flex items-center gap-2.5 border border-rose-200">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-5">
        <div className="space-y-2">
          <label
            htmlFor="customer-login-phone"
            className="flex items-center justify-between text-[11px] font-heading uppercase tracking-wider text-slate-700 font-semibold"
          >
            <span>Mobile Number</span>
            {isPhoneValid && (
              <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 font-semibold normal-case">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                Valid number
              </span>
            )}
          </label>

          <div className="flex items-center rounded-sm bg-slate-50/80 border border-slate-200 focus-within:bg-white focus-within:border-[#2563EB] focus-within:ring-4 focus-within:ring-blue-500/10 transition-all overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3.5 border-r border-slate-200 bg-white text-slate-700 text-xs font-heading font-semibold shrink-0">
              <Phone className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>+91</span>
            </div>
            <input
              id="customer-login-phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              maxLength={10}
              value={phone}
              onChange={(e) => {
                setError('');
                setPhone(e.target.value.replace(/\D/g, ''));
              }}
              className="w-full bg-transparent px-4 py-3.5 text-sm sm:text-base font-heading font-semibold tracking-wider text-slate-900 placeholder:text-slate-400 placeholder:font-normal focus:outline-none"
              placeholder="98765 43210"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !isPhoneValid}
          className="w-full h-12 rounded-sm bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-45 text-white font-heading font-semibold text-xs uppercase tracking-[0.14em] shadow-lg shadow-blue-600/20 transition-all active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Sending Verification Code...</span>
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
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>
            New to Yetzo?{' '}
            <Link href="/auth/register" className="text-[#2563EB] hover:underline font-semibold">
              Create account
            </Link>
          </span>
          <Link href="/auth/account-recovery" className="text-slate-400 hover:text-slate-700 transition">
            Need help?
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

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center text-slate-500 text-xs font-heading tracking-wider">
          Loading sign-in...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
