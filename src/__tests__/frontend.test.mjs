import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { apiClient, extractList } from '../lib/apiClient.ts';
import { useBookingStore } from '../store/useBookingStore.ts';

test('extractList supports DRF pagination, wrapped data, nested data.results, and plain arrays', () => {
  assert.deepEqual(extractList([{ id: '1' }]), [{ id: '1' }]);
  assert.deepEqual(extractList({ results: [{ id: '2' }] }), [{ id: '2' }]);
  assert.deepEqual(extractList({ data: [{ id: '3' }] }), [{ id: '3' }]);
  assert.deepEqual(extractList({ data: { results: [{ id: '4' }] } }), [{ id: '4' }]);
  assert.deepEqual(extractList(null), []);
  assert.deepEqual(extractList({}), []);
});

test('apiClient normalizes /api/v1 and /v1 prefixes without double prefixing', async () => {
  const originalFetch = globalThis.fetch;
  const calledUrls = [];

  globalThis.fetch = async (input) => {
    calledUrls.push(String(input));
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  };

  try {
    await apiClient('/api/v1/services/');
    await apiClient('/v1/categories/');
    await apiClient('bookings/');

    assert.equal(calledUrls.length, 3);
    assert.ok(calledUrls[0].endsWith('/api/v1/services/'));
    assert.ok(calledUrls[1].endsWith('/api/v1/categories/'));
    assert.ok(calledUrls[2].endsWith('/api/v1/bookings/'));
    assert.ok(!calledUrls[0].includes('/api/v1/api/v1'));
    assert.ok(!calledUrls[1].includes('/api/v1/v1/'));
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('useBookingStore calculates INR totals without /100 bug and applies 10% stacking + ₹49 platform fee', () => {
  const store = useBookingStore.getState();
  store.resetBooking();

  // Single AC Repair service priced at ₹1,999 must stay ₹1,999 (never divided by 100!)
  store.setService({
    id: 'srv-ac',
    name: 'AC Repair',
    pricing_rules: [{ id: 'pr-1', base_price: 1999 }],
  });

  const single = useBookingStore.getState().getPricing();
  assert.equal(single.subtotal, 1999);
  assert.equal(single.discount, 0);
  assert.equal(single.taxes, Math.round(1999 * 0.18));
  assert.equal(single.platformFee, 49);
  assert.equal(single.totalAmount, 1999 + Math.round(1999 * 0.18) + 49);

  // Adding second service activates 10% stacking discount
  store.setAdditionalServices([
    {
      id: 'srv-clean',
      name: 'Kitchen Cleaning',
      pricing_rules: [{ id: 'pr-2', base_price: 501 }],
    },
  ]);

  const stacked = useBookingStore.getState().getPricing();
  assert.equal(stacked.subtotal, 2500);
  assert.equal(stacked.discount, 250);
  assert.equal(stacked.taxableAmount, 2250);
  assert.equal(stacked.taxes, Math.round(2250 * 0.18));
  assert.equal(stacked.platformFee, 49);

  store.resetBooking();
});

test('auth flows no longer reference legacy 4-digit OTPs or silent error redirects to /success', () => {
  const frontendRoot = join(import.meta.dirname, '..');
  const authModalSrc = readFileSync(join(frontendRoot, 'components/auth/AuthModal.tsx'), 'utf8');
  const paymentPageSrc = readFileSync(join(frontendRoot, 'app/customer/booking/payment/page.tsx'), 'utf8');
  const trackPageSrc = readFileSync(join(frontendRoot, 'app/customer/bookings/[id]/track/page.tsx'), 'utf8');

  assert.ok(!authModalSrc.includes('/v1/auth/login/'));
  assert.ok(!authModalSrc.includes('/v1/auth/verify_otp/'));
  assert.ok(authModalSrc.includes('/api/auth/login'));

  assert.ok(!paymentPageSrc.includes('rzp_test_placeholder'));
  assert.ok(!paymentPageSrc.includes("gatewayErr"));
  assert.ok(paymentPageSrc.includes("payment.failed"));

  assert.ok(!trackPageSrc.includes("'4829'"));
  assert.ok(!trackPageSrc.includes("9999999999"));
});

test('admin settings and feature flags pages persist via backend API without localStorage mocks', () => {
  const frontendRoot = join(import.meta.dirname, '..');
  const settingsSrc = readFileSync(join(frontendRoot, 'app/admin/settings/page.tsx'), 'utf8');
  const flagsSrc = readFileSync(join(frontendRoot, 'app/admin/feature-flags/page.tsx'), 'utf8');

  assert.ok(!settingsSrc.includes('localStorage'));
  assert.ok(settingsSrc.includes('/admin-core/settings/'));
  assert.ok(!flagsSrc.includes('localStorage'));
  assert.ok(flagsSrc.includes('/admin-core/feature-flags/'));
});
