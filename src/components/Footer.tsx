import React from 'react';
import { MapPin, Phone, Mail } from 'lucide-react';
import { Link } from '../context/RouterContext';
import { CATEGORIES } from '../data/storeData';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#141A16] text-stone-300 pt-14 pb-24 md:pb-8 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-white/10">
          {/* Brand */}
          <div className="space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#0B5D3B] text-white flex items-center justify-center font-serif-editorial text-xl font-bold">
                خ
              </div>
              <span className="font-serif-editorial text-2xl font-bold text-white">
                Khaas<span className="text-[#C8922A]">.pk</span>
              </span>
            </Link>
            <p className="text-xs leading-relaxed text-stone-400">
              Pakistan’s premier curated marketplace for authentic artisanal crafts, tailored Pret &amp; Kurtas, Charsadda footwear, and Himalayan gourmet heritage.
            </p>
            <div className="space-y-1.5 text-xs text-stone-300 pt-1">
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#C8922A] shrink-0" />
                Gulberg III, Lahore • Clifton Block 4, Karachi
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#C8922A] shrink-0" />
                +92 300 5422775 (WhatsApp Concierge)
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#C8922A] shrink-0" />
                salam@khaas.pk
              </p>
            </div>
          </div>

          {/* Departments */}
          <div>
            <h4 className="text-sm font-bold text-white mb-3.5">Shop Departments</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/shop" className="hover:text-[#F4C465] transition-colors">
                  All Collections
                </Link>
              </li>
              {CATEGORIES.slice(1).map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/shop/${cat.id}`}
                    className="hover:text-[#F4C465] transition-colors"
                  >
                    {cat.name} ({cat.urdu})
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h4 className="text-sm font-bold text-white mb-3.5">Customer Care &amp; Pages</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/track-order" className="hover:text-[#F4C465] transition-colors">
                  Track Your Order (TCS / Leopards)
                </Link>
              </li>
              <li>
                <Link to="/bundles" className="hover:text-[#F4C465] transition-colors">
                  Festive Gift Bundles
                </Link>
              </li>
              <li>
                <Link to="/artisans" className="hover:text-[#F4C465] transition-colors">
                  Our Pakistani Artisans
                </Link>
              </li>
              <li>
                <Link to="/shipping-returns" className="hover:text-[#F4C465] transition-colors">
                  Shipping &amp; 7-Day Easy Exchange
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-[#F4C465] transition-colors">
                  Shopping Bag &amp; Promo Codes
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#F4C465] transition-colors">
                  Contact &amp; Flagship Studios
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-[#F4C465] transition-colors">
                  Store &amp; Inventory Manager
                </Link>
              </li>
            </ul>
          </div>

          {/* Pakistani Payment & Courier Badges */}
          <div>
            <h4 className="text-sm font-bold text-white mb-3.5">
              Payments &amp; Couriers
            </h4>
            <div className="flex flex-wrap gap-2">
              {[
                'Cash on Delivery',
                'JazzCash',
                'Easypaisa',
                'Raast IBFT',
                'Visa / Mastercard',
                'TCS Express',
                'Leopards COD',
              ].map((badge) => (
                <span
                  key={badge}
                  className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/10 text-[11px] font-semibold text-stone-200"
                >
                  {badge}
                </span>
              ))}
            </div>
            <p className="text-[11px] text-stone-400 mt-4">
              Promo Codes: <span className="text-[#F4C465] font-mono">PAKISTAN10</span> •{' '}
              <span className="text-[#F4C465] font-mono">EID20</span> •{' '}
              <span className="text-[#F4C465] font-mono">KHAAS500</span>
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500 text-center sm:text-left">
          <p>© {new Date().getFullYear()} Khaas.pk — Proudly Crafted in Pakistan.</p>
          <p>
            Need parcel updates?{' '}
            <Link to="/track-order" className="text-stone-300 font-bold hover:text-[#F4C465]">
              Track Your Order
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
};
