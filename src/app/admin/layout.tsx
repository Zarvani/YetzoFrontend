'use client';

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import {
  BarChart3,
  Users,
  Briefcase,
  CreditCard,
  Tag,
  ShieldCheck,
  Settings,
  Bell,
  Activity,
  Map,
  Menu,
  X
} from "lucide-react"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '';
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  React.useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const navContent = (
    <nav className="flex-1 px-4 space-y-1 pb-8">
      <Link href="/admin" className={`flex items-center gap-3 px-3 py-2.5 rounded-[8px] font-medium transition-colors ${pathname === '/admin' ? 'bg-[#1E293B] text-white' : 'hover:bg-[#1E293B] hover:text-white'}`}>
        <BarChart3 className="h-5 w-5 text-[#06B6D4]" /> Dashboard
      </Link>

      <div className="pt-4 mt-4 border-t border-slate-800/50 mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">Live Ops</div>

      <Link href="/operations/ops/dispatch" className="flex items-center gap-3 px-3 py-2.5 hover:bg-[#1E293B] hover:text-white rounded-[8px] font-medium transition-colors">
        <Activity className="h-5 w-5" /> Live Dispatch
      </Link>
      <Link href="/admin/zones" className={`flex items-center gap-3 px-3 py-2.5 rounded-[8px] font-medium transition-colors ${pathname.startsWith('/admin/zones') ? 'bg-[#1E293B] text-white' : 'hover:bg-[#1E293B] hover:text-white'}`}>
        <Map className="h-5 w-5" /> Heatmap & Zones
      </Link>

      <div className="pt-4 mt-4 border-t border-slate-800/50 mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">Management</div>

      <Link href="/admin/bookings" className={`flex items-center gap-3 px-3 py-2.5 rounded-[8px] font-medium transition-colors ${pathname.startsWith('/admin/bookings') ? 'bg-[#1E293B] text-white' : 'hover:bg-[#1E293B] hover:text-white'}`}>
        <Briefcase className="h-5 w-5" /> Bookings
      </Link>
      <Link href="/operations/ops/professionals" className="flex items-center gap-3 px-3 py-2.5 hover:bg-[#1E293B] hover:text-white rounded-[8px] font-medium transition-colors">
        <Users className="h-5 w-5" /> Professionals
      </Link>
      <Link href="/admin/customers" className={`flex items-center gap-3 px-3 py-2.5 rounded-[8px] font-medium transition-colors ${pathname.startsWith('/admin/customers') ? 'bg-[#1E293B] text-white' : 'hover:bg-[#1E293B] hover:text-white'}`}>
        <Users className="h-5 w-5" /> Customers
      </Link>
      <Link href="/admin/services" className={`flex items-center gap-3 px-3 py-2.5 rounded-[8px] font-medium transition-colors ${pathname.startsWith('/admin/services') ? 'bg-[#1E293B] text-white' : 'hover:bg-[#1E293B] hover:text-white'}`}>
        <Tag className="h-5 w-5" /> Service Catalog
      </Link>
      <Link href="/admin/coupons" className={`flex items-center gap-3 px-3 py-2.5 rounded-[8px] font-medium transition-colors ${pathname.startsWith('/admin/coupons') ? 'bg-[#1E293B] text-white' : 'hover:bg-[#1E293B] hover:text-white'}`}>
        <Tag className="h-5 w-5" /> Coupons & Promos
      </Link>
      <Link href="/admin/payments" className={`flex items-center gap-3 px-3 py-2.5 rounded-[8px] font-medium transition-colors ${pathname.startsWith('/admin/payments') ? 'bg-[#1E293B] text-white' : 'hover:bg-[#1E293B] hover:text-white'}`}>
        <CreditCard className="h-5 w-5" /> Finance & Payouts
      </Link>

      <div className="pt-4 mt-4 border-t border-slate-800/50 mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">Security & System</div>

      <Link href="/admin/roles" className={`flex items-center gap-3 px-3 py-2.5 rounded-[8px] font-medium transition-colors ${pathname.startsWith('/admin/roles') ? 'bg-[#1E293B] text-white' : 'hover:bg-[#1E293B] hover:text-white'}`}>
        <ShieldCheck className="h-5 w-5" /> Roles & Perms
      </Link>
      <Link href="/admin/audit-logs" className={`flex items-center gap-3 px-3 py-2.5 rounded-[8px] font-medium transition-colors ${pathname.startsWith('/admin/audit-logs') ? 'bg-[#1E293B] text-white' : 'hover:bg-[#1E293B] hover:text-white'}`}>
        <ShieldCheck className="h-5 w-5" /> Audit Logs
      </Link>
      <Link href="/admin/feature-flags" className={`flex items-center gap-3 px-3 py-2.5 rounded-[8px] font-medium transition-colors ${pathname.startsWith('/admin/feature-flags') ? 'bg-[#1E293B] text-white' : 'hover:bg-[#1E293B] hover:text-white'}`}>
        <Activity className="h-5 w-5" /> Feature Flags
      </Link>
      <Link href="/admin/settings" className={`flex items-center gap-3 px-3 py-2.5 rounded-[8px] font-medium transition-colors ${pathname.startsWith('/admin/settings') ? 'bg-[#1E293B] text-white' : 'hover:bg-[#1E293B] hover:text-white'}`}>
        <Settings className="h-5 w-5" /> System Settings
      </Link>
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#F1F5F9] flex">
      {/* Desktop Sidebar */}
      <aside className="w-[260px] bg-[#0F172A] text-slate-300 flex-shrink-0 hidden md:flex flex-col h-screen sticky top-0 overflow-y-auto custom-scrollbar">
        <div className="p-5 border-b border-slate-800/50 mb-3 bg-[#0B1221] flex items-center gap-3">
          <div className="relative w-8 h-8 rounded-full overflow-hidden border border-slate-700 flex-shrink-0">
            <Image src="/logo.jpg" alt="Yetzo" fill className="object-cover" priority />
          </div>
          <Link href="/admin" className="flex items-center gap-1.5">
            <span className="text-[20px] font-bold text-white tracking-tight">YETZO <span className="text-[#38BDF8]">ADMIN</span></span>
          </Link>
        </div>
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-slate-900/60" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative z-10 w-[260px] max-w-[80vw] bg-[#0F172A] text-slate-300 flex flex-col h-full overflow-y-auto">
            <div className="p-5 border-b border-slate-800/50 mb-3 bg-[#0B1221] flex items-center justify-between">
              <Link href="/admin" className="flex items-center gap-2">
                <span className="text-[18px] font-bold text-white tracking-tight">YETZO <span className="text-[#38BDF8]">ADMIN</span></span>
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
      <main className="flex-1 flex flex-col min-w-0 min-h-screen bg-[#F1F5F9]">
        {/* Top Header */}
        <header className="bg-white border-b border-[#E2E8F0] h-[64px] sm:h-[72px] flex items-center justify-between px-4 sm:px-6 lg:px-8 shrink-0 sticky top-0 z-40">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open admin navigation"
              className="md:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="relative max-w-md w-full hidden lg:block">
              <input
                type="text"
                placeholder="Search bookings, users, or professionals (CMD+K)"
                className="w-full bg-[#F8FAFC] border border-[#E2E8F0] px-4 py-2 rounded-[8px] text-[14px] focus:outline-none focus:border-[#2563EB] transition-colors"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-6 shrink-0">
            <Link href="/admin/notifications" className="relative text-[#64748B] hover:text-[#0F172A] transition-colors">
              <Bell className="h-5 w-5" />
            </Link>
            <div className="flex items-center gap-2.5 sm:gap-3 border-l border-[#E2E8F0] pl-3 sm:pl-6">
              <div className="text-right hidden sm:block">
                <p className="text-[14px] font-bold text-[#0F172A]">Super Admin</p>
                <p className="text-[12px] text-[#64748B]">System Control</p>
              </div>
              <div className="h-9 w-9 rounded-[8px] bg-[#0F172A] text-white flex items-center justify-center text-[14px] font-bold">
                SA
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
