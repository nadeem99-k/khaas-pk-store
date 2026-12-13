import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { SeoHead } from '../components/SeoHead';
import { Breadcrumbs, buildBreadcrumbJsonLd } from '../components/Breadcrumbs';
import { submitContactApi } from '../utils/api';
import { OWNER_CONTACT } from '../config/storeConfig';

export const ContactPage: React.FC = () => {
  const { pushToast } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formErr, setFormErr] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || !name.trim() || !message.trim()) return;
    setFormErr('');
    setSubmitting(true);
    const res = await submitContactApi({
      name: name.trim(),
      phone: phone.trim() || undefined,
      message: message.trim(),
    });
    setSubmitting(false);
    if (!res.ok) {
      setFormErr(res.error || 'Unable to submit message right now. Please contact us on WhatsApp.');
      pushToast('Submission Unavailable', res.error || 'Use WhatsApp concierge instead.', 'warning');
      return;
    }
    setSent(true);
    pushToast('Message Saved', res.message || 'Our concierge will reply shortly.', 'success');
    setName('');
    setPhone('');
    setMessage('');
  };

  const breadcrumbs = [
    { label: 'Home', to: '/' },
    { label: 'Contact & Studios' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <SeoHead
        title="Contact Khaas.pk — Lahore & Karachi Studios | WhatsApp Concierge"
        description="Visit our Lahore Gulberg III or Karachi Clifton Block 4 studios, or reach Khaas.pk Urdu/English concierge on WhatsApp (+92 300 5422775)."
        canonicalPath="/contact"
        jsonLd={[buildBreadcrumbJsonLd(breadcrumbs)]}
      />

      <Breadcrumbs items={breadcrumbs} />

      <div className="max-w-2xl mb-8">
        <p className="text-xs font-bold uppercase tracking-widest text-[#0B5D3B]">
          7 Days a Week • Urdu &amp; English Support
        </p>
        <h1 className="font-serif-editorial text-3xl sm:text-4xl lg:text-5xl font-bold text-[#141A16] mt-1">
          Contact &amp; Flagship Studios
        </h1>
        <p className="text-sm sm:text-base text-[#5C645E] mt-2">
          Questions about custom stitching, corporate gifting, or overseas shipping? Reach our Lahore or Karachi teams directly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="min-w-0 lg:col-span-5 space-y-4">
          <div className="rounded-3xl bg-white border border-[#E7E0D0] p-5 sm:p-6 space-y-4">
            <h2 className="font-serif-editorial text-2xl font-bold text-[#141A16]">
              Studio Locations
            </h2>
            <div className="space-y-3 text-sm text-[#323A34]">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#0B5D3B] shrink-0 mt-1" />
                <div>
                  <p className="font-bold text-[#141A16]">Lahore Studio</p>
                  <p className="text-xs text-[#5C645E]">
                    {OWNER_CONTACT.lahoreStudio}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#0B5D3B] shrink-0 mt-1" />
                <div>
                  <p className="font-bold text-[#141A16]">Karachi Studio</p>
                  <p className="text-xs text-[#5C645E]">
                    {OWNER_CONTACT.karachiStudio}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#C8922A] shrink-0 mt-1" />
                <div>
                  <p className="font-bold text-[#141A16]">WhatsApp &amp; Phone</p>
                  <p className="text-xs text-[#5C645E]">+92 300 5422775</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#C8922A] shrink-0 mt-1" />
                <div>
                  <p className="font-bold text-[#141A16]">Email</p>
                  <p className="text-xs text-[#5C645E]">salam@khaas.pk</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#0B5D3B] shrink-0 mt-1" />
                <div>
                  <p className="font-bold text-[#141A16]">Hours</p>
                  <p className="text-xs text-[#5C645E]">Mon–Sun: 10:00 AM – 10:00 PM PKT</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-3xl bg-white border border-[#E7E0D0] p-5 sm:p-7">
          <h2 className="font-serif-editorial text-2xl font-bold text-[#141A16] mb-4">
            Send a Concierge Inquiry
          </h2>
          {sent ? (
            <div className="rounded-2xl bg-[#0B5D3B]/10 border border-[#0B5D3B]/25 p-6 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-[#0B5D3B] mx-auto" />
              <p className="font-bold text-[#141A16]">Shukriya! Inquiry Submitted</p>
              <p className="text-xs text-[#5C645E]">
                Our Lahore studio team typically replies within 15 minutes during business hours.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="mt-2 px-4 py-2 rounded-full bg-[#0B5D3B] text-white text-xs font-bold cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-[#5C645E] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none focus:border-[#0B5D3B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#5C645E] mb-1">
                    WhatsApp / Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0300-1234567"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none focus:border-[#0B5D3B]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#5C645E] mb-1">
                  How can we help? *
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ask about custom sizing, corporate Eid gifts, or order assistance..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-sm outline-none focus:border-[#0B5D3B]"
                />
              </div>
              {formErr && (
                <p className="text-xs font-semibold text-[#B42318] bg-[#B42318]/10 px-3 py-2 rounded-xl">
                  {formErr}
                </p>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0B5D3B] hover:bg-[#08472D] disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
