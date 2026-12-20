import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

const PRE_MEDICAL_DROPDOWN = [
  { to: '/recruitment/ssc-gd', label: 'SSC GD Medical' },
  { to: '/recruitment/army', label: 'Indian Army' },
  { to: '/recruitment/airforce', label: 'Indian Airforce' },
  { to: '/recruitment/capf', label: 'CAPF Medical' },
  { to: '/recruitment/crpf', label: 'CRPF Guidance' },
  { to: '/recruitment/bsf', label: 'BSF Guidance' },
  { to: '/recruitment/cisf', label: 'CISF Guidance' },
  { to: '/recruitment/itbp', label: 'ITBP Guidance' },
  { to: '/recruitment/ssb', label: 'SSB Guidance' },
  { to: '/recruitment/state-police', label: 'State Police' },
  { to: '/recruitment/rpf', label: 'RPF Medical' },
  { to: '/recruitment/group-d', label: 'Group D' },
];

const MOBILE_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/services', label: 'Services' },
  { to: '/treatments', label: 'Medical Treatments' },
  { to: '/recruitment/ssc-gd', label: 'SSC GD Medical' },
  { to: '/recruitment/army', label: 'Army Medical' },
  { to: '/recruitment/airforce', label: 'Airforce Medical' },
  { to: '/recruitment/capf', label: 'CAPF Medical' },
  { to: '/doctors', label: 'Doctors' },
  { to: '/camps', label: 'Medical Camps' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/videos', label: 'Videos' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `relative py-1.5 text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 ${
      isActive ? 'text-[#0E6BA8]' : 'text-[#0A2540]/80 hover:text-[#0E6BA8]'
    }`;

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-200 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_4px_24px_rgba(10,37,64,0.06)]'
          : 'bg-white border-b border-slate-100'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-[74px] flex items-center justify-between gap-4">
        {/* Brand */}
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 text-[#0A2540] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E6BA8] rounded-md"
        >
          <BrandLogo size={34} />
          <span className="font-bold text-[15px] xl:text-[16px] tracking-tight">
            Solanki Hospital
          </span>
        </Link>

        {/* Curevo-inspired single-line desktop nav with Pre-Medical dropdown */}
        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-5 xl:gap-6">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About Us
          </NavLink>
          <NavLink to="/services" className={navLinkClass}>
            Services
          </NavLink>

          <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={() => setDropdownOpen(true)}
            onMouseLeave={() => setDropdownOpen(false)}
          >
            <button
              type="button"
              onClick={() => setDropdownOpen((v) => !v)}
              aria-expanded={dropdownOpen}
              className={`inline-flex items-center gap-1 py-1.5 text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                location.pathname.startsWith('/recruitment')
                  ? 'text-[#0E6BA8]'
                  : 'text-[#0A2540]/80 hover:text-[#0E6BA8]'
              }`}
            >
              Pre-Medical
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  dropdownOpen ? 'rotate-180 text-[#0E6BA8]' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {dropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16 }}
                  className="absolute left-1/2 -translate-x-1/2 top-full pt-2 w-[360px] z-50"
                >
                  <div className="bg-white border border-slate-200 rounded-2xl shadow-xl p-3 grid grid-cols-2 gap-1">
                    {PRE_MEDICAL_DROPDOWN.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                          location.pathname === item.to
                            ? 'bg-[#EEF6FC] text-[#0E6BA8]'
                            : 'text-slate-700 hover:bg-[#F4F7FB] hover:text-[#0E6BA8]'
                        }`}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <NavLink to="/doctors" className={navLinkClass}>
            Doctors
          </NavLink>
          <NavLink to="/gallery" className={navLinkClass}>
            Gallery
          </NavLink>
          <NavLink to="/videos" className={navLinkClass}>
            Videos
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
        </nav>

        {/* Right Primary CTA + Mobile Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            to="/book-appointment"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#0E6BA8] text-white text-[13.5px] font-semibold hover:bg-[#0A2540] transition-colors whitespace-nowrap shrink-0 shadow-sm"
          >
            Book Appointment
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-slate-200 text-[#0A2540] hover:bg-slate-50 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            aria-label="Mobile Navigation"
            className="lg:hidden bg-white border-t border-slate-200 shadow-lg max-h-[80vh] overflow-y-auto"
          >
            <div className="px-5 py-4 space-y-1">
              {MOBILE_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`block px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    location.pathname === item.to
                      ? 'bg-[#EEF6FC] text-[#0E6BA8]'
                      : 'text-slate-700 hover:bg-[#F4F7FB]'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <div className="pt-3 mt-2 border-t border-slate-100">
                <Link
                  to="/book-appointment"
                  className="block w-full text-center py-3 rounded-full bg-[#0E6BA8] text-white text-sm font-semibold hover:bg-[#0A2540]"
                >
                  Book Appointment
                </Link>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
