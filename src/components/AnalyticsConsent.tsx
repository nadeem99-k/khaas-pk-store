import React, { useEffect, useState } from 'react';
import { ANALYTICS_CONFIG } from '../config/storeConfig';
import {
  CONSENT_STORAGE_KEY,
  ConsentState,
  getAnalyticsConsent,
  initAnalyticsIfConsented,
} from '../utils/analytics';

export const AnalyticsConsent: React.FC = () => {
  const hasAnyAnalytics = Boolean(
    ANALYTICS_CONFIG.gaMeasurementId || ANALYTICS_CONFIG.metaPixelId
  );
  const [consent, setConsent] = useState<ConsentState>(() => getAnalyticsConsent());

  useEffect(() => {
    if (consent === 'granted') {
      initAnalyticsIfConsented();
    }
  }, [consent]);

  if (!hasAnyAnalytics || consent !== 'unset') return null;

  const choose = (choice: 'granted' | 'denied') => {
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, choice);
    } catch {
      // ignore
    }
    setConsent(choice);
  };

  return (
    <div
      role="region"
      aria-label="Analytics consent"
      className="fixed bottom-16 md:bottom-4 left-3 right-3 sm:left-4 sm:right-auto sm:max-w-md z-40 rounded-2xl bg-[#141A16] text-white border border-white/15 p-4 shadow-2xl space-y-2.5"
    >
      <p className="text-xs leading-relaxed text-stone-200">
        We use optional analytics cookies only with your consent to understand browsing and checkout flow on Khaas.pk.
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => choose('granted')}
          className="px-3.5 py-2 rounded-xl bg-[#0B5D3B] hover:bg-[#08472D] text-white text-xs font-bold cursor-pointer min-h-[36px]"
        >
          Accept Analytics
        </button>
        <button
          type="button"
          onClick={() => choose('denied')}
          className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-stone-100 text-xs font-semibold cursor-pointer min-h-[36px]"
        >
          Decline
        </button>
      </div>
    </div>
  );
};
