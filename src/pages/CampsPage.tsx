import { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Clock, ExternalLink, Loader2, MapPin } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { ResilientImage } from '../components/ResilientImage';
import { SeoHead } from '../components/SeoHead';
import { useSite } from '../context/SiteContext';
import { createCampRegistration, fetchPublishedCollection } from '../lib/dataService';
import { BRAND_IMAGES, RECRUITMENT_OPTIONS } from '../lib/defaults';
import { campRegistrationSchema } from '../lib/validation';
import type { MedicalCamp } from '../lib/types';

export function CampsPage() {
  const { settings } = useSite();
  const [camps, setCamps] = useState<(MedicalCamp & { id: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCamp, setSelectedCamp] = useState<(MedicalCamp & { id: string }) | null>(null);
  const [form, setForm] = useState({ fullName: '', mobileNumber: '', city: '', recruitmentInterest: 'SSC GD' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      const remote = await fetchPublishedCollection<MedicalCamp>('medical_camps', 40);
      if (active) {
        setCamps(remote.sort((a, b) => b.campDate.localeCompare(a.campDate)));
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const upcoming = camps.filter((c) => c.isUpcoming);
  const past = camps.filter((c) => !c.isUpcoming);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCamp) return;
    setError('');
    setSuccessMsg('');
    const parsed = campRegistrationSchema.safeParse({
      campId: selectedCamp.id,
      campTitle: selectedCamp.title,
      ...form,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Please check your registration details.');
      return;
    }
    setSubmitting(true);
    try {
      await createCampRegistration(parsed.data);
      setSuccessMsg(`Registration saved for ${selectedCamp.title}. Our team will share updates if needed.`);
      setForm({ fullName: '', mobileNumber: '', city: '', recruitmentInterest: 'SSC GD' });
    } catch {
      setError('Could not save your registration right now. Please try again or call reception.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <SeoHead
        title="Medical Camps & Awareness | Solanki Hospital Agra"
        description="Upcoming medical camps, pre-medical awareness drives, and candidate registration at Solanki Hospital & Pre Medical Center, Agra."
      />
      <PageHero
        kicker="Community Outreach"
        title="Medical Camps & Pre-Medical Awareness"
        description="View scheduled screening camps, awareness sessions, and online candidate registration details managed directly by our hospital team."
      />

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 space-y-14">
          {/* Upcoming */}
          <div>
            <h2 className="text-2xl font-bold text-[#0B1F3A] mb-6">Upcoming Medical Camps</h2>
            {loading ? (
              <div className="h-44 bg-slate-100 rounded-2xl animate-pulse" />
            ) : upcoming.length === 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#F7F9FC] border border-slate-200 rounded-2xl p-6 sm:p-8">
                <div className="lg:col-span-5">
                  <ResilientImage
                    src={BRAND_IMAGES.medicalCamp}
                    alt="Representative health awareness camp visual"
                    className="w-full aspect-[16/10] rounded-xl"
                  />
                </div>
                <div className="lg:col-span-7">
                  <h3 className="text-xl font-bold text-[#0B1F3A] mb-2">
                    Upcoming Medical Camps Will Be Announced Soon.
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-5">
                    When new camp dates are finalized by the hospital team, they will appear here with online registration. You can also check our official Instagram and YouTube channels for announcements.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <a
                      href={settings.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#0D7C85]"
                    >
                      Follow Instagram Updates
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {upcoming.map((camp) => (
                  <div key={camp.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between">
                    <div>
                      <ResilientImage
                        src={camp.imageUrl || BRAND_IMAGES.medicalCamp}
                        alt={camp.title}
                        className="w-full aspect-[16/9]"
                      />
                      <div className="p-6">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#0D7C85] mb-2">
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Calendar className="w-3.5 h-3.5" /> {camp.campDate}
                          </span>
                          {camp.timeRange && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" /> {camp.timeRange}
                              </span>
                            </>
                          )}
                        </div>
                        <h3 className="text-lg font-bold text-[#0B1F3A] mb-1">{camp.title}</h3>
                        <p className="text-xs text-slate-600 flex items-center gap-1.5 mb-3">
                          <MapPin className="w-3.5 h-3.5 text-[#0D7C85]" /> {camp.location}
                        </p>
                        {camp.description && (
                          <p className="text-sm text-slate-600 leading-relaxed">{camp.description}</p>
                        )}
                      </div>
                    </div>
                    <div className="px-6 pb-6">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCamp(camp);
                          setError('');
                          setSuccessMsg('');
                        }}
                        className="w-full py-2.5 rounded-lg bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#0D7C85] transition-colors cursor-pointer"
                      >
                        Register Now
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Registration Form Drawer / Card */}
          {selectedCamp && (
            <div className="bg-[#F7F9FC] border border-[#0D7C85]/30 rounded-2xl p-6 sm:p-8 max-w-2xl">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <p className="text-xs font-semibold text-[#0D7C85] uppercase">Camp Registration</p>
                  <h3 className="text-xl font-bold text-[#0B1F3A]">{selectedCamp.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCamp(null)}
                  className="text-xs font-semibold text-slate-500 hover:text-[#0B1F3A] cursor-pointer"
                >
                  Close
                </button>
              </div>

              {successMsg ? (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start gap-3 text-sm text-emerald-900">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 mt-0.5 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              ) : (
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0D7C85]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Number *</label>
                      <input
                        type="tel"
                        required
                        value={form.mobileNumber}
                        onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0D7C85]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                      <input
                        type="text"
                        value={form.city}
                        onChange={(e) => setForm({ ...form, city: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0D7C85]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Recruitment Interest</label>
                      <select
                        value={form.recruitmentInterest}
                        onChange={(e) => setForm({ ...form, recruitmentInterest: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0D7C85]"
                      >
                        {RECRUITMENT_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  {error && <p className="text-xs font-medium text-red-600">{error}</p>}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#0D7C85] text-white text-sm font-semibold hover:bg-[#0A6269] disabled:opacity-60 cursor-pointer"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    Confirm Registration
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Past Camps */}
          {past.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold text-[#0B1F3A] mb-6">Past Awareness Camps</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {past.map((camp) => (
                  <div key={camp.id} className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                    <ResilientImage
                      src={camp.imageUrl || BRAND_IMAGES.medicalCamp}
                      alt={camp.title}
                      className="w-full aspect-[16/10]"
                    />
                    <div className="p-4">
                      <p className="text-xs text-slate-500 tabular-nums">{camp.campDate} · {camp.location}</p>
                      <h3 className="text-sm font-bold text-[#0B1F3A] mt-1">{camp.title}</h3>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
