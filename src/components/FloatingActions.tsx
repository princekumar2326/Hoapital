import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUp, CalendarCheck, MessageCircle, Phone } from 'lucide-react';
import { useSite } from '../context/SiteContext';

export function FloatingActions() {
  const { settings } = useSite();
  const [showTop, setShowTop] = useState(false);
  const location = useLocation();

  const isAdminRoute = location.pathname.startsWith('/admin');

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 380);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (isAdminRoute) return null;

  const digits = settings.whatsapp.replace(/\D/g, '') || '918104080258';
  const phoneDigits = settings.phone.replace(/\D/g, '') || '8104080258';

  return (
    <>
      {/* Desktop vertical quick stack */}
      <div className="hidden md:flex fixed right-5 bottom-6 z-30 flex-col gap-2.5">
        {showTop && (
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Back to top"
            className="w-11 h-11 rounded-full bg-white text-[#0B1F3A] border border-slate-200 shadow-md flex items-center justify-center hover:bg-slate-50 transition-transform hover:-translate-y-0.5 cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        )}
        <Link
          to="/book-appointment"
          aria-label="Book Appointment"
          title="Book Appointment"
          className="w-11 h-11 rounded-full bg-[#0B1F3A] text-white shadow-md flex items-center justify-center hover:bg-[#0D7C85] transition-transform hover:-translate-y-0.5"
        >
          <CalendarCheck className="w-5 h-5" />
        </Link>
        <a
          href={`tel:+91${phoneDigits}`}
          aria-label="Call Now"
          title="Call 8104080258"
          className="w-11 h-11 rounded-full bg-[#0D7C85] text-white shadow-md flex items-center justify-center hover:bg-[#0A6269] transition-transform hover:-translate-y-0.5"
        >
          <Phone className="w-5 h-5" />
        </a>
        <a
          href={`https://wa.me/${digits}?text=${encodeURIComponent('Hello Solanki Hospital & Pre Medical Center, I would like to enquire about an appointment.')}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp Enquiry"
          title="WhatsApp Now"
          className="w-11 h-11 rounded-full bg-[#15803D] text-white shadow-md flex items-center justify-center hover:bg-[#166534] transition-transform hover:-translate-y-0.5"
        >
          <MessageCircle className="w-5 h-5" />
        </a>
      </div>

      {/* Compact mobile bottom bar (<10% viewport height) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 py-2 grid grid-cols-3 gap-2">
        <a
          href={`tel:+91${phoneDigits}`}
          className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-slate-100 text-[#0B1F3A] text-xs font-semibold"
        >
          <Phone className="w-3.5 h-3.5" />
          Call
        </a>
        <a
          href={`https://wa.me/${digits}?text=${encodeURIComponent('Hello Solanki Hospital & Pre Medical Center, I would like to enquire about an appointment.')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-[#15803D] text-white text-xs font-semibold"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          WhatsApp
        </a>
        <Link
          to="/book-appointment"
          className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-[#0B1F3A] text-white text-xs font-semibold"
        >
          <CalendarCheck className="w-3.5 h-3.5" />
          Book
        </Link>
      </div>
    </>
  );
}
