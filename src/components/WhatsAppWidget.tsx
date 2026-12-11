import React, { useState } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useRouter } from '../context/RouterContext';

export const WhatsAppWidget: React.FC = () => {
  const { applyPromoCode } = useStore();
  const { navigate } = useRouter();
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const [messages, setMessages] = useState<
    { from: 'bot' | 'user'; text: string }[]
  >([
    {
      from: 'bot',
      text: 'Assalam-o-Alaikum! Welcome to Khaas.pk WhatsApp Concierge. Ask about sizes, COD delivery, or promo codes!',
    },
  ]);

  const sendQuick = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessages((prev) => [...prev, { from: 'user', text: trimmed }]);
    setMsg('');

    setTimeout(() => {
      let reply =
        'Thank you! Our Lahore team recommends using code PAKISTAN10 for 10% off. Free delivery applies above Rs. 4,999!';
      if (trimmed.toLowerCase().includes('track')) {
        reply =
          'You can track any order live — try sample ID KHS-1042 in our Track Order modal!';
      } else if (trimmed.toLowerCase().includes('cod') || trimmed.toLowerCase().includes('pay')) {
        reply =
          'Yes! Cash on Delivery (COD), JazzCash, Easypaisa, Raast Bank IBFT & Cards are all supported nationwide.';
      }
      setMessages((prev) => [...prev, { from: 'bot', text: reply }]);
    }, 450);
  };

  return (
    <div className="fixed bottom-20 md:bottom-4 right-3 sm:right-4 z-40">
      {open && (
        <div className="mb-3 w-[calc(100vw-1.5rem)] max-w-xs sm:w-88 rounded-3xl bg-white shadow-2xl border border-[#E7E0D0] overflow-hidden animate-fade-up">
          <div className="bg-[#0B5D3B] text-white px-4 py-3.5 flex items-center justify-between">
            <div>
              <p className="text-sm font-bold">Khaas.pk Concierge</p>
              <p className="text-[11px] text-emerald-100">
                Replies in minutes • Urdu / English
              </p>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
              aria-label="Close chat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3.5 space-y-2.5 max-h-60 overflow-y-auto bg-[#FAF8F3]">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                  m.from === 'user'
                    ? 'ml-auto bg-[#0B5D3B] text-white'
                    : 'bg-white border border-[#E7E0D0] text-[#141A16]'
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>

          <div className="px-3 py-2 bg-white border-t border-[#F2EDE2] flex flex-wrap gap-1.5">
            <button
              onClick={() => sendQuick('Is COD available?')}
              className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#FAF8F3] border border-[#DED6C4] hover:border-[#0B5D3B] cursor-pointer"
            >
              COD &amp; JazzCash?
            </button>
            <button
              onClick={() => {
                navigate('/track-order');
                setOpen(false);
              }}
              className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#FAF8F3] border border-[#DED6C4] hover:border-[#0B5D3B] cursor-pointer"
            >
              Track Parcel
            </button>
            <button
              onClick={() => {
                applyPromoCode('PAKISTAN10');
              }}
              className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#FAF8F3] border border-[#DED6C4] hover:border-[#0B5D3B] cursor-pointer"
            >
              Apply 10% Code
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuick(msg);
            }}
            className="p-2.5 bg-white border-t border-[#E7E0D0] flex gap-2"
          >
            <input
              type="text"
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              placeholder="Ask about sizes or delivery..."
              className="flex-1 px-3 py-2 rounded-xl bg-[#FAF8F3] border border-[#DED6C4] text-xs outline-none focus:border-[#0B5D3B]"
            />
            <button
              type="submit"
              className="p-2 rounded-xl bg-[#0B5D3B] text-white hover:bg-[#08472D] cursor-pointer"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen((v) => !v)}
        className="w-11 h-11 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white shadow-xl flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
        aria-label="Open WhatsApp support chat"
        title="Chat on WhatsApp Concierge"
      >
        {open ? <X className="w-5 h-5" /> : <MessageCircle className="w-5 h-5 fill-white" />}
      </button>
    </div>
  );
};
