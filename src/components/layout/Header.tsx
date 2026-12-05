"use client"
import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { MapPin, ChevronDown, Zap, User, LogOut, Menu, X, Layers, Grid, Calendar, Briefcase } from "lucide-react"
import { useLocationStore } from "@/store/useLocationStore"

export function Header() {
  const router = useRouter()
  const pathname = usePathname() || "/"
  const [isScrolled, setIsScrolled] = React.useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false)
  const { selectedCity, fetchCities, openLocationModal } = useLocationStore()
  const [userLoggedIn, setUserLoggedIn] = React.useState(false)

  React.useEffect(() => {
    setMobileMenuOpen(false)
  }, [pathname])

  React.useEffect(() => {
    fetchCities()
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }
    window.addEventListener("scroll", handleScroll)

    const checkAuth = async (evt?: Event) => {
      const customEvt = evt as CustomEvent<{ loggedIn?: boolean }> | undefined;
      if (customEvt?.detail && typeof customEvt.detail.loggedIn === 'boolean') {
        setUserLoggedIn(customEvt.detail.loggedIn);
        return;
      }
      if (typeof window !== "undefined" && localStorage.getItem("access_token")) {
        setUserLoggedIn(true);
        return;
      }
      try {
        const res = await fetch('/api/auth/ws-token', { credentials: 'include' });
        setUserLoggedIn(res.ok);
      } catch {
        setUserLoggedIn(false);
      }
    }
    checkAuth()
    window.addEventListener("storage", checkAuth)
    window.addEventListener("auth-state-changed", checkAuth)

    return () => {
      window.removeEventListener("scroll", handleScroll)
      window.removeEventListener("storage", checkAuth)
      window.removeEventListener("auth-state-changed", checkAuth)
    }
  }, [fetchCities])

  const handleLogout = async () => {
    localStorage.removeItem("access_token")
    localStorage.removeItem("refresh_token")
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => null)
    setUserLoggedIn(false)
    setMobileMenuOpen(false)
    window.dispatchEvent(new CustomEvent('auth-state-changed', { detail: { loggedIn: false } }))
    router.replace("/")
    router.refresh()
  }

  const navItems = [
    { href: "/instant-dispatch", label: "Instant 15m Dispatch", icon: Zap },
    { href: "/task-stacking", label: "Task Stacking", icon: Layers },
    { href: "/services", label: "All Services", icon: Grid },
    { href: "/customer/booking/schedule", label: "Daily Maid Pass", icon: Calendar },
    { href: "/professional/pro/register", label: "Become a Partner", icon: Briefcase },
  ]

  return (
    <header className={`sticky top-0 z-50 transition-all duration-200 bg-white/95 backdrop-blur-md ${isScrolled ? 'border-b border-slate-200 shadow-[0_2px_12px_rgba(0,0,0,0.04)]' : 'border-b border-slate-200/80'}`}>
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-[68px] flex items-center justify-between gap-2">
        {/* Left: Brand & City Selector */}
        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          <Link href="/" className="flex items-center gap-2 group shrink-0">
            <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden shadow-sm border border-slate-200 flex-shrink-0">
              <Image
                src="/logo.jpg"
                alt="Yetzo Logo"
                fill
                className="object-cover"
                priority
              />
            </div>
            <div className="flex flex-col">
              <span className="font-heading font-[300] tracking-[0.14em] sm:tracking-[0.16em] text-lg sm:text-xl text-slate-900 uppercase">
                YETZO
              </span>
              <span className="hidden sm:block text-[9px] uppercase tracking-widest text-[#2563EB] font-bold -mt-1 font-body">
                INSTANT 15-MIN FLEET
              </span>
            </div>
          </Link>

          {/* Location Pill */}
          <button
            type="button"
            onClick={() => openLocationModal()}
            className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50/80 hover:bg-slate-100/70 text-left transition group shadow-sm min-w-0 max-w-[175px] sm:max-w-[235px]"
          >
            <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-[10px] sm:text-[11px] shrink-0 font-heading">
              15m
            </div>
            <div className="flex flex-col min-w-0 pr-0.5">
              <div className="hidden sm:flex items-center gap-1">
                <span className="text-[11px] font-black text-slate-900 tracking-tight truncate font-heading">
                  Instant Dispatch in 15 Mins
                </span>
                <ChevronDown className="w-3 h-3 text-slate-400 group-hover:text-slate-600 transition shrink-0" />
              </div>
              <p className="text-[11px] sm:text-[10px] text-slate-700 sm:text-slate-500 font-medium truncate">
                {selectedCity ? `${selectedCity}, India` : 'Set location'}
              </p>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-3.5 xl:gap-5 text-xs font-medium text-slate-700 font-body ml-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`transition flex items-center gap-1 whitespace-nowrap ${
                    isActive ? 'text-[#2563EB] font-semibold' : 'hover:text-[#2563EB]'
                  }`}
                >
                  {item.href === "/instant-dispatch" && <Zap className="w-3.5 h-3.5 text-[#2563EB]" />}
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>
        </div>

        {/* Right: Actions + Mobile Drawer Toggle */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {userLoggedIn ? (
            <div className="flex items-center gap-2">
              <Link
                href="/customer/bookings"
                className="text-xs font-medium text-slate-700 hover:text-slate-900 px-3 py-1.5 transition hidden sm:flex items-center gap-1.5 border border-slate-200 rounded-sm hover:bg-slate-50"
              >
                <User className="w-3.5 h-3.5 text-slate-500" />
                <span>My Bookings</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="p-2 border border-slate-200 rounded-sm hover:bg-rose-50 hover:text-rose-600 text-slate-500 transition hidden sm:inline-flex"
                title="Log Out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <Link
              href="/auth/login"
              className="text-xs font-medium text-slate-700 hover:text-slate-900 px-3 py-2 transition hidden sm:flex items-center gap-1.5 hover:bg-slate-50 rounded-sm"
            >
              <User className="w-3.5 h-3.5 text-slate-500" />
              <span>Login</span>
            </Link>
          )}

          <Link
            href="/customer/booking"
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-2.5 sm:px-3.5 py-2 rounded-sm text-[11px] sm:text-xs font-semibold tracking-wide transition shadow-sm flex items-center gap-1.5 sm:gap-2 font-heading uppercase whitespace-nowrap"
          >
            <span className="w-2 h-2 rounded-full bg-white/90 animate-ping hidden sm:inline-block"></span>
            <span className="hidden xs:inline sm:inline">Book Instant Help</span>
            <span className="xs:hidden sm:hidden">Book Now</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            className="lg:hidden p-2 rounded-sm border border-slate-200 text-slate-700 hover:bg-slate-50 transition"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 shadow-lg">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm font-medium transition ${
                  isActive ? 'bg-blue-50 text-[#2563EB] font-semibold' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4 text-[#2563EB]" />
                <span>{item.label}</span>
              </Link>
            )
          })}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false)
              openLocationModal()
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm font-medium text-slate-700 hover:bg-slate-50 transition text-left"
          >
            <MapPin className="w-4 h-4 text-[#2563EB]" />
            <span>City: {selectedCity || 'Select Location'}</span>
          </button>
          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            {userLoggedIn ? (
              <>
                <Link
                  href="/customer/bookings"
                  className="flex items-center gap-2 px-3 py-2.5 rounded-sm text-sm font-medium text-slate-800 bg-slate-50"
                >
                  <User className="w-4 h-4 text-[#2563EB]" />
                  <span>My Bookings</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-sm text-sm font-medium text-rose-600 hover:bg-rose-50 text-left"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out</span>
                </button>
              </>
            ) : (
              <Link
                href="/auth/login"
                className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-sm text-sm font-semibold text-white bg-slate-900"
              >
                <User className="w-4 h-4" />
                <span>Customer Login</span>
              </Link>
            )}
            <Link
              href="/professional/pro/register"
              className="flex items-center justify-center px-3 py-2 rounded-sm text-xs font-semibold text-[#2563EB] border border-blue-200 bg-blue-50/50"
            >
              Register as Service Partner
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
