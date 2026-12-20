import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, MapPin, Phone } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { ResilientImage } from '../components/ResilientImage';
import { SeoHead } from '../components/SeoHead';
import { useSite } from '../context/SiteContext';
import { HOSPITAL_PHOTOS, MEDICAL_DISCLAIMER_TEXT } from '../lib/defaults';

export function AboutPage() {
  const { settings } = useSite();

  return (
    <div>
      <SeoHead
        title="About Us | Solanki Hospital & Pre Medical Center, Agra"
        description="Learn about Solanki Hospital & Pre Medical Center in Agra and our commitment to transparent preliminary medical guidance and patient-focused care."
      />
      <PageHero
        kicker="About Us"
        title="Your Health and Future Matter to Us"
        description="Serving Agra and recruitment aspirants with preliminary health screenings, medical awareness, and responsible healthcare consultations."
      />

      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-6 space-y-5 text-[15px] sm:text-base text-slate-600 leading-relaxed">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0A2540]">
              About Solanki Hospital &amp; Pre Medical Center
            </h2>
            <p>
              Solanki Hospital &amp; Pre Medical Center, Agra, is focused on providing healthcare
              services and pre-medical guidance for candidates preparing for defence and government
              recruitment examinations.
            </p>
            <p>
              Our aim is to help candidates understand their medical concerns and access appropriate
              preliminary examinations and professional consultation.
            </p>

            <div className="pt-4 space-y-3">
              <h3 className="text-lg font-bold text-[#0A2540]">Core Commitments</h3>
              {[
                'Transparent preliminary assessments explained clearly',
                'Respectful and confidential outpatient consultations',
                'Encouraging verification against official recruitment medical boards',
                'Treatment consultations strictly subject to clinical evaluation and availability',
              ].map((point) => (
                <div key={point} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-[#0F8B8D] mt-1 shrink-0" />
                  <span>{point}</span>
                </div>
              ))}
            </div>

            <div className="mt-8 bg-[#F4F7FB] border border-slate-200 rounded-2xl p-6">
              <h3 className="text-sm font-bold text-[#0A2540] mb-2">Medical Disclaimer</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{MEDICAL_DISCLAIMER_TEXT}</p>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <ResilientImage
                src={HOSPITAL_PHOTOS.image1}
                alt="Solanki Hospital & Pre Medical Center Photo 1"
                className="col-span-2 w-full aspect-[4/3] rounded-2xl curevo-card-shadow"
              />
              <ResilientImage
                src={HOSPITAL_PHOTOS.image2}
                alt="Solanki Hospital & Pre Medical Center Photo 2"
                className="w-full aspect-[4/3] rounded-2xl curevo-card-shadow"
              />
              <ResilientImage
                src={HOSPITAL_PHOTOS.image3}
                alt="Solanki Hospital & Pre Medical Center Photo 3"
                className="w-full aspect-[4/3] rounded-2xl curevo-card-shadow"
              />
            </div>

            <div className="bg-[#0A2540] text-white rounded-2xl p-6 space-y-3">
              <h3 className="text-lg font-bold">Visit Our Center</h3>
              <div className="flex items-start gap-2.5 text-sm text-slate-300">
                <MapPin className="w-4 h-4 text-[#6EC1E4] mt-0.5 shrink-0" />
                <span>{settings.address}</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-slate-300">
                <Phone className="w-4 h-4 text-[#6EC1E4] shrink-0" />
                <span className="tabular-nums">+91 {settings.phone}</span>
              </div>
              <div className="pt-2">
                <Link
                  to="/book-appointment"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0E6BA8] text-white text-sm font-semibold hover:bg-[#0F8B8D] transition-colors"
                >
                  Book Appointment
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
