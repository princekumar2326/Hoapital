import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, Stethoscope } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { fetchPublishedCollection } from '../lib/dataService';
import { DEFAULT_TREATMENTS } from '../lib/defaults';
import type { ServiceItem } from '../lib/types';

export function TreatmentsPage() {
  const [treatments, setTreatments] = useState<ServiceItem[]>(DEFAULT_TREATMENTS);

  useEffect(() => {
    let active = true;
    (async () => {
      const remote = await fetchPublishedCollection<ServiceItem>('services', 80);
      if (!active || remote.length === 0) return;
      const list = remote.filter((s) => s.category === 'treatment').sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
      if (list.length) setTreatments(list);
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <SeoHead
        title="Medical Treatments Information | Solanki Hospital Agra"
        description="Educational overviews for varicose veins, piles, DNS, pilonidal sinus, hernia, hydrocele, and more. Subject to actual availability and medical consultation."
      />
      <PageHero
        kicker="Educational Overview"
        title="Medical Conditions & Treatment Information"
        description="General educational information on common conditions discussed during clinical consultations. Availability of any procedure must be confirmed with the hospital."
      />

      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-8">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 text-sm text-amber-950">
          <AlertCircle className="w-5 h-5 text-amber-700 mt-0.5 shrink-0" />
          <p>
            No guaranteed cures, guaranteed recruitment fitness, or fixed recovery timelines are implied. All treatment decisions require in-person evaluation by a qualified medical professional.
          </p>
        </div>
      </div>

      <section className="py-12 pb-20 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {treatments.map((item) => (
            <div
              key={item.id || item.title}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between hover:border-[#0D7C85]/50 transition-colors"
            >
              <div>
                <div className="w-10 h-10 rounded-lg bg-[#F7F9FC] border border-slate-200 text-[#0B1F3A] flex items-center justify-center mb-4">
                  <Stethoscope className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-bold text-[#0B1F3A] mb-2">{item.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                <p className="text-xs text-slate-500 mt-3">
                  {item.availabilityNote || 'Availability subject to confirmation at the hospital'}
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100">
                <Link
                  to={`/book-appointment?service=${encodeURIComponent(item.title + ' Consultation')}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D7C85] hover:text-[#0B1F3A]"
                >
                  Consult Doctor <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
