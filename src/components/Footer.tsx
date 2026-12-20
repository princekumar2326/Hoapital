import { Link } from 'react-router-dom';
import { ExternalLink, Instagram, MapPin, Phone, Youtube } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { MEDICAL_DISCLAIMER_TEXT } from '../lib/defaults';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  const { settings } = useSite();

  return (
    <footer className="bg-[#061A2E] text-slate-300">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-flex items-center gap-3 text-white">
              <BrandLogo inverted size={38} />
              <div className="leading-tight">
                <div className="font-bold text-lg tracking-tight">{settings.hospitalName}</div>
                <div className="text-xs text-[#6EC1E4]">{settings.tagline}</div>
              </div>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Dedicated to healthcare services, preliminary medical assessments, and informed
              guidance for candidates preparing for defence and government recruitment examinations.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/8 border border-white/15 text-xs font-medium text-white hover:bg-[#0E6BA8] hover:border-[#0E6BA8] transition-colors"
              >
                <Instagram className="w-4 h-4" />
                Instagram
                <ExternalLink className="w-3 h-3 opacity-70" />
              </a>
              <a
                href={settings.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/8 border border-white/15 text-xs font-medium text-white hover:bg-[#0E6BA8] hover:border-[#0E6BA8] transition-colors"
              >
                <Youtube className="w-4 h-4" />
                YouTube
                <ExternalLink className="w-3 h-3 opacity-70" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/services" className="hover:text-white transition-colors">Services</Link></li>
              <li><Link to="/treatments" className="hover:text-white transition-colors">Treatments</Link></li>
              <li><Link to="/doctors" className="hover:text-white transition-colors">Doctors</Link></li>
              <li><Link to="/camps" className="hover:text-white transition-colors">Medical Camps</Link></li>
              <li><Link to="/gallery" className="hover:text-white transition-colors">Gallery</Link></li>
              <li><Link to="/videos" className="hover:text-white transition-colors">Videos</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-white mb-4">Recruitment Guidance</h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              <li><Link to="/recruitment/ssc-gd" className="hover:text-white transition-colors">SSC GD</Link></li>
              <li><Link to="/recruitment/army" className="hover:text-white transition-colors">Indian Army</Link></li>
              <li><Link to="/recruitment/airforce" className="hover:text-white transition-colors">Airforce</Link></li>
              <li><Link to="/recruitment/capf" className="hover:text-white transition-colors">CAPF</Link></li>
              <li><Link to="/recruitment/crpf" className="hover:text-white transition-colors">CRPF</Link></li>
              <li><Link to="/recruitment/bsf" className="hover:text-white transition-colors">BSF</Link></li>
              <li><Link to="/recruitment/cisf" className="hover:text-white transition-colors">CISF</Link></li>
              <li><Link to="/recruitment/itbp" className="hover:text-white transition-colors">ITBP</Link></li>
              <li><Link to="/recruitment/ssb" className="hover:text-white transition-colors">SSB</Link></li>
              <li><Link to="/recruitment/state-police" className="hover:text-white transition-colors">State Police</Link></li>
              <li><Link to="/recruitment/rpf" className="hover:text-white transition-colors">RPF</Link></li>
              <li><Link to="/recruitment/group-d" className="hover:text-white transition-colors">Group D</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-sm font-semibold text-white mb-4">Contact</h3>
            <div className="flex items-start gap-2.5 text-sm text-slate-300">
              <MapPin className="w-4 h-4 text-[#0F8B8D] mt-0.5 shrink-0" />
              <span>{settings.address}</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-slate-300">
              <Phone className="w-4 h-4 text-[#0F8B8D] shrink-0" />
              <a href={`tel:+91${settings.phone.replace(/\D/g, '')}`} className="hover:text-white tabular-nums">
                +91 {settings.phone}
              </a>
            </div>
            {settings.email && (
              <p className="text-sm text-slate-300 break-all">{settings.email}</p>
            )}
            <Link
              to="/book-appointment"
              className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#0E6BA8] text-white text-sm font-semibold hover:bg-[#0F8B8D] transition-colors"
            >
              Book Appointment
            </Link>
          </div>
        </div>

        <div className="py-6 border-b border-white/10">
          <p className="text-xs text-slate-400 leading-relaxed">
            <strong className="text-slate-200 font-semibold">Medical Disclaimer: </strong>
            {MEDICAL_DISCLAIMER_TEXT}
          </p>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 Solanki Hospital &amp; Pre Medical Center. All Rights Reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Terms &amp; Conditions</Link>
            <Link to="/medical-disclaimer" className="hover:text-white transition-colors">Medical Disclaimer</Link>
            <Link to="/admin/login" className="hover:text-white transition-colors">Admin Login</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
