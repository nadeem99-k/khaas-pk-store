import { ANALYTICS_CONFIG } from '../config/storeConfig';

export const CONSENT_STORAGE_KEY = 'khaas_analytics_consent_v1';
export type ConsentState = 'granted' | 'denied' | 'unset';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown;
  }
}

export function getAnalyticsConsent(): ConsentState {
  try {
    const val = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (val === 'granted' || val === 'denied') return val;
  } catch {
    // ignore storage errors
  }
  return 'unset';
}

let scriptsInjected = false;

export function initAnalyticsIfConsented() {
  if (typeof window === 'undefined' || scriptsInjected) return;
  if (getAnalyticsConsent() !== 'granted') return;

  const { gaMeasurementId, metaPixelId } = ANALYTICS_CONFIG;
  if (!gaMeasurementId && !metaPixelId) return;

  scriptsInjected = true;

  if (gaMeasurementId) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
    window.gtag('js', new Date());
    window.gtag('config', gaMeasurementId, { anonymize_ip: true });

    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaMeasurementId)}`;
    document.head.appendChild(s);
  }

  if (metaPixelId) {
    const fbqFn = function (...args: unknown[]) {
      (fbqFn as unknown as { queue: unknown[][] }).queue.push(args);
    } as ((...args: unknown[]) => void) & {
      queue: unknown[][];
      loaded?: boolean;
      version?: string;
    };
    fbqFn.queue = [];
    fbqFn.loaded = true;
    fbqFn.version = '2.0';
    window.fbq = fbqFn;
    window._fbq = fbqFn;
    window.fbq('init', metaPixelId);
    window.fbq('track', 'PageView');

    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(s);
  }
}

export function trackEvent(eventName: string, params: Record<string, unknown> = {}) {
  if (typeof window === 'undefined') return;
  if (getAnalyticsConsent() !== 'granted') return;

  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }

  if (typeof window.fbq === 'function') {
    const fbMap: Record<string, string> = {
      view_item: 'ViewContent',
      add_to_cart: 'AddToCart',
      begin_checkout: 'InitiateCheckout',
      purchase: 'Purchase',
      search: 'Search',
      whatsapp_click: 'Contact',
    };
    const fbEvent = fbMap[eventName];
    if (fbEvent) {
      window.fbq('track', fbEvent, params);
    } else {
      window.fbq('trackCustom', eventName, params);
    }
  }
}
