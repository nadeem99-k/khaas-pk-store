// Single client-safe configuration source derived from public env vars.
// Never store secrets or server-only credentials here.

const rawSiteUrl =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SITE_URL) ||
  'https://khaas.pk';

export const SITE_URL = String(rawSiteUrl).replace(/\/+$/, '');

// TODO(owner): Verify and replace contact studio addresses, phone, and email before public ads.
export const OWNER_CONTACT = {
  brandName: 'Khaas Heritage Retail (Khaas.pk)',
  supportEmail:
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPPORT_EMAIL) ||
    'salam@khaas.pk',
  whatsappDisplay: '+92 300 5422775', // TODO(owner): Confirm live WhatsApp Business number
  whatsappDigits: '923005422775',
  supportHours: 'Mon–Sun, 10:00 AM – 10:00 PM PKT',
  lahoreStudio: 'Suite 14, Gulberg III (Off MM Alam Road), Lahore', // TODO(owner): Confirm studio street address
  karachiStudio: 'Building 8-C, Block 4, Clifton, Karachi', // TODO(owner): Confirm studio street address
};

// TODO(owner): Set real merchant wallet/IBAN details via VITE_MANUAL_* env vars when ready to accept transfers.
// Cash on Delivery (COD) is always active without extra env config.
export const MANUAL_PAYMENT_CONFIG = {
  jazzcashNumber:
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_MANUAL_JAZZCASH_NUMBER) || '',
  easypaisaNumber:
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_MANUAL_EASYPAISA_NUMBER) || '',
  bankName:
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_MANUAL_BANK_NAME) || '',
  bankIban:
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_MANUAL_BANK_IBAN) || '',
  accountTitle:
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_MANUAL_ACCOUNT_TITLE) || '',
};

export const HAS_MANUAL_JAZZCASH = Boolean(
  MANUAL_PAYMENT_CONFIG.jazzcashNumber && MANUAL_PAYMENT_CONFIG.accountTitle
);
export const HAS_MANUAL_EASYPAISA = Boolean(
  MANUAL_PAYMENT_CONFIG.easypaisaNumber && MANUAL_PAYMENT_CONFIG.accountTitle
);
export const HAS_MANUAL_BANK = Boolean(
  MANUAL_PAYMENT_CONFIG.bankIban && MANUAL_PAYMENT_CONFIG.accountTitle
);

export const ANALYTICS_CONFIG = {
  gaMeasurementId:
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GA_MEASUREMENT_ID) || '',
  metaPixelId:
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_META_PIXEL_ID) || '',
};
