'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, CheckCircle2, Loader2, RefreshCw, ShieldCheck } from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';

function VerifyOtpContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const phone = searchParams?.get('phone') || '';

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [resendMessage, setResendMessage] = useState('');
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const formatPhone = (raw: string) => {
    const digits = raw.replace(/\D/g, '');
    const clean10 = digits.length > 10 && digits.startsWith('91') ? digits.slice(-10) : digits;
    return `+91${clean10}`;
  };

  useEffect(() => {
    if (!phone) {
      router.replace('/auth/login');
    } else {
      inputRefs.current[0]?.focus();
    }
  }, [phone, router]);

  const handleChange = (index: number, value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (!cleaned) {
      const next = [...otp];
      next[index] = '';
      setOtp(next);
      return;
    }

    const newOtp = [...otp];
    newOtp[index] = cleaned[0];
    setOtp(newOtp);
    setError('');

    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const digits = pasted.split('');
    const filled = Array.from({ length: 6 }, (_, i) => digits[i] || '');
    setOtp(filled);
    setError('');
    const focusIdx = Math.min(pasted.length, 5);
    inputRefs.current[focusIdx]?.focus();
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && otp[index] === '' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const otpValue = otp.join('');
    if (otpValue.length < 6) {
      setError('Please enter the complete 6-digit OTP.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ phone_number: formatPhone(phone), otp: otpValue }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        window.dispatchEvent(new CustomEvent('auth-state-changed', { detail: { loggedIn: true } }));
        const rawRole = data.user?.role;
        const roleName = (typeof rawRole === 'string' ? rawRole : rawRole?.name || 'CUSTOMER').toUpperCase();
        const nextUrl = searchParams?.get('next') || searchParams?.get('redirect');
        if (nextUrl && nextUrl.startsWith('/')) {
          router.push(nextUrl);
          return;
        }

        if (roleName === 'PROFESSIONAL' || roleName === 'PARTNER') {
          router.push('/professional/pro');
        } else if (['ADMIN', 'SUPER_ADMIN', 'KYC_MANAGER', 'FINANCE'].includes(roleName)) {
          router.push('/admin');
        } else if (['DISPATCHER', 'OPS', 'OPERATIONS_MANAGER', 'SUPPORT', 'CUSTOMER_SUPPORT'].includes(roleName)) {
          router.push('/operations/ops');
        } else {
          router.push('/customer/home');
        }
      } else {
        setError(data.error || data.detail || 'Invalid OTP. Please try again.');
      }
    } catch {
      setError('A network error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resending || !phone) return;
    setResending(true);
    setError('');
    setResendMessage('');
    try {
      const res = await fetch('/api/proxy/v1/auth/otp/send/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone_number: formatPhone(phone) }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setResendMessage('A new 6-digit OTP has been sent.');
      } else {
        setError(data.error || data.detail || 'Failed to resend OTP.');
      }
    } catch {
      setError('Network error while resending OTP.');
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthShell step={2} backHref="/auth/login" backLabel="Change Number">
      <div className="space-y-2">
        <span className="text-[10px] uppercase tracking-[0.2em] text-[#2563EB] font-bold font-heading block">
          2-Step Verification
        </span>
        <h1 className="text-3xl font-[200] font-heading text-slate-900 tracking-tight">
          Verify your <span className="font-[500] text-[#2563EB]">6-digit code</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
          Sent via SMS to{' '}
          <span className="text-slate-900 font-semibold font-heading">
            {phone.startsWith('+') ? phone : `+91 ${phone}`}
          </span>
        </p>
      </div>

      {resendMessage && (
        <div className="bg-emerald-50 text-emerald-800 px-4 py-3 rounded-sm text-xs font-medium flex items-center gap-2 border border-emerald-200">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{resendMessage}</span>
        </div>
      )}

      {error && (
        <div className="bg-rose-50 text-rose-700 px-4 py-3 rounded-sm text-xs font-medium flex items-center gap-2 border border-rose-200">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleVerify} className="space-y-6">
        <div className="grid grid-cols-6 gap-2 sm:gap-2.5">
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={(el) => {
                inputRefs.current[i] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onPaste={handlePaste}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              className="w-full h-13 sm:h-14 text-center text-xl sm:text-2xl font-heading font-semibold text-slate-900 bg-slate-50/80 border border-slate-200 rounded-sm focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-4 focus:ring-blue-500/10 transition-all"
            />
          ))}
        </div>

        <button
          type="submit"
          disabled={loading || otp.join('').length < 6}
          className="w-full h-12 rounded-sm bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-45 text-white font-heading font-semibold text-xs uppercase tracking-[0.14em] shadow-lg shadow-blue-600/20 transition-all active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Verifying Session...</span>
            </>
          ) : (
            <>
              <ShieldCheck className="w-4 h-4" />
              <span>Verify &amp; Sign In</span>
            </>
          )}
        </button>
      </form>

      <div className="pt-5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <button
          type="button"
          onClick={handleResend}
          disabled={resending}
          className="inline-flex items-center gap-1.5 text-[#2563EB] hover:underline font-semibold disabled:opacity-50 transition cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
          <span>{resending ? 'Resending...' : 'Resend 6-digit OTP'}</span>
        </button>
        <Link href="/auth/login" className="text-slate-500 hover:text-slate-900 transition">
          Wrong number?
        </Link>
      </div>
    </AuthShell>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center text-slate-500 text-xs font-heading tracking-wider">
          Loading verification...
        </div>
      }
    >
      <VerifyOtpContent />
    </Suspense>
  );
}
