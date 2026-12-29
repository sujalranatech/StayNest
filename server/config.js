export function readConfig(env = process.env) {
  return {
    production: env.NODE_ENV === 'production',
    origin: (env.APP_ORIGIN || '').replace(/\/$/, ''),
    authSecret: env.AUTH_SECRET || '',
    paymentMode: env.PAYMENT_MODE || 'disabled',
    razorpayKeyId: env.RAZORPAY_KEY_ID || '',
    razorpayKeySecret: env.RAZORPAY_KEY_SECRET || '',
    webhookSecret: env.RAZORPAY_WEBHOOK_SECRET || '',
    resendKey: env.RESEND_API_KEY || '',
    emailFrom: env.EMAIL_FROM || '',
    adminEmail: env.ADMIN_EMAIL || '',
    adminPassword: env.ADMIN_PASSWORD || '',
    adminName: env.ADMIN_NAME || 'Nivasa Admin',
  };
}

export function readiness(config) {
  const blockers = [];
  if (config.authSecret.length < 32) blockers.push('AUTH_SECRET must contain at least 32 characters.');
  if (config.production && !/^https:\/\//.test(config.origin)) blockers.push('APP_ORIGIN must be the HTTPS website origin.');
  if (!['pay_at_property', 'razorpay'].includes(config.paymentMode)) blockers.push('Select a supported PAYMENT_MODE.');
  if (config.paymentMode === 'razorpay' && (!config.razorpayKeyId || !config.razorpayKeySecret || !config.webhookSecret)) {
    blockers.push('Razorpay server keys and webhook secret are required for online checkout.');
  }
  if (config.production && config.paymentMode === 'razorpay' && !config.razorpayKeyId.startsWith('rzp_live_')) {
    blockers.push('Production online payments require Razorpay live keys.');
  }
  return {
    ready: blockers.length === 0,
    blockers,
    paymentMode: config.paymentMode,
    emailEnabled: Boolean(config.resendKey && config.emailFrom),
    warnings: config.resendKey && config.emailFrom ? [] : ['Booking email is not enabled. Confirmations remain available in My Bookings.'],
  };
}
