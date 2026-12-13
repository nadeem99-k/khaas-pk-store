import React from 'react';
import { Link } from '../context/RouterContext';
import { CATEGORIES } from '../data/storeData';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import {
  HAS_MANUAL_BANK,
  HAS_MANUAL_EASYPAISA,
  HAS_MANUAL_JAZZCASH,
  OWNER_CONTACT,
} from '../config/storeConfig';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#141A16] text-stone-200 pt-14 pb-24 md:pb-10 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-white/15">
          {/* Brand & Registered Addresses */}
          <div className="space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#0B5D3B] text-white flex items-center justify-center font-serif-editorial text-xl font-bold">
                خ
              </div>
              <span className="font-serif-editorial text-2xl font-bold text-white">
                Khaas<span className="text-[#F4C465]">.pk</span>
              </span>
            </Link>
            <p className="text-xs leading-relaxed text-stone-300">
              Curated Pakistani artisanal crafts, tailored Pret &amp; Kurtas, Charsadda footwear, and Himalayan pantry staples sourced directly from partner workshops.
            </p>
            <div className="space-y-2 text-xs text-stone-200 pt-1">
              <p className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#F4C465] shrink-0 mt-0.5" />
                <span>
                  {OWNER_CONTACT.lahoreStudio} • {OWNER_CONTACT.karachiStudio}
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#F4C465] shrink-0" />
                <a href={`https://wa.me/${OWNER_CONTACT.whatsappDigits}`} target="_blank" rel="noopener noreferrer" className="hover:text-[#F4C465]">
                  {OWNER_CONTACT.whatsappDisplay} (WhatsApp Concierge)
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#F4C465] shrink-0" />
                <a href={`mailto:${OWNER_CONTACT.supportEmail}`} className="hover:text-[#F4C465]">
                  {OWNER_CONTACT.supportEmail}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-[#F4C465] shrink-0" />
                <span>{OWNER_CONTACT.supportHours}</span>
              </p>
            </div>
          </div>

          {/* Departments */}
          <div>
            <h3 className="text-sm font-bold text-white mb-3.5">Shop Departments</h3>
            <ul className="space-y-2.5 text-xs text-stone-200">
              <li>
                <Link to="/shop" className="hover:text-[#F4C465] transition-colors">
                  All Collections (12 Pieces)
                </Link>
              </li>
              {CATEGORIES.slice(1).map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/shop/${cat.id}`}
                    className="hover:text-[#F4C465] transition-colors"
                  >
                    {cat.name} (<span lang="ur" dir="rtl">{cat.urdu}</span>)
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/bundles" className="hover:text-[#F4C465] transition-colors">
                  Curated Gift Bundles
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care & Policies */}
          <div>
            <h3 className="text-sm font-bold text-white mb-3.5">Customer Care &amp; Policies</h3>
            <ul className="space-y-2.5 text-xs text-stone-200">
              <li>
                <Link to="/about" className="hover:text-[#F4C465] transition-colors">
                  About Khaas.pk &amp; Workshops
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-[#F4C465] transition-colors">
                  Frequently Asked Questions (FAQ)
                </Link>
              </li>
              <li>
                <Link to="/guides" className="hover:text-[#F4C465] transition-colors">
                  Care, Sizing &amp; COD Guides
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="hover:text-[#F4C465] transition-colors">
                  Track Your Order (TCS / Leopards)
                </Link>
              </li>
              <li>
                <Link to="/shipping-returns" className="hover:text-[#F4C465] transition-colors">
                  Shipping, COD &amp; 7-Day Exchange
                </Link>
              </li>
              <li>
                <Link to="/refund-policy" className="hover:text-[#F4C465] transition-colors">
                  Refund &amp; Breakage Policy
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-[#F4C465] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-[#F4C465] transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#F4C465] transition-colors">
                  Contact &amp; Studios
                </Link>
              </li>
            </ul>
          </div>

          {/* Payments & Currency */}
          <div>
            <h3 className="text-sm font-bold text-white mb-3.5">
              Payments &amp; Couriers
            </h3>
            <div className="flex flex-wrap gap-2">
              {[
                'Cash on Delivery',
                ...(HAS_MANUAL_JAZZCASH ? ['JazzCash'] : []),
                ...(HAS_MANUAL_EASYPAISA ? ['Easypaisa'] : []),
                ...(HAS_MANUAL_BANK ? ['Raast IBFT'] : []),
                'TCS Express',
                'Leopards COD',
              ].map((badge) => (
                <span
                  key={badge}
                  className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-[11px] font-semibold text-stone-100"
                >
                  {badge}
                </span>
              ))}
            </div>
            <p className="text-[11px] text-stone-300 mt-4 leading-relaxed">
              COD orders up to Rs. 35,000 nationwide. Orders are billed in PKR (USD display uses reference rate 1 USD = Rs. 278).
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-300 text-center sm:text-left">
          <p>© {new Date().getFullYear()} Khaas Heritage Retail (Khaas.pk) — Lahore &amp; Karachi, Pakistan.</p>
          <p>
            Need help?{' '}
            <Link to="/track-order" className="text-[#F4C465] font-bold hover:underline">
              Track Order
            </Link>
            {' • '}
            <Link to="/contact" className="text-[#F4C465] font-bold hover:underline">
              Contact Us
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
};
