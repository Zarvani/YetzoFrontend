'use client';

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Briefcase,
  CalendarDays,
  Clock,
  IndianRupee,
  Wallet,
  Award,
  FileText,
  Star,
  LifeBuoy,
  Settings,
  Bell,
  Menu,
  X
} from "lucide-react"
import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"

const PUBLIC_PRO_ROUTES = [
  '/professional/pro/register',
  '/professional/pro/login',
  '/professional/pro/otp',
  '/professional/pro/onboarding',
];

export default function ProfessionalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '';
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  React.useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  if (PUBLIC_PRO_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`))) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    );
  }

  const navContent = (
    <nav className="flex-1 px-4 space-y-1 pb-8">
      <Link href="/professional/pro" className={`flex items-center gap-3 px-3 py-2.5 rounded-[8px] font-medium transition-colors ${pathname === '/professional/pro' ? 'bg-[#1E293B] text-white' : 'hover:bg-[#1E293B] hover:text-white'}`}>
        <LayoutDashboard className="h-5 w-5 text-[#2563EB]" /> Dashboard
      </Link>
      <Link href="/professional/pro/jobs" className={`flex items-center gap-3 px-3 py-2.5 rounded-[8px] font-medium transition-colors ${pathname.startsWith('/professional/pro/jobs') ? 'bg-[#1E293B] text-white' : 'hover:bg-[#1E293B] hover:text-white'}`}>
        <Briefcase className="h-5 w-5" /> Jobs
      </Link>
      <Link href="/professional/pro/calendar" className={`flex items-center gap-3 px-3 py-2.5 rounded-[8px] font-medium transition-colors ${pathname.startsWith('/professional/pro/calendar') ? 'bg-[#1E293B] text-white' : 'hover:bg-[#1E293B] hover:text-white'}`}>
        <CalendarDays className="h-5 w-5" /> Calendar
      </Link>
      <Link href="/professional/pro/availability" className={`flex items-center gap-3 px-3 py-2.5 rounded-[8px] font-medium transition-colors ${pathname.startsWith('/professional/pro/availability') ? 'bg-[#1E293B] text-white' : 'hover:bg-[#1E293B] hover:text-white'}`}>
        <Clock className="h-5 w-5" /> Availability
      </Link>

      <div className="pt-4 mt-4 border-t border-slate-800/50 mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">Finance</div>

      <Link href="/professional/pro/earnings" className={`flex items-center gap-3 px-3 py-2.5 rounded-[8px] font-medium transition-colors ${pathname.startsWith('/professional/pro/earnings') ? 'bg-[#1E293B] text-white' : 'hover:bg-[#1E293B] hover:text-white'}`}>
        <IndianRupee className="h-5 w-5" /> Earnings
      </Link>
      <Link href="/professional/pro/payouts" className={`flex items-center gap-3 px-3 py-2.5 rounded-[8px] font-medium transition-colors ${pathname.startsWith('/professional/pro/payouts') ? 'bg-[#1E293B] text-white' : 'hover:bg-[#1E293B] hover:text-white'}`}>
        <Wallet className="h-5 w-5" /> Payouts
      </Link>

      <div className="pt-4 mt-4 border-t border-slate-800/50 mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">Profile</div>

      <Link href="/professional/pro/training" className={`flex items-center gap-3 px-3 py-2.5 rounded-[8px] font-medium transition-colors ${pathname.startsWith('/professional/pro/training') ? 'bg-[#1E293B] text-white' : 'hover:bg-[#1E293B] hover:text-white'}`}>
        <Award className="h-5 w-5" /> Training
      </Link>
      <Link href="/professional/pro/documents" className={`flex items-center gap-3 px-3 py-2.5 rounded-[8px] font-medium transition-colors ${pathname.startsWith('/professional/pro/documents') ? 'bg-[#1E293B] text-white' : 'hover:bg-[#1E293B] hover:text-white'}`}>
        <FileText className="h-5 w-5" /> Documents
      </Link>
      <Link href="/professional/pro/reviews" className={`flex items-center gap-3 px-3 py-2.5 rounded-[8px] font-medium transition-colors ${pathname.startsWith('/professional/pro/reviews') ? 'bg-[#1E293B] text-white' : 'hover:bg-[#1E293B] hover:text-white'}`}>
        <Star className="h-5 w-5" /> Reviews
      </Link>

      <div className="pt-4 mt-4 border-t border-slate-800/50 mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">System</div>

      <Link href="/professional/pro/support" className={`flex items-center gap-3 px-3 py-2.5 rounded-[8px] font-medium transition-colors ${pathname.startsWith('/professional/pro/support') ? 'bg-[#1E293B] text-white' : 'hover:bg-[#1E293B] hover:text-white'}`}>
        <LifeBuoy className="h-5 w-5" /> Support
      </Link>
      <Link href="/professional/pro/settings" className={`flex items-center gap-3 px-3 py-2.5 rounded-[8px] font-medium transition-colors ${pathname.startsWith('/professional/pro/settings') ? 'bg-[#1E293B] text-white' : 'hover:bg-[#1E293B] hover:text-white'}`}>
        <Settings className="h-5 w-5" /> Settings
      </Link>
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      {/* Desktop Sidebar */}
      <aside className="w-[260px] bg-[#0F172A] text-slate-300 flex-shrink-0 hidden md:flex flex-col h-screen sticky top-0 overflow-y-auto custom-scrollbar">
        <div className="p-6 border-b border-slate-800/50 mb-4">
          <Link href="/professional/pro" className="flex items-center gap-2">
            <span className="text-[22px] font-bold text-white tracking-tight">YETZO <span className="text-[#2563EB]">PRO</span></span>
          </Link>
        </div>
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-slate-900/60" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative z-10 w-[260px] max-w-[80vw] bg-[#0F172A] text-slate-300 flex flex-col h-full overflow-y-auto">
            <div className="p-5 border-b border-slate-800/50 mb-3 flex items-center justify-between">
              <Link href="/professional/pro" className="text-[20px] font-bold text-white tracking-tight">
                YETZO <span className="text-[#2563EB]">PRO</span>
              </Link>
              <button type="button" onClick={() => setMobileMenuOpen(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Area */}
      <main className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Header */}
        <header className="bg-white border-b border-[#E2E8F0] h-[64px] sm:h-[72px] flex items-center justify-between px-4 sm:px-6 lg:px-8 shrink-0 sticky top-0 z-40">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open partner navigation"
              className="md:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#16A34A] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#16A34A]"></span>
              </span>
              <span className="text-xs sm:text-[14px] font-bold text-[#0F172A] truncate">Online & Accepting Jobs</span>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-6 shrink-0">
            <Link href="/professional/pro/notifications" className="relative text-[#64748B] hover:text-[#0F172A] transition-colors">
              <Bell className="h-5 w-5" />
            </Link>
            <div className="flex items-center gap-2.5 sm:gap-3 border-l border-[#E2E8F0] pl-3 sm:pl-6">
              <div className="text-right hidden sm:block">
                <p className="text-[14px] font-bold text-[#0F172A]">Partner Portal</p>
                <p className="text-[12px] text-[#64748B]">Verified Pro</p>
              </div>
              <div className="h-9 w-9 rounded-full overflow-hidden border border-[#E2E8F0]">
                <img src="/images/ac-service.jpg" alt="Profile" className="h-full w-full object-cover" />
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  )
}
