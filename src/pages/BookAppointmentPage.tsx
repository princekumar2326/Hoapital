import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { useSite } from '../context/SiteContext';
import { createAppointment } from '../lib/dataService';
import {
  DEFAULT_EXAMINATION_SERVICES,
  DEFAULT_PRE_MEDICAL_SERVICES,
  MEDICAL_DISCLAIMER_TEXT,
  RECRUITMENT_OPTIONS,
} from '../lib/defaults';
import type { RecruitmentCategoryName } from '../lib/types';
import { appointmentSchema, generateReferenceNumber } from '../lib/validation';

const TIME_SLOTS = [
  '09:00 AM - 10:30 AM',
  '10:30 AM - 12:00 PM',
  '12:00 PM - 01:30 PM',
  '02:30 PM - 04:00 PM',
  '04:00 PM - 05:30 PM',
];

function getTomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

export function BookAppointmentPage() {
  const { settings } = useSite();
  const [searchParams] = useSearchParams();

  const initialCategory = useMemo(() => {
    const raw = searchParams.get('category') || 'SSC GD';
    const found = RECRUITMENT_OPTIONS.find(
      (opt) => opt.toLowerCase() === raw.toLowerCase()
    );
    return (found || 'SSC GD') as RecruitmentCategoryName;
  }, [searchParams]);

  const initialService = searchParams.get('service') || 'SSC GD Pre-Medical Checkup';

  const serviceOptions = useMemo(() => {
    const base = [
      ...DEFAULT_PRE_MEDICAL_SERVICES.map((s) => s.title),
      ...DEFAULT_EXAMINATION_SERVICES.map((s) => s.title),
      'General Medical Consultation',
      'Treatment Consultation',
    ];
    if (initialService && !base.includes(initialService)) {
      return [initialService, ...base];
    }
    return base;
  }, [initialService]);

  const [form, setForm] = useState({
    fullName: '',
    mobileNumber: '',
    age: '',
    gender: 'Male' as 'Male' | 'Female' | 'Other' | 'Prefer not to say',
    city: '',
    recruitmentCategory: initialCategory,
    serviceRequired: initialService,
    preferredDate: getTomorrowIso(),
    preferredTime: TIME_SLOTS[0],
    message: '',
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  const whatsappDigits = settings.whatsapp.replace(/\D/g, '') || '918104080258';
  const whatsappText = encodeURIComponent(
    `Hello Solanki Hospital & Pre Medical Center, I would like to enquire about an appointment.\nName: ${form.fullName || '-'}\nCategory: ${form.recruitmentCategory}\nService: ${form.serviceRequired}\nPreferred Date: ${form.preferredDate}`
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    setSubmitError('');

    const parsed = appointmentSchema.safeParse({
      ...form,
      age: Number(form.age),
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || 'form');
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const refNum = generateReferenceNumber();
      const saved = await createAppointment({
        referenceNumber: refNum,
        ...parsed.data,
      });
      setConfirmedRef(saved.referenceNumber);
      window.scrollTo({ top: 120, behavior: 'smooth' });
    } catch {
      setSubmitError(
        'We could not save your appointment to the database right now. Please try again or call reception at +91 ' +
          settings.phone +
          '.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <SeoHead
        title="Book Appointment | Solanki Hospital & Pre Medical Center"
        description="Submit your appointment request online for pre-medical checkups or healthcare consultation at Solanki Hospital & Pre Medical Center, Agra."
      />
      <PageHero
        kicker="Appointment Desk"
        title="Book an Appointment"
        description="Submit your details to register a pending appointment request directly in our hospital database and receive a booking reference number."
      />

      <section className="py-12 lg:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Form Area */}
          <div className="lg:col-span-8">
            {confirmedRef ? (
              <div className="bg-[#EEF7F8] border border-[#0D7C85]/30 rounded-2xl p-8 sm:p-10 space-y-5">
                <div className="w-12 h-12 rounded-full bg-[#0D7C85] text-white flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-semibold tracking-wider uppercase text-[#0D7C85]">
                    Request Saved in Database
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] mt-1">
                    Appointment Request Received
                  </h2>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    Thank you, <strong>{form.fullName}</strong>. Your request has been saved with status <strong>Pending</strong>. Our reception desk will confirm your final time slot.
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-500">Booking Reference Number</p>
                    <p className="text-2xl font-mono font-bold text-[#0B1F3A] tabular-nums">
                      {confirmedRef}
                    </p>
                  </div>
                  <div className="text-xs text-slate-600 space-y-0.5 sm:text-right">
                    <p>Date: <span className="font-semibold tabular-nums">{form.preferredDate}</span></p>
                    <p>Slot: <span className="font-semibold">{form.preferredTime}</span></p>
                    <p>Category: <span className="font-semibold">{form.recruitmentCategory}</span></p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(`Hello Solanki Hospital, my booking reference number is ${confirmedRef} (${form.fullName}, ${form.preferredDate}). Please confirm my slot.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#15803D] text-white text-sm font-semibold hover:bg-[#166534]"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Share Ref on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedRef(null);
                      setForm({
                        ...form,
                        fullName: '',
                        mobileNumber: '',
                        age: '',
                        city: '',
                        message: '',
                      });
                    }}
                    className="px-5 py-2.5 rounded-lg bg-white border border-slate-300 text-sm font-semibold text-[#0B1F3A] hover:border-[#0B1F3A] cursor-pointer"
                  >
                    Book Another Appointment
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="bg-[#F7F9FC] border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="fullName" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      id="fullName"
                      type="text"
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      placeholder="Enter your full name"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0D7C85]"
                    />
                    {fieldErrors.fullName && (
                      <p className="text-xs text-red-600 mt-1">{fieldErrors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="mobileNumber" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                      Mobile Number *
                    </label>
                    <input
                      id="mobileNumber"
                      type="tel"
                      inputMode="tel"
                      value={form.mobileNumber}
                      onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })}
                      placeholder="10-digit mobile number"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D7C85]"
                    />
                    {fieldErrors.mobileNumber && (
                      <p className="text-xs text-red-600 mt-1">{fieldErrors.mobileNumber}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="age" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                      Age *
                    </label>
                    <input
                      id="age"
                      type="number"
                      min={1}
                      max={110}
                      value={form.age}
                      onChange={(e) => setForm({ ...form, age: e.target.value })}
                      placeholder="e.g. 21"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D7C85]"
                    />
                    {fieldErrors.age && (
                      <p className="text-xs text-red-600 mt-1">{fieldErrors.age}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="gender" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                      Gender *
                    </label>
                    <select
                      id="gender"
                      value={form.gender}
                      onChange={(e) =>
                        setForm({ ...form, gender: e.target.value as typeof form.gender })
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0D7C85]"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="city" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                      City / District *
                    </label>
                    <input
                      id="city"
                      type="text"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      placeholder="e.g. Agra"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0D7C85]"
                    />
                    {fieldErrors.city && (
                      <p className="text-xs text-red-600 mt-1">{fieldErrors.city}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="recruitmentCategory" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                      Recruitment Category *
                    </label>
                    <select
                      id="recruitmentCategory"
                      value={form.recruitmentCategory}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          recruitmentCategory: e.target.value as RecruitmentCategoryName,
                        })
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0D7C85]"
                    >
                      {RECRUITMENT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="serviceRequired" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                      Service Required *
                    </label>
                    <select
                      id="serviceRequired"
                      value={form.serviceRequired}
                      onChange={(e) => setForm({ ...form, serviceRequired: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0D7C85]"
                    >
                      {serviceOptions.map((svc) => (
                        <option key={svc} value={svc}>{svc}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="preferredDate" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                      Preferred Date *
                    </label>
                    <input
                      id="preferredDate"
                      type="date"
                      min={new Date().toISOString().split('T')[0]}
                      value={form.preferredDate}
                      onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0D7C85]"
                    />
                    {fieldErrors.preferredDate && (
                      <p className="text-xs text-red-600 mt-1">{fieldErrors.preferredDate}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="preferredTime" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                      Preferred Time Slot *
                    </label>
                    <select
                      id="preferredTime"
                      value={form.preferredTime}
                      onChange={(e) => setForm({ ...form, preferredTime: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0D7C85]"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>{slot}</option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="message" className="block text-xs font-semibold text-[#0B1F3A] mb-1.5">
                      Additional Message (Optional)
                    </label>
                    <textarea
                      id="message"
                      rows={3}
                      maxLength={1000}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Any specific question or concern you would like reception to note..."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0D7C85]"
                    />
                  </div>
                </div>

                {submitError && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-2.5 text-sm text-red-800">
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-lg bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#0D7C85] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    {submitting ? 'Saving Booking...' : 'Submit Appointment Request'}
                  </button>
                  <a
                    href={`https://wa.me/${whatsappDigits}?text=${whatsappText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-[#15803D] text-[#15803D] bg-white text-sm font-semibold hover:bg-emerald-50 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Enquire on WhatsApp
                  </a>
                </div>

                <p className="text-[11px] text-slate-500 leading-relaxed">
                  By submitting this form, you acknowledge our{' '}
                  <Link to="/privacy-policy" className="underline hover:text-[#0B1F3A]">Privacy Policy</Link> and{' '}
                  <Link to="/medical-disclaimer" className="underline hover:text-[#0B1F3A]">Medical Disclaimer</Link>.
                </p>
              </form>
            )}
          </div>

          {/* Right Info Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-[#0B1F3A] text-white rounded-2xl p-6 space-y-4">
              <h3 className="text-lg font-bold">Direct Assistance</h3>
              <div className="flex items-start gap-2.5 text-sm text-slate-300">
                <MapPin className="w-4 h-4 text-[#D5B56E] mt-0.5 shrink-0" />
                <span>{settings.address}</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-slate-300">
                <Phone className="w-4 h-4 text-[#D5B56E] shrink-0" />
                <a href={`tel:+91${settings.phone.replace(/\D/g, '')}`} className="hover:text-white tabular-nums">
                  +91 {settings.phone}
                </a>
              </div>
              <p className="text-xs text-slate-400 pt-2 border-t border-white/10">
                Hours: {settings.openingHours}
              </p>
            </div>

            <div className="bg-[#F7F9FC] border border-slate-200 rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0B1F3A]">
                <ShieldCheck className="w-4 h-4 text-[#0D7C85]" />
                Important Note
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{MEDICAL_DISCLAIMER_TEXT}</p>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
