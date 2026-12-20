import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Info } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { ServiceIcon } from '../components/ServiceIcon';
import { fetchPublishedCollection } from '../lib/dataService';
import { DEFAULT_EXAMINATION_SERVICES, DEFAULT_PRE_MEDICAL_SERVICES } from '../lib/defaults';
import type { ServiceItem } from '../lib/types';

export function ServicesPage() {
  const [preMedical, setPreMedical] = useState<ServiceItem[]>(DEFAULT_PRE_MEDICAL_SERVICES);
  const [examinations, setExaminations] = useState<ServiceItem[]>(DEFAULT_EXAMINATION_SERVICES);

  useEffect(() => {
    let active = true;
    (async () => {
      const remote = await fetchPublishedCollection<ServiceItem>('services', 80);
      if (!active || remote.length === 0) return;
      const pm = remote.filter((s) => s.category === 'pre-medical').sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
      const ex = remote.filter((s) => s.category === 'examination').sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
      if (pm.length) setPreMedical(pm);
      if (ex.length) setExaminations(ex);
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <SeoHead
        title="Our Services & Examinations | Solanki Hospital Agra"
        description="Explore pre-medical checkup services for SSC GD, Army, Airforce, CAPF, Police, and 12 preliminary medical examinations offered for health awareness in Agra."
      />
      <PageHero
        kicker="Clinical Services"
        title="Pre-Medical Services & Preliminary Examinations"
        description="Structured outpatient assessments helping defence and government recruitment aspirants gain clarity before official medical board reviews."
      />

      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-8">
        <div className="bg-[#EEF7F8] border border-[#0D7C85]/20 rounded-xl p-4 flex items-start gap-3 text-sm text-[#0B1F3A]">
          <Info className="w-5 h-5 text-[#0D7C85] mt-0.5 shrink-0" />
          <p>
            All examinations listed below are <strong>preliminary awareness assessments</strong> and do not constitute official recruitment medical certifications or fitness guarantees.
          </p>
        </div>
      </div>

      {/* Pre-Medical Services */}
      <section className="py-10 pb-16 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] mb-2">
            A. Pre-Medical Services
          </h2>
          <p className="text-sm text-slate-600 mb-8">
            Guidance and screening checkups organized by recruitment category.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {preMedical.map((item) => (
              <div
                key={item.id || item.title}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between hover:border-[#0D7C85]/50 transition-colors"
              >
                <div>
                  <div className="w-10 h-10 rounded-lg bg-[#EEF7F8] text-[#0D7C85] flex items-center justify-center mb-4">
                    <ServiceIcon name={item.iconName} />
                  </div>
                  <h3 className="text-base font-bold text-[#0B1F3A] mb-2">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                </div>
                <Link
                  to={`/book-appointment?service=${encodeURIComponent(item.title)}`}
                  className="mt-5 pt-3 border-t border-slate-100 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D7C85] hover:text-[#0B1F3A]"
                >
                  Book Checkup <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Preliminary Medical Examinations */}
      <section className="py-16 bg-[#F7F9FC] border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] mb-2">
            B. Medical Examinations
          </h2>
          <p className="text-sm text-slate-600 mb-8">
            Individual clinical screening checks available subject to appointment confirmation.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {examinations.map((item) => (
              <div
                key={item.id || item.title}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between hover:border-[#0D7C85]/50 transition-colors"
              >
                <div>
                  <div className="w-10 h-10 rounded-lg bg-[#0B1F3A] text-white flex items-center justify-center mb-4">
                    <ServiceIcon name={item.iconName} />
                  </div>
                  <h3 className="text-base font-bold text-[#0B1F3A] mb-2">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                </div>
                <Link
                  to={`/book-appointment?service=${encodeURIComponent(item.title)}`}
                  className="mt-5 pt-3 border-t border-slate-100 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D7C85] hover:text-[#0B1F3A]"
                >
                  Request Assessment <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/treatments"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#0D7C85] transition-colors"
            >
              Explore Medical Treatment Information
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
