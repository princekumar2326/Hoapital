import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Stethoscope, UserCheck } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { ResilientImage } from '../components/ResilientImage';
import { SeoHead } from '../components/SeoHead';
import { fetchPublishedCollection } from '../lib/dataService';
import type { DoctorProfile } from '../lib/types';

export function DoctorsPage() {
  const [doctors, setDoctors] = useState<(DoctorProfile & { id: string })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      const remote = await fetchPublishedCollection<DoctorProfile>('doctors', 50);
      if (active) {
        setDoctors(remote.filter((d) => d.verified));
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <SeoHead
        title="Doctors & Medical Team | Solanki Hospital Agra"
        description="View verified doctor and medical team profiles at Solanki Hospital & Pre Medical Center, Agra."
      />
      <PageHero
        kicker="Medical Team"
        title="Our Doctors & Medical Professionals"
        description="We publish only verified doctor profiles, qualifications, and designations supplied directly by hospital administration."
      />

      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-72 bg-slate-100 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : doctors.length === 0 ? (
            <div className="max-w-2xl mx-auto bg-[#F7F9FC] border border-slate-200 rounded-2xl p-10 text-center">
              <div className="w-12 h-12 rounded-xl bg-[#EEF7F8] text-[#0D7C85] flex items-center justify-center mx-auto mb-4">
                <UserCheck className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-[#0B1F3A] mb-2">
                Verified Doctor Profiles Coming Soon
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                To uphold healthcare transparency, no placeholder names, qualifications, or registration details are shown. Administrators can add verified doctor profiles from the Admin Dashboard.
              </p>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#0D7C85] transition-colors"
              >
                Call Reception for Doctor Availability
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {doctors.map((doc) => (
                <div
                  key={doc.id}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <ResilientImage
                      src={doc.photoUrl}
                      alt={doc.name}
                      className="w-full aspect-[4/3]"
                      imgClassName="object-top"
                      fallbackLabel={doc.name}
                    />
                    <div className="p-6">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h2 className="text-lg font-bold text-[#0B1F3A]">{doc.name}</h2>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0D7C85] shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                        </span>
                      </div>
                      <p className="text-sm font-medium text-[#0D7C85]">{doc.designation}</p>
                      <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                        <Stethoscope className="w-3.5 h-3.5" />
                        {doc.qualification} · {doc.specialization}
                      </p>
                      {doc.bio && (
                        <p className="text-sm text-slate-600 mt-3 leading-relaxed">{doc.bio}</p>
                      )}
                      {doc.registrationNote && (
                        <p className="text-[11px] text-slate-500 mt-3 font-mono">{doc.registrationNote}</p>
                      )}
                    </div>
                  </div>
                  <div className="px-6 pb-6">
                    <Link
                      to={`/book-appointment?service=${encodeURIComponent('Consultation - ' + doc.name)}`}
                      className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#0D7C85] transition-colors"
                    >
                      Request Consultation
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
