'use client';
import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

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
    }
  }, [phone, router]);

  const handleChange = (index: number, value: string) => {
    if (value.length > 1) value = value[0];
    if (!/^\d*$/.test(value)) return;
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    
    // Auto focus next
    if (value !== '' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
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
      setError('Please enter the complete 6-digit OTP');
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

        // Redirect based on role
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
    <div className="min-h-screen bg-white flex flex-col font-sans">
      <header className="px-6 py-4 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white/80 backdrop-blur-md z-50">
         <div onClick={() => router.back()} className="cursor-pointer w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-700 hover:bg-slate-100">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"/></svg>
         </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h1 className="text-3xl font-black text-slate-900 mb-2">Verify OTP 🔒</h1>
            <p className="text-slate-500 font-medium">We&apos;ve sent a 6-digit verification code to <span className="text-slate-900 font-bold">{phone.startsWith('+') ? phone : `+91 ${phone}`}</span></p>
          </div>

          {resendMessage && (
            <div className="bg-emerald-50 text-emerald-700 p-4 rounded-2xl mb-6 text-sm font-bold border border-emerald-100">
              {resendMessage}
            </div>
          )}

          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-2xl mb-6 text-sm font-bold flex items-center gap-2 border border-red-100">
              <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"></path></svg>
              {error}
            </div>
          )}

          <form onSubmit={handleVerify} className="space-y-8">
            <div className="flex gap-2 sm:gap-3 justify-between">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={el => { inputRefs.current[i] = el; }}
                  type="text"
                  inputMode="numeric"
                  value={digit}
                  onChange={e => handleChange(i, e.target.value)}
                  onKeyDown={e => handleKeyDown(i, e)}
                  className="w-12 sm:w-14 h-14 sm:h-16 text-center text-2xl sm:text-3xl font-black text-slate-900 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
                />
              ))}
            </div>

            <button 
              type="submit" 
              disabled={loading || otp.join('').length < 6}
              className="w-full bg-slate-900 hover:bg-black text-white font-black py-4 rounded-2xl transition-all shadow-xl shadow-slate-900/10 active:scale-[0.98] disabled:opacity-70 flex justify-center items-center h-14"
            >
              {loading ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                'Verify & Proceed'
              )}
            </button>
          </form>
          
          <div className="mt-8 text-center text-sm font-medium text-slate-500">
            Didn&apos;t receive the code?{' '}
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="text-blue-600 font-bold hover:underline disabled:opacity-50"
            >
              {resending ? 'Sending...' : 'Resend OTP'}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500 font-semibold text-sm">Loading verification...</div>}>
      <VerifyOtpContent />
    </Suspense>
  );
}
