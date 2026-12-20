import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
} from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { useSite } from '../context/SiteContext';
import { createEnquiry } from '../lib/dataService';
import { enquirySchema } from '../lib/validation';

export function ContactPage() {
  const { settings } = useSite();
  const [form, setForm] = useState({
    fullName: '',
    mobileNumber: '',
    email: '',
    subject: '',
    message: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const phoneDigits = settings.phone.replace(/\D/g, '') || '8104080258';
  const whatsappDigits = settings.whatsapp.replace(/\D/g, '') || '918104080258';
  const directionsUrl =
    settings.googleMapsDirectionsUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSent(false);
    const parsed = enquirySchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Please check your enquiry details.');
      return;
    }
    setSubmitting(true);
    try {
      await createEnquiry(parsed.data);
      setSent(true);
      setForm({ fullName: '', mobileNumber: '', email: '', subject: '', message: '' });
    } catch {
      setError('Could not submit your enquiry right now. Please call +91 ' + settings.phone + '.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <SeoHead
        title="Contact Us | Solanki Hospital & Pre Medical Center, Agra"
        description="Contact Solanki Hospital & Pre Medical Center in Kakua, Gwalior Road, Rohta, Agra. Call 8104080258, message on WhatsApp, or send an online enquiry."
      />
      <PageHero
        kicker="Contact Information"
        title="Get In Touch With Us"
        description="Reach our reception desk for appointments, service availability, camp announcements, or general guidance enquiries."
      />

      <section className="py-12 lg:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Contact Cards + Map */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#0B1F3A] text-white rounded-2xl p-7 space-y-5">
              <h2 className="text-xl font-bold">{settings.hospitalName}</h2>
              <div className="space-y-4 text-sm text-slate-300">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#D5B56E] mt-1 shrink-0" />
                  <span>{settings.address}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#D5B56E] shrink-0" />
                  <a href={`tel:+91${phoneDigits}`} className="hover:text-white tabular-nums font-medium">
                    +91 {settings.phone}
                  </a>
                </div>
                {settings.email && (
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-[#D5B56E] shrink-0" />
                    <a href={`mailto:${settings.email}`} className="hover:text-white break-all">
                      {settings.email}
                    </a>
                  </div>
                )}
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#D5B56E] mt-0.5 shrink-0" />
                  <span>{settings.openingHours}</span>
                </div>
              </div>

              <div className="pt-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <a
                  href={`tel:+91${phoneDigits}`}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-[#0D7C85] text-white text-xs font-semibold hover:bg-[#0A6269] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  Call Now
                </a>
                <a
                  href={`https://wa.me/${whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:bg-[#166534] transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp
                </a>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-white/10 text-white border border-white/20 text-xs font-semibold hover:bg-white/20 transition-colors"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  Directions
                </a>
              </div>
            </div>

            {/* Map Embed (only verified embed URL configured by admin, otherwise honest location link card) */}
            {settings.googleMapsEmbedUrl ? (
              <div className="rounded-2xl overflow-hidden border border-slate-200 aspect-[4/3]">
                <iframe
                  title="Solanki Hospital Location Map"
                  src={settings.googleMapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-full border-0"
                />
              </div>
            ) : (
              <div className="bg-[#F7F9FC] border border-slate-200 rounded-2xl p-6 space-y-3">
                <h3 className="text-sm font-bold text-[#0B1F3A]">Google Maps Location</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Exact coordinates are not guessed. Administrators can paste the verified Google Maps embed URL in <strong>Admin Dashboard → Settings</strong> to render the live map pin here.
                </p>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D7C85] hover:text-[#0B1F3A]"
                >
                  Search Kakua, Rohta, Agra on Google Maps
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>

          {/* Contact Enquiry Form */}
          <div className="lg:col-span-7">
            <div className="bg-[#F7F9FC] border border-slate-200 rounded-2xl p-6 sm:p-8">
              <h2 className="text-xl font-bold text-[#0B1F3A] mb-1">Send an Enquiry</h2>
              <p className="text-sm text-slate-600 mb-6">
                Messages submitted here are saved securely for review by the hospital reception team.
              </p>

              {sent ? (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 flex items-start gap-3 text-sm text-emerald-900">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold">Enquiry Saved Successfully</p>
                    <p className="text-xs mt-1">Thank you for contacting Solanki Hospital &amp; Pre Medical Center.</p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">Full Name *</label>
                      <input
                        type="text"
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0D7C85]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">Mobile Number *</label>
                      <input
                        type="tel"
                        value={form.mobileNumber}
                        onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D7C85]"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">Email (Optional)</label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0D7C85]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">Subject *</label>
                      <input
                        type="text"
                        value={form.subject}
                        onChange={(e) => setForm({ ...form, subject: e.target.value })}
                        placeholder="e.g. Pre-Medical Timing Enquiry"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0D7C85]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">Message *</label>
                    <textarea
                      rows={4}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0D7C85]"
                    />
                  </div>

                  {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center gap-2 text-xs text-red-700">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#0D7C85] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    Send Enquiry
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
