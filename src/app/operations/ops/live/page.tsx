'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { LiveTrackingMap } from '@/components/tracking/LiveTrackingMap';
import { apiClient, extractList } from '@/lib/apiClient';

export default function OperationsLiveMapPage() {
  const [selectedCity, setSelectedCity] = useState('All Clusters');
  const [cities, setCities] = useState<string[]>([]);
  const [onlineProsCount, setOnlineProsCount] = useState(0);
  const [activeJobsCount, setActiveJobsCount] = useState(0);
  const [customerLoc, setCustomerLoc] = useState<{ lat: number; lng: number } | undefined>(undefined);
  const [proLoc, setProLoc] = useState<{ lat: number; lng: number } | undefined>(undefined);

  useEffect(() => {
    Promise.all([
      apiClient('professionals/').catch(() => []),
      apiClient('bookings/').catch(() => []),
      apiClient('locations/cities/').catch(() => []),
    ]).then(([prosRes, bookingsRes, citiesRes]) => {
      const pros = extractList<any>(prosRes);
      const bookings = extractList<any>(bookingsRes);
      const cityList = extractList<any>(citiesRes).map((c: any) => c.name).filter(Boolean);
      setCities(cityList);

      const onlinePros = pros.filter((p: any) => p.is_available);
      setOnlineProsCount(onlinePros.length);
      const activeBookings = bookings.filter((b: any) =>
        ['PENDING', 'MATCHING', 'ASSIGNED', 'ACCEPTED', 'EN_ROUTE', 'IN_PROGRESS'].includes(String(b.status || '').toUpperCase())
      );
      setActiveJobsCount(activeBookings.length);

      const locatedPro = onlinePros.find((p: any) => p.current_latitude && p.current_longitude)
        || pros.find((p: any) => p.current_latitude && p.current_longitude);
      if (locatedPro) {
        setProLoc({ lat: Number(locatedPro.current_latitude), lng: Number(locatedPro.current_longitude) });
      }
      const locatedBooking = activeBookings.find((b: any) => b.address?.latitude && b.address?.longitude);
      if (locatedBooking) {
        setCustomerLoc({ lat: Number(locatedBooking.address.latitude), lng: Number(locatedBooking.address.longitude) });
      }
    });
  }, []);

  return (
    <div className="h-screen flex flex-col bg-[#F8FAFC]">
      {/* Top Controls */}
      <header className="bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between z-10">
        <div className="flex items-center gap-4">
          <Link
            href="/operations/ops"
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900">Live Field Operations GPS Map</h1>
              <span className="flex items-center gap-1 text-[11px] font-bold text-blue-800 bg-blue-100 px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
                Live Telemetry
              </span>
            </div>
            <p className="text-xs text-slate-500">Tracking active partners & in-flight customer bookings</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="text-xs font-bold p-2 rounded-xl border border-slate-300 bg-white text-slate-800"
          >
            <option value="All Clusters">All Live Clusters</option>
            {cities.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </header>

      {/* Full-bleed Map */}
      <div className="flex-1 w-full relative">
        <LiveTrackingMap
          customerLocation={customerLoc}
          professionalLocation={proLoc}
        />

        {/* Floating Cluster Legend */}
        <div className="absolute bottom-6 left-6 z-20 bg-white/95 backdrop-blur-md border border-slate-200 p-4 rounded-2xl shadow-xl space-y-2 text-xs">
          <span className="font-bold text-slate-900 block mb-1">Active Cluster Telemetry</span>
          <div className="flex items-center gap-2 text-slate-600">
            <span className="w-3 h-3 rounded-full bg-blue-600" />
            <span>{onlineProsCount} Pros Online &amp; Available</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600">
            <span className="w-3 h-3 rounded-full bg-amber-500" />
            <span>{activeJobsCount} Active Bookings In Flight</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600">
            <span className="w-3 h-3 rounded-full bg-blue-600" />
            <span>12 In-Progress Service Sessions</span>
          </div>
        </div>
      </div>
    </div>
  );
}
