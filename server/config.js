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
    emailFrom: env.EMAIL_FROM || env.SMTP_USER || '',
    smtpHost: env.SMTP_HOST || 'smtp.gmail.com',
    smtpPort: Number(env.SMTP_PORT || 587),
    smtpSecure: env.SMTP_SECURE === 'true' || Number(env.SMTP_PORT) === 465,
    smtpUser: env.SMTP_USER || '',
    smtpPass: env.SMTP_PASS || '',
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
  const hasEmail = Boolean((config.smtpUser && config.smtpPass) || (config.resendKey && config.emailFrom));
  return {
    ready: blockers.length === 0,
    blockers,
    paymentMode: config.paymentMode,
    emailEnabled: hasEmail,
    warnings: hasEmail ? [] : ['Booking email is not enabled. Set SMTP_USER & SMTP_PASS in .env to send inquiry emails.'],
  };
}
