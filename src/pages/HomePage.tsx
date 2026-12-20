import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  HeartHandshake,
  Instagram,
  MapPin,
  Phone,
  ShieldCheck,
  Stethoscope,
  UserCheck,
  Users,
  X,
  Youtube,
} from 'lucide-react';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { FaqAccordion } from '../components/FaqAccordion';
import { HomeAppointmentCard } from '../components/HomeAppointmentCard';
import { ResilientImage } from '../components/ResilientImage';
import { SeoHead } from '../components/SeoHead';
import { ServiceIcon } from '../components/ServiceIcon';
import { useSite } from '../context/SiteContext';
import { fetchPublishedCollection } from '../lib/dataService';
import {
  DEFAULT_EXAMINATION_SERVICES,
  DEFAULT_FAQS,
  DEFAULT_PRE_MEDICAL_SERVICES,
  DEFAULT_TREATMENTS,
  HOSPITAL_PHOTOS,
  MEDICAL_DISCLAIMER_TEXT,
  SUPPLIED_HOSPITAL_GALLERY,
} from '../lib/defaults';
import type {
  DoctorProfile,
  FaqItem,
  GalleryItem,
  MedicalCamp,
  ServiceCategoryType,
  ServiceItem,
  TestimonialItem,
  VideoEntry,
} from '../lib/types';

const WHY_CHOOSE_CARDS = [
  {
    icon: HeartHandshake,
    title: 'Patient-Focused Care',
    desc: 'Respectful consultations built around listening carefully to each visitor’s concerns.',
  },
  {
    icon: ShieldCheck,
    title: 'Pre-Medical Guidance',
    desc: 'Structured awareness checkups for candidates preparing for defence and government recruitment.',
  },
  {
    icon: ClipboardCheck,
    title: 'Medical Awareness',
    desc: 'Clear educational information so aspirants understand common health screening areas early.',
  },
  {
    icon: Stethoscope,
    title: 'Professional Consultation',
    desc: 'Clinical evaluations and treatment pathways guided by qualified professionals subject to availability.',
  },
  {
    icon: Users,
    title: 'Healthcare Services',
    desc: 'Outpatient medical services and baseline screenings under one roof at Rohta, Agra.',
  },
  {
    icon: UserCheck,
    title: 'Candidate Support',
    desc: 'Simple appointment scheduling via website, phone, or WhatsApp with responsive desk support.',
  },
];

const HOW_WE_WORK_STEPS = [
  {
    step: '01',
    title: 'Schedule Consultation',
    desc: 'Choose your preferred date, time slot, and recruitment category online, by phone, or via WhatsApp.',
    points: ['Receive a booking reference ID', 'Flexible outpatient timing enquiry', 'Quick WhatsApp coordination'],
    image: HOSPITAL_PHOTOS.image2,
  },
  {
    step: '02',
    title: 'Medical Assessment',
    desc: 'Undergo preliminary clinical screening focused on awareness of vision, ENT, dental, posture, and baseline wellness.',
    points: ['Clear, respectful examination flow', 'Covers common screening observations', 'Not an official recruitment certificate'],
    image: HOSPITAL_PHOTOS.image3,
  },
  {
    step: '03',
    title: 'Professional Guidance',
    desc: 'Review findings in plain language and learn whether follow-up consultation with a specialist is recommended.',
    points: ['Honest discussion without guarantees', 'Check official notification standards', 'Ongoing guidance via reception'],
    image: HOSPITAL_PHOTOS.image4,
  },
];

const DEFENCE_HIGHLIGHT_CARDS = [
  { slug: 'ssc-gd', name: 'SSC GD', desc: 'Preliminary checkup awareness for Staff Selection Commission Constable (GD) candidates.' },
  { slug: 'army', name: 'Indian Army', desc: 'Pre-recruitment screening guidance covering general wellness, vision, ENT, and posture.' },
  { slug: 'airforce', name: 'Indian Airforce', desc: 'General medical awareness for Airforce recruitment tracks — always verify official branch rules.' },
  { slug: 'capf', name: 'CAPF', desc: 'Structured preliminary review for Central Armed Police Forces recruitment aspirants.' },
  { slug: 'state-police', name: 'Police Recruitment', desc: 'Baseline outpatient medical consultation for State Police and RPF candidates.' },
  { slug: 'group-d', name: 'Other Govt. Recruitment', desc: 'General health awareness guidance for Group D, CRPF, BSF, CISF, ITBP, and SSB tracks.' },
];

export function HomePage() {
  const { settings } = useSite();
  const [specialtyTab, setSpecialtyTab] = useState<ServiceCategoryType>('pre-medical');
  const [activeStep, setActiveStep] = useState(0);
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const [services, setServices] = useState<ServiceItem[]>([
    ...DEFAULT_PRE_MEDICAL_SERVICES,
    ...DEFAULT_EXAMINATION_SERVICES,
    ...DEFAULT_TREATMENTS,
  ]);
  const [doctors, setDoctors] = useState<(DoctorProfile & { id: string })[]>([]);
  const [camps, setCamps] = useState<(MedicalCamp & { id: string })[]>([]);
  const [videos, setVideos] = useState<(VideoEntry & { id: string })[]>([]);
  const [testimonials, setTestimonials] = useState<(TestimonialItem & { id: string })[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>(DEFAULT_FAQS);

  useEffect(() => {
    let active = true;
    (async () => {
      const [remSvc, remDocs, remCamps, remVids, remRev, remFaqs] = await Promise.all([
        fetchPublishedCollection<ServiceItem>('services', 60),
        fetchPublishedCollection<DoctorProfile>('doctors', 6),
        fetchPublishedCollection<MedicalCamp>('medical_camps', 6),
        fetchPublishedCollection<VideoEntry>('videos', 3),
        fetchPublishedCollection<TestimonialItem>('testimonials', 6),
        fetchPublishedCollection<FaqItem>('faqs', 20),
      ]);
      if (!active) return;
      if (remSvc.length > 0) setServices([...remSvc].sort((a, b) => (a.order ?? 99) - (b.order ?? 99)));
      setDoctors(remDocs.filter((d) => d.verified));
      setCamps(remCamps.filter((c) => c.isUpcoming));
      setVideos(remVids);
      setTestimonials(remRev.filter((t) => t.consentObtained && t.verified));
      if (remFaqs.length > 0) setFaqs([...remFaqs].sort((a, b) => (a.order ?? 99) - (b.order ?? 99)));
    })();
    return () => {
      active = false;
    };
  }, []);

  const visibleSpecialties = services.filter((s) => s.category === specialtyTab).slice(0, 6);
  const currentStep = HOW_WE_WORK_STEPS[activeStep];

  return (
    <div className="bg-white text-[#0A2540]">
      <SeoHead
        title="Solanki Hospital & Pre Medical Center, Agra"
        description="Leading medical care and trusted pre-medical guidance for SSC GD, Army, Airforce, CAPF, and Police aspirants in Kakua, Rohta, Agra."
      />

      {/* 1. CUREVO-INSPIRED HERO SECTION */}
      <section className="curevo-hero-bg relative overflow-hidden border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-12 pb-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Hero Left Copy */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-6"
            >
              <p className="text-xs font-semibold tracking-wider uppercase text-[#0E6BA8]">
                {settings.hospitalName} · Agra
              </p>
              <h1 className="text-[clamp(2.2rem,4vw,3.45rem)] font-bold tracking-tight leading-[1.09] text-[#0A2540]">
                Leading Medical Care, Trusted Pre-Medical Guidance
              </h1>
              <p className="text-lg font-semibold text-[#0F8B8D]">
                Your Medical Fitness Journey Starts Here.
              </p>
              <p className="text-[15px] sm:text-base text-slate-600 leading-relaxed max-w-xl">
                At Solanki Hospital &amp; Pre Medical Center, we provide healthcare services,
                preliminary medical assessments, and professional guidance for candidates preparing
                for defence and government recruitment examinations.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/book-appointment"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#0E6BA8] text-white text-sm font-semibold hover:bg-[#0A2540] transition-colors shadow-sm whitespace-nowrap"
                >
                  Book an Appointment
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/services"
                  className="inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-white text-[#0A2540] border border-slate-300 text-sm font-semibold hover:border-[#0E6BA8] hover:text-[#0E6BA8] transition-colors whitespace-nowrap"
                >
                  Explore Our Services
                </Link>
              </div>

              <div className="pt-5 border-t border-slate-200/80 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#0E6BA8]" />
                  Kakua, Gwalior Road, Rohta, Agra
                </span>
                <a
                  href={`tel:+91${settings.phone.replace(/\D/g, '')}`}
                  className="inline-flex items-center gap-1.5 tabular-nums hover:text-[#0E6BA8]"
                >
                  <Phone className="w-3.5 h-3.5 text-[#0E6BA8]" />
                  +91 {settings.phone}
                </a>
              </div>
            </motion.div>

            {/* Hero Right Visual Composition using Owner-Supplied Photos 1 & 2 */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
              className="lg:col-span-6 relative pb-8 sm:pb-12"
            >
              <div className="rounded-[28px] overflow-hidden curevo-card-shadow-lg bg-slate-100 aspect-[4/3]">
                <ResilientImage
                  src={HOSPITAL_PHOTOS.image1}
                  alt="Solanki Hospital & Pre Medical Center, Agra"
                  loading="eager"
                  className="w-full h-full"
                  fallbackLabel="Solanki Hospital, Agra"
                />
              </div>

              {/* Subtle rounded secondary inset (Owner Image 2) */}
              <div className="hidden sm:block absolute -left-5 bottom-0 w-44 aspect-[4/3] rounded-2xl overflow-hidden border-4 border-white curevo-card-shadow-lg bg-slate-100">
                <ResilientImage
                  src={HOSPITAL_PHOTOS.image2}
                  alt="Solanki Hospital & Pre Medical Center facility view"
                  className="w-full h-full"
                />
              </div>

              {/* Curevo Floating Info Card */}
              <div className="absolute right-3 sm:right-6 -bottom-1 sm:bottom-2 bg-white/95 backdrop-blur-md rounded-2xl px-5 py-4 border border-slate-100 curevo-card-shadow-lg max-w-[260px]">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#EEF6FC] text-[#0E6BA8] flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#0A2540] leading-snug">
                      {settings.tagline}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Pre-Medical Guidance · Agra
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. SOCIAL STATISTICS BAR */}
      <section className="bg-[#0A2540] text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-9">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center sm:text-left">
            <div className="sm:border-r sm:border-white/15 sm:pr-6">
              <div className="text-3xl sm:text-4xl font-bold tracking-tight">
                <AnimatedCounter target={4137} suffix="+" />
              </div>
              <p className="text-sm text-[#6EC1E4] font-medium mt-1">Instagram Followers</p>
              <p className="text-[11px] text-slate-400">External official profile count</p>
            </div>
            <div className="sm:border-r sm:border-white/15 sm:px-6">
              <div className="text-3xl sm:text-4xl font-bold tracking-tight">
                ~<AnimatedCounter target={15.9} decimals={1} suffix="K" />
              </div>
              <p className="text-sm text-[#6EC1E4] font-medium mt-1">YouTube Subscribers</p>
              <p className="text-[11px] text-slate-400">Approximate external channel figure</p>
            </div>
            <div className="sm:pl-6">
              <div className="text-3xl sm:text-4xl font-bold tracking-tight">
                ~<AnimatedCounter target={866} />
              </div>
              <p className="text-sm text-[#6EC1E4] font-medium mt-1">YouTube Videos</p>
              <p className="text-[11px] text-slate-400">Approximate guidance video library</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. ABOUT SECTION — CUREVO OVERLAPPING IMAGE COLLAGE (Images 1, 2, 3) */}
      <section className="py-20 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Overlapping Image Collage */}
            <div className="lg:col-span-6">
              <div className="grid grid-cols-12 gap-4 items-start">
                <div className="col-span-8">
                  <ResilientImage
                    src={HOSPITAL_PHOTOS.image1}
                    alt="Solanki Hospital & Pre Medical Center Photo 1"
                    className="w-full aspect-[4/3] rounded-[24px] curevo-card-shadow"
                  />
                </div>
                <div className="col-span-4 pt-8">
                  <ResilientImage
                    src={HOSPITAL_PHOTOS.image2}
                    alt="Solanki Hospital & Pre Medical Center Photo 2"
                    className="w-full aspect-[4/3] rounded-[20px] curevo-card-shadow"
                  />
                </div>
                <div className="col-span-7 col-start-4 -mt-10 sm:-mt-14 relative z-10">
                  <ResilientImage
                    src={HOSPITAL_PHOTOS.image3}
                    alt="Solanki Hospital & Pre Medical Center Photo 3"
                    className="w-full aspect-[4/3] rounded-[24px] border-4 border-white curevo-card-shadow-lg"
                  />
                </div>
              </div>
            </div>

            {/* Text Content */}
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-semibold tracking-wider uppercase text-[#0E6BA8]">
                About Solanki Hospital
              </p>
              <h2 className="text-3xl sm:text-[40px] font-bold tracking-tight leading-[1.12] text-[#0A2540]">
                Your Health and Future Matter to Us
              </h2>
              <p className="text-[15px] sm:text-base text-slate-600 leading-relaxed">
                Solanki Hospital &amp; Pre Medical Center, Agra, is focused on providing healthcare
                services and pre-medical guidance for candidates preparing for defence and
                government recruitment examinations.
              </p>
              <p className="text-[15px] sm:text-base text-slate-600 leading-relaxed">
                Our aim is to help candidates understand their medical concerns and access
                appropriate preliminary examinations and professional consultation.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {[
                  'Preliminary Recruitment Screenings',
                  'Patient-Focused Consultations',
                  'Transparent Guidance Approach',
                  'Easy Online & Phone Booking',
                ].map((pt) => (
                  <div key={pt} className="flex items-center gap-2.5 text-sm font-medium text-[#0A2540]">
                    <CheckCircle2 className="w-4 h-4 text-[#0F8B8D] shrink-0" />
                    <span>{pt}</span>
                  </div>
                ))}
              </div>

              <div className="pt-4">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#0A2540] text-white text-sm font-semibold hover:bg-[#0E6BA8] transition-colors"
                >
                  Discover More About Us
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. WHY CHOOSE SOLANKI HOSPITAL */}
      <section className="py-20 lg:py-24 bg-[#F4F7FB]">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#0E6BA8] mb-2">
              Core Values
            </p>
            <h2 className="text-3xl sm:text-[40px] font-bold tracking-tight text-[#0A2540]">
              Why Choose Solanki Hospital?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHY_CHOOSE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="group bg-white rounded-2xl p-7 border border-slate-100 curevo-card-shadow hover:-translate-y-1 transition-all duration-200"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#EEF6FC] text-[#0E6BA8] group-hover:bg-[#0E6BA8] group-hover:text-white transition-colors flex items-center justify-center mb-5">
                    <Icon className="w-6 h-6" strokeWidth={1.75} />
                  </div>
                  <h3 className="text-lg font-bold text-[#0A2540] mb-2">{card.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{card.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. OUR MEDICAL SPECIALTIES */}
      <section className="py-20 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider uppercase text-[#0E6BA8] mb-2">
                Our Specialties
              </p>
              <h2 className="text-3xl sm:text-[40px] font-bold tracking-tight text-[#0A2540]">
                Pre-Medical Services, Examinations &amp; Treatments
              </h2>
              <p className="text-sm text-slate-600 mt-2">
                Educational treatment information is subject to confirmed service availability. Preliminary assessments are not official certifications.
              </p>
            </div>

            <div className="inline-flex items-center gap-1 p-1.5 bg-[#F4F7FB] rounded-full border border-slate-200 self-start shrink-0">
              {(
                [
                  { id: 'pre-medical', label: 'Pre-Medical' },
                  { id: 'examination', label: 'Examinations' },
                  { id: 'treatment', label: 'Treatments' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSpecialtyTab(tab.id)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    specialtyTab === tab.id
                      ? 'bg-[#0E6BA8] text-white shadow-sm'
                      : 'text-slate-600 hover:text-[#0A2540]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleSpecialties.map((item) => (
              <div
                key={item.id || item.title}
                className="bg-[#F8FAFC] hover:bg-white border border-slate-200/80 hover:border-[#0E6BA8]/40 rounded-2xl p-6 flex flex-col justify-between transition-all duration-200 hover:shadow-md"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 text-[#0E6BA8] flex items-center justify-center mb-4">
                    <ServiceIcon name={item.iconName} className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-[#0A2540] mb-2">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-200/70">
                  <Link
                    to={
                      specialtyTab === 'treatment'
                        ? '/treatments'
                        : `/book-appointment?service=${encodeURIComponent(item.title)}`
                    }
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E6BA8] hover:text-[#0A2540]"
                  >
                    Explore More <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              to="/services"
              className="px-6 py-3 rounded-full bg-[#0A2540] text-white text-sm font-semibold hover:bg-[#0E6BA8] transition-colors"
            >
              View All Services
            </Link>
            <Link
              to="/treatments"
              className="px-6 py-3 rounded-full border border-slate-300 text-[#0A2540] text-sm font-semibold hover:border-[#0E6BA8] hover:text-[#0E6BA8] transition-colors"
            >
              View All Treatments
            </Link>
          </div>
        </div>
      </section>

      {/* 6. HOW WE WORK — CUREVO 3-STEP INTERACTIVE PROCESS */}
      <section className="py-20 lg:py-24 bg-[#F4F7FB]">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#0E6BA8] mb-2">
              How We Work
            </p>
            <h2 className="text-3xl sm:text-[40px] font-bold tracking-tight text-[#0A2540]">
              A Simple Three-Step Consultation Process
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {HOW_WE_WORK_STEPS.map((st, i) => (
              <button
                key={st.step}
                type="button"
                onClick={() => setActiveStep(i)}
                className={`text-left rounded-2xl p-5 border transition-all cursor-pointer ${
                  activeStep === i
                    ? 'bg-[#0A2540] text-white border-[#0A2540] curevo-card-shadow'
                    : 'bg-white text-[#0A2540] border-slate-200 hover:border-[#0E6BA8]/50'
                }`}
              >
                <div className={`font-mono text-xs font-bold mb-1 tabular-nums ${activeStep === i ? 'text-[#6EC1E4]' : 'text-[#0E6BA8]'}`}>
                  Step {st.step}
                </div>
                <div className="text-base font-bold">{st.title}</div>
                <div className="mt-3 h-1 rounded-full bg-white/15 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      activeStep === i ? 'w-full bg-[#0F8B8D]' : 'w-0 bg-transparent'
                    }`}
                  />
                </div>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep.step}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
              className="bg-white rounded-[28px] border border-slate-200 overflow-hidden curevo-card-shadow grid grid-cols-1 lg:grid-cols-12 items-center"
            >
              <div className="lg:col-span-6 p-8 sm:p-10 space-y-5">
                <span className="font-mono text-xs font-semibold text-[#0F8B8D]">
                  Step {currentStep.step} of 03
                </span>
                <h3 className="text-2xl sm:text-3xl font-bold text-[#0A2540]">
                  {currentStep.title}
                </h3>
                <p className="text-[15px] text-slate-600 leading-relaxed">{currentStep.desc}</p>
                <ul className="space-y-2.5">
                  {currentStep.points.map((pt) => (
                    <li key={pt} className="flex items-center gap-2.5 text-sm text-slate-700">
                      <CheckCircle2 className="w-4 h-4 text-[#0E6BA8] shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-2">
                  <Link
                    to="/book-appointment"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0E6BA8] text-white text-sm font-semibold hover:bg-[#0A2540] transition-colors"
                  >
                    Book Your Consultation
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
              <div className="lg:col-span-6 h-full min-h-[260px]">
                <ResilientImage
                  src={currentStep.image}
                  alt={`Solanki Hospital step ${currentStep.step}`}
                  className="w-full h-full aspect-[4/3] lg:aspect-auto"
                />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* 7. DEFENCE PRE-MEDICAL SECTION */}
      <section className="py-20 lg:py-24 bg-[#0A2540] text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#6EC1E4] mb-2">
              Defence &amp; Recruitment Guidance
            </p>
            <h2 className="text-3xl sm:text-[40px] font-bold tracking-tight">
              Prepare with the Right Medical Guidance
            </h2>
            <p className="text-sm sm:text-[15px] text-slate-300 mt-3 leading-relaxed">
              Preliminary checkups do not guarantee official recruitment fitness. Final medical fitness is decided exclusively by the authorized medical board.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {DEFENCE_HIGHLIGHT_CARDS.map((card) => (
              <Link
                key={card.slug}
                to={`/recruitment/${card.slug}`}
                className="group rounded-2xl bg-white/[0.06] border border-white/15 p-6 hover:bg-white/[0.11] hover:border-[#6EC1E4] transition-all flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-lg font-bold text-white mb-2 group-hover:text-[#6EC1E4] transition-colors">
                    {card.name}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{card.desc}</p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#6EC1E4]">
                  View Details <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 8. DOCTORS & MEDICAL TEAM (Verified only) */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold tracking-wider uppercase text-[#0E6BA8] mb-2">
                Medical Team
              </p>
              <h2 className="text-3xl font-bold text-[#0A2540]">Our Doctors &amp; Specialists</h2>
            </div>
            <Link to="/doctors" className="text-sm font-semibold text-[#0E6BA8] hover:text-[#0A2540]">
              View Doctors Page →
            </Link>
          </div>

          {doctors.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {doctors.slice(0, 3).map((doc) => (
                <div key={doc.id} className="bg-[#F8FAFC] border border-slate-200 rounded-2xl overflow-hidden">
                  <ResilientImage src={doc.photoUrl} alt={doc.name} className="w-full aspect-[4/3]" imgClassName="object-top" />
                  <div className="p-6">
                    <h3 className="text-lg font-bold text-[#0A2540]">{doc.name}</h3>
                    <p className="text-sm font-medium text-[#0E6BA8]">{doc.designation}</p>
                    <p className="text-xs text-slate-600 mt-1">{doc.qualification} · {doc.specialization}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-[#F4F7FB] border border-slate-200 rounded-2xl p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-[#0A2540]">Verified Doctor Profiles Coming Soon</h3>
                <p className="text-sm text-slate-600 mt-1">
                  Only verified names and qualifications entered by administration appear here.
                </p>
              </div>
              <a
                href={`tel:+91${settings.phone.replace(/\D/g, '')}`}
                className="px-5 py-2.5 rounded-full bg-[#0A2540] text-white text-sm font-semibold whitespace-nowrap self-start sm:self-center"
              >
                Enquire by Phone
              </a>
            </div>
          )}
        </div>
      </section>

      {/* 9. MEDICAL GALLERY — ALL 6 OWNER-SUPPLIED PHOTOGRAPHS */}
      <section className="py-20 lg:py-24 bg-[#F4F7FB]">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold tracking-wider uppercase text-[#0E6BA8] mb-2">
                Hospital Gallery
              </p>
              <h2 className="text-3xl sm:text-[38px] font-bold tracking-tight text-[#0A2540]">
                Inside Solanki Hospital &amp; Pre Medical Center
              </h2>
            </div>
            <Link
              to="/gallery"
              className="px-5 py-2.5 rounded-full bg-white border border-slate-300 text-sm font-semibold text-[#0A2540] hover:border-[#0E6BA8] hover:text-[#0E6BA8]"
            >
              Open Full Gallery
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5">
            {SUPPLIED_HOSPITAL_GALLERY.slice(0, 4).map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxItem(item)}
                className={`group rounded-2xl overflow-hidden bg-white border border-slate-200 curevo-card-shadow text-left cursor-pointer ${
                  idx === 0 || idx === 3 ? 'lg:col-span-7' : 'lg:col-span-5'
                }`}
              >
                <ResilientImage
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-64 sm:h-72"
                  imgClassName="transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </button>
            ))}

            {/* Image 5 (narrow vertical orientation) + Image 6 */}
            <button
              type="button"
              onClick={() => setLightboxItem(SUPPLIED_HOSPITAL_GALLERY[4])}
              className="group lg:col-span-4 rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 curevo-card-shadow flex items-center justify-center h-64 sm:h-72 cursor-pointer"
            >
              <ResilientImage
                src={HOSPITAL_PHOTOS.image5}
                alt={SUPPLIED_HOSPITAL_GALLERY[4].title}
                className="w-full h-full bg-slate-900"
                imgClassName="object-contain transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </button>
            <button
              type="button"
              onClick={() => setLightboxItem(SUPPLIED_HOSPITAL_GALLERY[5])}
              className="group lg:col-span-8 rounded-2xl overflow-hidden bg-white border border-slate-200 curevo-card-shadow h-64 sm:h-72 cursor-pointer"
            >
              <ResilientImage
                src={HOSPITAL_PHOTOS.image6}
                alt={SUPPLIED_HOSPITAL_GALLERY[5].title}
                className="w-full h-full"
                imgClassName="transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </button>
          </div>
        </div>
      </section>

      {/* 10. MEDICAL CAMPS + YOUTUBE/INSTAGRAM */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 bg-[#F4F7FB] rounded-[24px] p-8 border border-slate-200 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wider uppercase text-[#0E6BA8] mb-2">
                Medical Camps &amp; Awareness
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0A2540] mb-4">
                Upcoming Screening Camps
              </h2>
              {camps.length === 0 ? (
                <p className="text-sm text-slate-600 leading-relaxed mb-6">
                  Upcoming Medical Camps Will Be Announced Soon. Follow our official Instagram and YouTube channels or visit the Medical Camps page for updates.
                </p>
              ) : (
                <div className="space-y-3 mb-6">
                  {camps.slice(0, 2).map((c) => (
                    <div key={c.id} className="bg-white border border-slate-200 rounded-xl p-4">
                      <p className="text-xs font-semibold text-[#0E6BA8] flex items-center gap-1.5 tabular-nums">
                        <Calendar className="w-3.5 h-3.5" /> {c.campDate} · {c.location}
                      </p>
                      <h3 className="text-sm font-bold text-[#0A2540] mt-1">{c.title}</h3>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <Link
              to="/camps"
              className="inline-flex items-center gap-2 self-start px-6 py-2.5 rounded-full bg-[#0A2540] text-white text-sm font-semibold hover:bg-[#0E6BA8]"
            >
              {camps.length > 0 ? 'Register for Camp' : 'View Medical Camps'}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="lg:col-span-6 bg-[#0A2540] text-white rounded-[24px] p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wider uppercase text-[#6EC1E4] mb-2">
                Official Channels
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold mb-3">
                YouTube &amp; Instagram Updates
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed mb-5">
                Watch curated videos from @MahipalSingh-mk4br and follow @solanki_pre_medical_hospital for awareness posts.
              </p>
              {videos.length > 0 && (
                <div className="grid grid-cols-2 gap-3 mb-5">
                  {videos.slice(0, 2).map((v) => (
                    <Link key={v.id} to="/videos" className="rounded-xl overflow-hidden bg-white/10 block">
                      <img
                        src={`https://img.youtube.com/vi/${v.youtubeId}/hqdefault.jpg`}
                        alt={v.title}
                        referrerPolicy="no-referrer"
                        className="w-full aspect-video object-cover"
                      />
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={settings.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#DC2626] text-white text-sm font-semibold hover:bg-[#B91C1C]"
              >
                <Youtube className="w-4 h-4" />
                Subscribe on YouTube
              </a>
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 border border-white/20 text-white text-sm font-semibold hover:bg-white/20"
              >
                <Instagram className="w-4 h-4" />
                Follow Instagram
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 11. CUREVO INLINE APPOINTMENT BOOKING SECTION */}
      <section className="py-20 lg:py-24 bg-[#F4F7FB] border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#0E6BA8]">
              Book Consultation
            </p>
            <h2 className="text-3xl sm:text-[38px] font-bold tracking-tight text-[#0A2540] leading-[1.12]">
              Schedule Your Visit at Solanki Hospital
            </h2>
            <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
              Submit your request directly into our appointment desk database to receive a reference number. Bookings are confirmed by reception.
            </p>
            <div className="space-y-3 pt-2 text-sm text-slate-700">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#0E6BA8] mt-1 shrink-0" />
                <span>{settings.address}</span>
              </div>
              <div className="flex items-center gap-2.5 tabular-nums">
                <Phone className="w-4 h-4 text-[#0E6BA8] shrink-0" />
                <a href={`tel:+91${settings.phone.replace(/\D/g, '')}`} className="font-semibold hover:text-[#0E6BA8]">
                  +91 {settings.phone}
                </a>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed pt-2 border-t border-slate-200">
              {MEDICAL_DISCLAIMER_TEXT}
            </p>
          </div>
          <div className="lg:col-span-7">
            <HomeAppointmentCard />
          </div>
        </div>
      </section>

      {/* 12. TESTIMONIALS (Strictly verified/consented only) */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-10">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#0E6BA8] mb-2">
              Testimonials
            </p>
            <h2 className="text-3xl font-bold text-[#0A2540]">Verified Patient Experiences</h2>
          </div>

          {testimonials.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.slice(0, 3).map((t) => (
                <div key={t.id} className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6">
                  <p className="text-sm text-slate-700 leading-relaxed mb-4">“{t.quote}”</p>
                  <p className="text-sm font-bold text-[#0A2540]">{t.authorName}</p>
                  {t.category && <p className="text-xs text-slate-500">{t.category}</p>}
                </div>
              ))}
            </div>
          ) : (
            <div className="max-w-2xl mx-auto bg-[#F4F7FB] border border-slate-200 rounded-2xl p-7 text-center text-sm text-slate-600">
              Verified and consented reviews will be published here once added via the Admin Dashboard.
            </div>
          )}
        </div>
      </section>

      {/* 13. FAQ ACCORDION */}
      <section className="py-16 pb-20 bg-white border-t border-slate-100">
        <div className="max-w-4xl mx-auto px-5 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#0E6BA8] mb-2">FAQ</p>
            <h2 className="text-3xl font-bold text-[#0A2540]">Frequently Asked Questions</h2>
          </div>
          <FaqAccordion items={faqs} />
        </div>
      </section>

      {/* Gallery Lightbox */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxItem(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full bg-[#0A2540] rounded-2xl overflow-hidden shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close lightbox"
                className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <img
                src={lightboxItem.imageUrl}
                alt={lightboxItem.title}
                referrerPolicy="no-referrer"
                className="w-full max-h-[75vh] object-contain bg-black"
              />
              <div className="p-5 text-white">
                <h3 className="text-base font-bold">{lightboxItem.title}</h3>
                {lightboxItem.caption && (
                  <p className="text-xs text-slate-300 mt-1">{lightboxItem.caption}</p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
