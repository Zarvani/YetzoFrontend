'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, ShieldCheck, Zap, Lock, Sparkles, CheckCircle2, Star } from 'lucide-react';

interface AuthShellProps {
  children: React.ReactNode;
  step?: 1 | 2;
  backHref?: string;
  backLabel?: string;
}

const TRUST_PILLARS = [
  {
    icon: ShieldCheck,
    title: '100% Police Verified',
    desc: 'Background-checked, trained specialists',
  },
  {
    icon: Zap,
    title: 'Arrival Within Minutes',
    desc: 'Hyper-local dispatch within 3km',
  },
  {
    icon: Lock,
    title: '30-Day Rework Cover',
    desc: 'Upfront flat rate card & warranty',
  },
];

/**
 * Full-width bright white editorial split-screen layout shared across
 * customer login, registration, and 6-digit OTP verification screens.
 */
export function AuthShell({
  children,
  step = 1,
  backHref = '/',
  backLabel = 'Back to Home',
}: AuthShellProps) {
  return (
    <div className="min-h-screen w-full bg-white text-slate-900 flex flex-col font-body">
      {/* Crisp Full-Width Top Navigation */}
      <header className="w-full px-4 sm:px-8 lg:px-12 py-3.5 border-b border-slate-200/80 bg-white/95 backdrop-blur-md sticky top-0 z-30">
        <div className="w-full flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative w-9 h-9 rounded-full overflow-hidden border border-slate-200 shadow-xs shrink-0">
              <Image src="/logo.jpg" alt="Yetzo" fill className="object-cover" priority />
            </div>
            <div className="flex flex-col">
              <span className="font-heading font-light tracking-[0.2em] text-lg text-slate-900 uppercase">
                Yetzo
              </span>
              <span className="text-[9px] uppercase tracking-[0.16em] text-[#2563EB] font-bold -mt-0.5">
                Instant Home Services
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3 sm:gap-5 text-xs font-heading">
            <Link
              href="/services"
              className="hidden sm:inline-flex text-slate-500 hover:text-slate-900 font-medium transition"
            >
              Browse Services
            </Link>
            <Link
              href="/partner"
              className="hidden sm:inline-flex text-slate-500 hover:text-slate-900 font-medium transition"
            >
              Become a Partner
            </Link>
            <Link
              href={backHref}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-medium transition"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>{backLabel}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Full-Width Edge-to-Edge Split Layout */}
      <main className="w-full flex-1 grid grid-cols-1 lg:grid-cols-12">
        {/* Left Column: Full-Height Bright Editorial Showcase */}
        <section className="hidden lg:flex lg:col-span-6 xl:col-span-7 bg-gradient-to-br from-[#F4F8FF] via-[#F9FBFF] to-white border-r border-slate-200/80 px-10 xl:px-16 py-12 flex-col justify-between relative overflow-hidden">
          {/* Subtle decorative light blueprint accents */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-blue-100/60 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-sky-100/60 blur-3xl"
          />

          <div className="relative z-10 space-y-6 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-sm bg-white border border-blue-200/80 shadow-2xs text-[#2563EB] text-[11px] font-heading font-semibold uppercase tracking-[0.14em]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>32 Categories · 103 Verified Services</span>
            </div>

            <div className="space-y-3">
              <h2 className="text-4xl xl:text-5xl font-[200] font-heading text-slate-900 tracking-tight leading-[1.12]">
                Trusted house help,{' '}
                <span className="font-[500] text-[#2563EB]">at your door in minutes.</span>
              </h2>
              <p className="text-sm xl:text-base text-slate-600 leading-relaxed max-w-xl">
                Book background-verified domestic helpers, home cooks, AC &amp; appliance technicians, and deep-cleaning specialists with transparent flat rates.
              </p>
            </div>

            {/* Hero Photography Card */}
            <div className="relative rounded-md overflow-hidden border border-slate-200/90 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.08)]">
              <div className="relative h-64 xl:h-72 w-full">
                <Image
                  src="/images/cleaning.jpg"
                  alt="Yetzo Verified Doorstep House Help Specialist"
                  fill
                  className="object-cover object-top"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/15 to-transparent" />

                <div className="absolute top-4 left-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-sm bg-white/95 backdrop-blur-xs shadow-xs text-[11px] font-heading font-semibold text-slate-900">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                  <span>Live Hyper-Local Fleet</span>
                </div>

                <div className="absolute top-4 right-4 inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-white/95 backdrop-blur-xs shadow-xs text-[11px] font-heading font-semibold text-slate-900">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  <span>SOP Certified</span>
                </div>

                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-heading uppercase tracking-[0.16em] text-sky-300 font-semibold">
                      Instant Cluster Dispatch
                    </p>
                    <p className="text-sm font-heading font-medium text-white">
                      Maid Help · Cooking · AC &amp; Deep Cleaning
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-[#2563EB] text-white text-[10px] font-heading font-semibold uppercase tracking-wider shrink-0">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Instant SLA</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom 3 Clean White Cards */}
          <div className="relative z-10 grid grid-cols-3 gap-3.5 mt-8 max-w-2xl">
            {TRUST_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white border border-slate-200/90 rounded-sm p-3.5 shadow-2xs"
                >
                  <div className="w-8 h-8 rounded-sm bg-blue-50 border border-blue-100 flex items-center justify-center mb-2.5">
                    <Icon className="w-4 h-4 text-[#2563EB]" />
                  </div>
                  <h3 className="text-xs font-heading font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Column: Clean White Auth Workspace */}
        <section className="lg:col-span-6 xl:col-span-5 bg-white flex items-center justify-center px-6 sm:px-12 lg:px-14 xl:px-20 py-10 sm:py-14">
          <div className="w-full max-w-md space-y-7">
            {/* Step Progress Indicator */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 text-[11px] font-heading uppercase tracking-[0.14em] text-slate-400">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-bold ${
                    step === 1
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  }`}
                >
                  {step === 1 ? '1' : '✓'}
                </span>
                <span className={step === 1 ? 'text-slate-900 font-semibold' : 'text-emerald-700 font-semibold'}>
                  Mobile
                </span>
                <span className="text-slate-300">—</span>
                <span
                  className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-bold ${
                    step === 2
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-slate-100 text-slate-400 border border-slate-200'
                  }`}
                >
                  2
                </span>
                <span className={step === 2 ? 'text-slate-900 font-semibold' : 'text-slate-400'}>
                  Verify OTP
                </span>
              </div>
              <span className="text-[#2563EB] font-semibold">Secure OTP</span>
            </div>

            {children}

            {/* Mobile-only compact trust footer */}
            <div className="pt-2 flex lg:hidden flex-wrap items-center justify-center gap-4 text-[11px] text-slate-500 font-heading border-t border-slate-100">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>Police Verified</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>Instant SLA</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>30-Day Rework</span>
              </span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
