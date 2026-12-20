import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ExternalLink, Info, ShieldCheck } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { SeoHead } from '../components/SeoHead';
import { fetchPublishedCollection } from '../lib/dataService';
import {
  DEFAULT_EXAMINATION_SERVICES,
  DEFAULT_RECRUITMENT_GUIDES,
  MEDICAL_DISCLAIMER_TEXT,
} from '../lib/defaults';
import type { RecruitmentGuide } from '../lib/types';

export function RecruitmentDetailPage() {
  const { slug = 'ssc-gd' } = useParams();
  const [guides, setGuides] = useState<RecruitmentGuide[]>(DEFAULT_RECRUITMENT_GUIDES);

  useEffect(() => {
    let active = true;
    (async () => {
      const remote = await fetchPublishedCollection<RecruitmentGuide>('recruitment_categories', 25);
      if (!active || remote.length === 0) return;
      const merged = DEFAULT_RECRUITMENT_GUIDES.map((def) => {
        const match = remote.find((r) => r.slug === def.slug);
        return match ? { ...def, ...match } : def;
      });
      setGuides(merged);
    })();
    return () => {
      active = false;
    };
  }, []);

  const current =
    guides.find((g) => g.slug === slug) ||
    guides[0];

  const categoryParam = current.name.replace('Indian ', '').replace('State ', '');

  return (
    <div>
      <SeoHead
        title={`${current.name} Medical Guidance | Solanki Hospital Agra`}
        description={`Preliminary pre-medical awareness and checkup information for ${current.name} recruitment aspirants at Solanki Hospital & Pre Medical Center, Agra.`}
      />
      <PageHero
        dark
        kicker="Recruitment Pre-Medical Guidance"
        title={`${current.name} Medical Guidance`}
        description={current.summary}
      />

      <section className="py-12 lg:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Main Column */}
          <div className="lg:col-span-8 space-y-8">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B1F3A]"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Link>

            <div>
              <h2 className="text-2xl font-bold text-[#0B1F3A] mb-3">
                Preliminary Checkup Overview
              </h2>
              <p className="text-[15px] text-slate-600 leading-relaxed whitespace-pre-line">
                {current.checkupNotes ||
                  'General preliminary screening covers vision, colour vision, ENT, dental, chest, posture, joint mobility, and baseline health observations.'}
              </p>
              {current.lastVerifiedDate && (
                <p className="text-xs text-slate-500 mt-3">
                  Last review note: {current.lastVerifiedDate}
                </p>
              )}
            </div>

            <div className="bg-[#EEF7F8] border border-[#0D7C85]/20 rounded-xl p-5 flex items-start gap-3">
              <Info className="w-5 h-5 text-[#0D7C85] mt-0.5 shrink-0" />
              <div className="text-sm text-[#0B1F3A] space-y-2">
                <p className="font-semibold">Official Standards Notice</p>
                <p className="text-slate-700 leading-relaxed">
                  Unverified recruitment medical standards are intentionally not published here. Always refer to the official recruitment notification and authorized medical board instructions for exact eligibility criteria.
                </p>
                {current.officialNotificationUrl && (
                  <a
                    href={current.officialNotificationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#0D7C85] font-semibold hover:underline"
                  >
                    Visit Official Portal
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold text-[#0B1F3A] mb-4">
                Common Preliminary Examination Areas
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DEFAULT_EXAMINATION_SERVICES.map((exam) => (
                  <div
                    key={exam.id}
                    className="border border-slate-200 rounded-lg px-4 py-3 flex items-center gap-2.5 text-sm text-slate-700"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#0D7C85] shrink-0" />
                    <span className="font-medium">{exam.title}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#F7F9FC] border border-slate-200 rounded-xl p-5 text-xs text-slate-600 leading-relaxed">
              <strong className="text-[#0B1F3A]">Medical Disclaimer: </strong>
              {MEDICAL_DISCLAIMER_TEXT}
            </div>
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-[#0B1F3A] text-white rounded-2xl p-6 space-y-4">
              <h3 className="text-lg font-bold">Book {current.name} Pre-Medical</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Schedule a preliminary consultation at Solanki Hospital &amp; Pre Medical Center, Agra.
              </p>
              <Link
                to={`/book-appointment?category=${encodeURIComponent(categoryParam)}&service=${encodeURIComponent(current.name + ' Pre-Medical Checkup')}`}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#0D7C85] text-white text-sm font-semibold hover:bg-[#0A6269] transition-colors"
              >
                Book Appointment
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="bg-[#F7F9FC] border border-slate-200 rounded-2xl p-6">
              <h3 className="text-sm font-bold text-[#0B1F3A] mb-3">All Recruitment Categories</h3>
              <div className="grid grid-cols-2 gap-2">
                {guides.map((g) => (
                  <Link
                    key={g.slug}
                    to={`/recruitment/${g.slug}`}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                      g.slug === current.slug
                        ? 'bg-[#0B1F3A] text-white'
                        : 'bg-white border border-slate-200 text-slate-700 hover:border-[#0D7C85]'
                    }`}
                  >
                    {g.name}
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
