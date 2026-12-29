/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { stayNestApi } from '../lib/api';
import { loadRazorpayScript } from '../lib/razorpay';
import { useDormstelStore } from '../store/dormstelStore';

export interface PaymentGatewayRequest {
  bookingRef: string; roomName: string; amountInInr: number; guestName: string; guestEmail: string; guestPhone: string;
  onSuccess: (methodLabel: string, paymentId: string) => void; onDismiss?: () => void;
}
const PaymentContext = createContext<{ openPaymentGateway: (request: PaymentGatewayRequest) => void }>({ openPaymentGateway: () => {} });
export const usePaymentGateway = () => useContext(PaymentContext);

export function PaymentGatewayProvider({ children }: { children: React.ReactNode }) {
  const { state, refreshData } = useDormstelStore();
  const [request, setRequest] = useState<PaymentGatewayRequest | null>(null);
  const [phase, setPhaseState] = useState<'loading' | 'checkout' | 'verifying' | 'error'>('loading');
  const phaseRef = useRef(phase);
  const setPhase = useCallback((value: typeof phase) => { phaseRef.current = value; setPhaseState(value); }, []);
  const [error, setError] = useState('');
  const dialog = useRef<HTMLDivElement>(null);
  const generation = useRef(0);
  const close = useCallback(() => { if (phaseRef.current === 'verifying') return; generation.current++; setRequest(null); }, []);
  useEffect(() => {
    if (!request) return;
    const previous = document.activeElement as HTMLElement | null;
    const oldOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const frame = window.requestAnimationFrame(() => dialog.current?.focus());
    const onKey = (event: KeyboardEvent) => {
      if (phaseRef.current === 'checkout') return;
      if (event.key === 'Escape') close();
      if (event.key === 'Tab') {
        const elements = Array.from(dialog.current?.querySelectorAll<HTMLElement>('button:not(:disabled),a[href]') || []);
        const first = elements[0], last = elements[elements.length - 1];
        if (!first) { event.preventDefault(); return; }
        if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog.current)) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && (document.activeElement === last || document.activeElement === dialog.current)) { event.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => { window.cancelAnimationFrame(frame); document.body.style.overflow = oldOverflow; window.removeEventListener('keydown', onKey); previous?.focus(); };
  }, [request, close]);
  const openPaymentGateway = useCallback((next: PaymentGatewayRequest) => {
    const current = ++generation.current;
    setRequest(next); setPhase('loading'); setError('');
    void (async () => {
      try {
        const order = await stayNestApi.createPaymentOrder(next.bookingRef);
        await loadRazorpayScript();
        if (current !== generation.current) return;
        if (!window.Razorpay) throw new Error('Secure checkout is unavailable.');
        const checkout = new window.Razorpay({ key: order.keyId, order_id: order.orderId, amount: order.amount, currency: order.currency,
          name: state.settings.propertyName, description: `${next.roomName} (${next.bookingRef})`,
          prefill: { name: next.guestName, email: next.guestEmail, contact: next.guestPhone }, theme: { color: '#1a2e20' },
          modal: { ondismiss: () => { if (current === generation.current) { setRequest(null); next.onDismiss?.(); } } },
          handler: response => {
            if (current !== generation.current) return;
            setPhase('verifying');
            void (async () => {
              try {
                const verified = await stayNestApi.verifyPayment({ ref: next.bookingRef, ...response });
                await refreshData();
                if (!verified.verified) throw new Error('The room could not be confirmed. Check My Bookings for the cancellation and refund status.');
                setRequest(null); next.onSuccess(order.mode === 'live' ? 'Razorpay' : 'Razorpay Test', response.razorpay_payment_id);
              } catch (failure) { setError(failure instanceof Error ? failure.message : 'Payment confirmation is pending. Check My Bookings before retrying.'); setPhase('error'); }
            })();
          },
        });
        checkout.on?.('payment.failed', () => { setError('Payment was not completed. You can retry from My Bookings.'); setPhase('error'); });
        setPhase('checkout'); checkout.open();
      } catch (failure) {
        if (current !== generation.current) return;
        setError(failure instanceof Error ? failure.message : 'Checkout is unavailable.'); setPhase('error');
      }
    })();
  }, [refreshData, state.settings.propertyName, setPhase]);
  const reconcile = async () => {
    if (!request) return;
    setPhase('verifying');
    try {
      const result = await stayNestApi.reconcile(request.bookingRef); await refreshData();
      if (result.reservation.paymentStatus !== 'Paid' || result.reservation.status !== 'Confirmed') throw new Error('No confirmed payment was found. Please retry checkout or contact the property.');
      const done = request; setRequest(null); done.onSuccess('Razorpay', result.reservation.paymentId || '');
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Confirmation is pending.'); setPhase('error'); }
  };
  return <PaymentContext.Provider value={{ openPaymentGateway }}>{children}{request && <div className="sn-payment-backdrop">
    <div ref={dialog} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="payment-heading" aria-busy={phase === 'loading' || phase === 'verifying'} className="sn-payment-dialog">
      <h2 id="payment-heading">{phase === 'error' ? 'Payment needs attention' : phase === 'verifying' ? 'Confirming your payment' : 'Secure checkout'}</h2>
      <p>Reservation {request.bookingRef}</p>
      {phase === 'error' ? <p role="alert">{error}</p> : <p role="status">{phase === 'verifying' ? 'Please wait while we check the payment with the provider.' : phase === 'checkout' ? 'Complete payment in the secure checkout window.' : 'Preparing your reservation’s payment order…'}</p>}
      <div className="d-flex flex-wrap gap-2">
        {phase === 'error' && <><button type="button" className="sn-btn-primary" onClick={() => openPaymentGateway(request)}>Retry checkout</button><button type="button" className="sn-btn-outline" onClick={() => { void reconcile(); }}>Check payment status</button></>}
        <button type="button" className="sn-btn-outline" disabled={phase === 'verifying'} onClick={close}>Close</button>
      </div>
    </div>
  </div>}</PaymentContext.Provider>;
}
