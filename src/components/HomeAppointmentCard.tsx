import { useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, MessageCircle } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { createAppointment } from '../lib/dataService';
import {
  DEFAULT_EXAMINATION_SERVICES,
  DEFAULT_PRE_MEDICAL_SERVICES,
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

function tomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

export function HomeAppointmentCard() {
  const { settings } = useSite();
  const whatsappDigits = settings.whatsapp.replace(/\D/g, '') || '918104080258';

  const serviceOptions = [
    ...DEFAULT_PRE_MEDICAL_SERVICES.map((s) => s.title),
    ...DEFAULT_EXAMINATION_SERVICES.map((s) => s.title),
    'General Medical Consultation',
    'Treatment Consultation',
  ];

  const [form, setForm] = useState({
    fullName: '',
    mobileNumber: '',
    age: '',
    gender: 'Male' as 'Male' | 'Female' | 'Other' | 'Prefer not to say',
    city: '',
    recruitmentCategory: 'SSC GD' as RecruitmentCategoryName,
    serviceRequired: serviceOptions[0],
    preferredDate: tomorrowIso(),
    preferredTime: TIME_SLOTS[0],
    message: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const parsed = appointmentSchema.safeParse({ ...form, age: Number(form.age) });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Please check the required appointment fields.');
      return;
    }
    setSubmitting(true);
    try {
      const saved = await createAppointment({
        referenceNumber: generateReferenceNumber(),
        ...parsed.data,
      });
      setConfirmedRef(saved.referenceNumber);
    } catch {
      setError('Could not save your booking right now. Please try again or call +91 ' + settings.phone + '.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedRef) {
    return (
      <div className="bg-white rounded-3xl p-8 curevo-card-shadow-lg border border-slate-100 space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-[#EDF8F8] text-[#0F8B8D] flex items-center justify-center">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h3 className="text-xl font-bold text-[#0A2540]">Booking Request Saved</h3>
        <p className="text-sm text-slate-600 leading-relaxed">
          Thank you, <strong>{form.fullName}</strong>. Your pending appointment reference number is:
        </p>
        <div className="px-4 py-3 rounded-xl bg-[#F4F7FB] font-mono text-xl font-bold text-[#0E6BA8] tabular-nums inline-block">
          {confirmedRef}
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          <a
            href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(`Hello Solanki Hospital, my appointment reference is ${confirmedRef} (${form.fullName}, ${form.preferredDate}).`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#15803D] text-white text-sm font-semibold hover:bg-[#166534]"
          >
            <MessageCircle className="w-4 h-4" />
            Share on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => {
              setConfirmedRef(null);
              setForm({ ...form, fullName: '', mobileNumber: '', age: '', city: '', message: '' });
            }}
            className="px-5 py-2.5 rounded-full border border-slate-300 text-sm font-semibold text-[#0A2540] hover:bg-slate-50 cursor-pointer"
          >
            New Request
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white rounded-3xl p-6 sm:p-8 curevo-card-shadow-lg border border-slate-100 space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <input
          type="text"
          placeholder="Full Name *"
          value={form.fullName}
          onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          className="px-4 py-3 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E6BA8]"
        />
        <input
          type="tel"
          placeholder="Mobile Number *"
          value={form.mobileNumber}
          onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })}
          className="px-4 py-3 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm tabular-nums focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E6BA8]"
        />
        <input
          type="number"
          min={1}
          max={110}
          placeholder="Age *"
          value={form.age}
          onChange={(e) => setForm({ ...form, age: e.target.value })}
          className="px-4 py-3 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm tabular-nums focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E6BA8]"
        />
        <select
          value={form.gender}
          onChange={(e) => setForm({ ...form, gender: e.target.value as typeof form.gender })}
          className="px-4 py-3 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E6BA8]"
        >
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
          <option value="Prefer not to say">Prefer not to say</option>
        </select>
        <input
          type="text"
          placeholder="City / District *"
          value={form.city}
          onChange={(e) => setForm({ ...form, city: e.target.value })}
          className="px-4 py-3 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E6BA8]"
        />
        <select
          value={form.recruitmentCategory}
          onChange={(e) =>
            setForm({ ...form, recruitmentCategory: e.target.value as RecruitmentCategoryName })
          }
          className="px-4 py-3 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E6BA8]"
        >
          {RECRUITMENT_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
        <select
          value={form.serviceRequired}
          onChange={(e) => setForm({ ...form, serviceRequired: e.target.value })}
          className="sm:col-span-2 px-4 py-3 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E6BA8]"
        >
          {serviceOptions.map((svc) => (
            <option key={svc} value={svc}>{svc}</option>
          ))}
        </select>
        <input
          type="date"
          min={new Date().toISOString().split('T')[0]}
          value={form.preferredDate}
          onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
          className="px-4 py-3 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm tabular-nums focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E6BA8]"
        />
        <select
          value={form.preferredTime}
          onChange={(e) => setForm({ ...form, preferredTime: e.target.value })}
          className="px-4 py-3 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E6BA8]"
        >
          {TIME_SLOTS.map((slot) => (
            <option key={slot} value={slot}>{slot}</option>
          ))}
        </select>
        <textarea
          rows={2}
          placeholder="Message (Optional)"
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          className="sm:col-span-2 px-4 py-3 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E6BA8]"
        />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 flex items-center gap-2 text-xs text-red-700">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-[#0E6BA8] text-white text-sm font-semibold hover:bg-[#0A2540] disabled:opacity-60 transition-colors cursor-pointer"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          {submitting ? 'Submitting...' : 'Confirm Appointment'}
        </button>
        <a
          href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(`Hello Solanki Hospital, I would like to book an appointment for ${form.recruitmentCategory}.`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full border border-[#15803D] text-[#15803D] text-sm font-semibold hover:bg-emerald-50 transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          WhatsApp
        </a>
      </div>
    </form>
  );
}
