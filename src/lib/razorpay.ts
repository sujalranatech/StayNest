export interface RazorpaySuccessResponse { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }
interface CheckoutOptions {
  key: string; order_id: string; amount: number; currency: string; name: string; description: string;
  prefill: { name: string; email: string; contact: string }; theme: { color: string };
  handler: (response: RazorpaySuccessResponse) => void;
  modal: { ondismiss: () => void };
}
declare global {
  interface Window { Razorpay?: new (options: CheckoutOptions) => { open: () => void; on?: (event: string, callback: () => void) => void } }
}
let loading: Promise<void> | null = null;
export function loadRazorpayScript(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  if (loading) return loading;
  loading = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script'); script.src = 'https://checkout.razorpay.com/v1/checkout.js'; script.async = true;
    const timeout = window.setTimeout(() => { script.remove(); reject(new Error('Secure checkout could not load. No payment has been confirmed.')); }, 10000);
    script.onload = () => { window.clearTimeout(timeout); if (window.Razorpay) resolve(); else reject(new Error('Secure checkout is unavailable.')); };
    script.onerror = () => { window.clearTimeout(timeout); script.remove(); reject(new Error('Secure checkout could not load. Please retry from My Bookings.')); };
    document.head.appendChild(script);
  }).catch(error => { loading = null; throw error; });
  return loading;
}
