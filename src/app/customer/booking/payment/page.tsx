'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, ShieldCheck, CreditCard, Wallet, 
  CheckCircle2, AlertCircle, Lock, Zap, Clock, Tag, Loader2 
} from 'lucide-react';
import { BookingStepper } from '@/components/booking/BookingStepper';
import { BookingSummary } from '@/components/booking/BookingSummary';
import { YetzoLoader } from '@/components/ui/YetzoLoader';
import { useBookingStore } from '@/store/useBookingStore';
import { apiClient } from '@/lib/apiClient';
import { CreateBookingPayload, Booking } from '@/types/booking';

import type { RazorpayFailureResponse, RazorpaySuccessResponse } from '@/types/razorpay';

export default function BookingPaymentPage() {
  const router = useRouter();
  const { 
    service, additionalServices, address, isInstant, 
    isYetzoVerified, scheduledDate, scheduledTime, 
    scheduledSlotLabel, appliedCoupon, answers, addons,
    getPricing, setCurrentBooking 
  } = useBookingStore();

  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'CARD' | 'NET_BANKING' | 'COD'>('UPI');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pricing = getPricing();

  // Load Razorpay Checkout Script safely
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  const handlePlaceOrderAndPay = async () => {
    if (!service) {
      alert('Please select a service first.');
      router.push('/customer/booking');
      return;
    }

    if (!address) {
      alert('Please select a service address.');
      router.push('/customer/booking/address');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const bookingPayload: CreateBookingPayload = {
        service_id: service.id,
        address_id: address.id,
        is_instant: isInstant,
        is_verified_session: isYetzoVerified,
        scheduled_date: isInstant ? undefined : scheduledDate,
        scheduled_time: isInstant ? undefined : scheduledTime,
        addons: addons?.length ? addons : undefined,
        coupon_code: appliedCoupon?.code || undefined,
        items: [
          {
            id: service.id,
            service_id: service.id,
            name: service.name,
            quantity: 1,
          },
          ...additionalServices.map((add) => ({
            id: add.id,
            service_id: add.id,
            name: add.name,
            quantity: 1,
          })),
        ],
        answers: Object.entries(answers).map(([qId, ans]) => ({
          question_id: qId,
          answer_text: Array.isArray(ans) ? ans.join(', ') : String(ans),
        })),
      };

      const bookingRes = await apiClient<{ data?: Booking; error?: string }>('bookings/', {
        method: 'POST',
        body: bookingPayload,
      });

      const bookingData: Booking = bookingRes?.data || (bookingRes as unknown as Booking);
      if (!bookingData?.id) {
        throw new Error(bookingRes?.error || 'Failed to initialize booking record.');
      }

      setCurrentBooking(bookingData);

      if (paymentMethod === 'COD') {
        await apiClient('payments/initiate/', {
          method: 'POST',
          body: {
            booking_id: bookingData.id,
            payment_method: 'COD',
          },
        });
        router.push(
          `/customer/booking/success?bookingId=${bookingData.id}&ref=${bookingData.booking_reference}&startOtp=${bookingData.start_otp || ''}`
        );
        return;
      }

      // Online Razorpay Payment Trigger
      if (typeof window === 'undefined' || !window.Razorpay) {
        setError('Payment gateway is still loading or blocked. Please refresh and retry payment.');
        return;
      }

      const initRes = await apiClient<{
        success?: boolean;
        error?: string;
        data?: {
          razorpay_key_id?: string;
          amount?: number;
          currency?: string;
          provider_order_id?: string;
        };
      }>('payments/initiate/', {
        method: 'POST',
        body: {
          booking_id: bookingData.id,
          payment_method: paymentMethod,
        },
      });

      const payData = initRes?.data;
      const razorpayKey = payData?.razorpay_key_id || process.env.NEXT_PUBLIC_RAZORPAY_KEY;
      if (!razorpayKey || !payData?.provider_order_id) {
        throw new Error(initRes?.error || 'Failed to initialize Razorpay payment order.');
      }

      const options: Record<string, unknown> = {
        key: razorpayKey,
        amount: payData.amount || pricing.totalAmount * 100,
        currency: payData.currency || 'INR',
        name: 'Yetzo Instant House Help',
        description: `Payment for ${bookingData.booking_reference}`,
        order_id: payData.provider_order_id,
        handler: async function (response: RazorpaySuccessResponse) {
          try {
            await apiClient('payments/verify/', {
              method: 'POST',
              body: {
                booking_id: bookingData.id,
                razorpay_order_id: response.razorpay_order_id || payData.provider_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
            });
            router.push(
              `/customer/booking/success?bookingId=${bookingData.id}&ref=${bookingData.booking_reference}&startOtp=${bookingData.start_otp || ''}&payId=${response.razorpay_payment_id}`
            );
          } catch (verifyErr: unknown) {
            setError(verifyErr instanceof Error ? verifyErr.message : 'Payment signature verification failed.');
            setLoading(false);
          }
        },
        modal: {
          ondismiss: function () {
            setError('Payment was cancelled before completion. You can retry payment anytime.');
            setLoading(false);
          },
        },
        theme: {
          color: '#2563EB',
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (failure: RazorpayFailureResponse) => {
        setError(failure?.error?.description || 'Payment failed. Please try another method.');
        setLoading(false);
      });
      rzp.open();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to complete order. Please verify details.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 font-body pb-16">
      <BookingStepper currentStep={4} />

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => router.push('/customer/booking/address')}
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Address</span>
        </button>

        <span className="text-[11px] font-semibold text-blue-800 bg-blue-50 px-2.5 py-1 rounded-sm border border-blue-200">
          Step 4 of 4 · Escrow Protection
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Payment Method & Details */}
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white border border-slate-200 rounded-md p-6 sm:p-8 shadow-[0_1px_3px_rgba(0,0,0,0.02)] space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <span className="text-[10px] uppercase tracking-[0.16em] text-blue-600 font-bold font-heading">
                Step 04 · Escrow Protected Checkout
              </span>
              <h1 className="text-2xl sm:text-3xl font-[300] font-heading text-slate-900 tracking-tight mt-1">
                Choose Payment Method
              </h1>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Your payment is held safely in escrow. Funds are released to the partner only after you provide your 4-digit Service Completion OTP.
              </p>
            </div>

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-sm text-xs text-rose-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Payment Options Grid (Crisp Corners) */}
            <div className="space-y-2.5">
              {[
                { id: 'UPI', label: 'UPI / Google Pay / PhonePe', icon: Zap, desc: 'Instant 0% transaction fee · Preferred' },
                { id: 'CARD', label: 'Credit / Debit Card', icon: CreditCard, desc: 'Visa, Mastercard, RuPay, Amex' },
                { id: 'COD', label: 'Pay After Service (Cash on Delivery)', icon: Wallet, desc: 'Pay partner directly once service is completed' },
              ].map((opt) => {
                const isSelected = paymentMethod === opt.id;
                const Icon = opt.icon;
                return (
                  <div
                    key={opt.id}
                    onClick={() => setPaymentMethod(opt.id as any)}
                    className={`p-3.5 rounded-sm border cursor-pointer transition flex items-center justify-between ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/40 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-sm ${isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold font-heading text-slate-900">{opt.label}</div>
                        <div className="text-[11px] text-slate-500">{opt.desc}</div>
                      </div>
                    </div>
                    <div className={`w-4 h-4 rounded-sm border flex items-center justify-center ${
                      isSelected ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300'
                    }`}>
                      {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Yetzo Guarantees Box */}
            <div className="p-4 bg-slate-50 rounded-sm border border-slate-200 space-y-1.5 text-xs text-slate-600">
              <div className="flex items-center gap-2 font-semibold font-heading text-slate-900">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                <span>Yetzo-Grade Security &amp; Service Guarantee</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Includes 100% police-verified partners, OTP-protected escrow release, and free rework if the visit is not 100% satisfactory.
              </p>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={handlePlaceOrderAndPay}
              className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium text-xs uppercase tracking-wider rounded-sm shadow-sm transition flex items-center justify-center gap-2 font-heading"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Securing Booking & Dispatching...</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>Confirm Booking & Hold Escrow (₹{pricing.totalAmount})</span>
                </>
              )}
            </button>

            {loading && (
              <YetzoLoader
                overlay
                text="Holding Escrow Payment & Alerting Fleet..."
                subtext="Locating verified 15-minute home professionals in your neighborhood"
              />
            )}
          </div>
        </div>

        {/* Right: Order Breakdown Widget */}
        <div className="lg:col-span-1">
          <BookingSummary
            bookingData={{
              service_name: service?.name || 'Selected Chores',
              subtotal: pricing.subtotal,
              discount: pricing.discount,
              taxes: pricing.taxes,
              total_amount: pricing.totalAmount,
            }}
          />
        </div>
      </div>
    </div>
  );
}

