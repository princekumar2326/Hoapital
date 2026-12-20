import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Copy,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  HelpCircle,
  Image as ImageIcon,
  Instagram,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  MessageSquareQuote,
  Phone,
  Plus,
  Settings,
  Shield,
  Stethoscope,
  Trash2,
  UserPlus,
  Users,
  X,
  Youtube,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { SeoHead } from '../components/SeoHead';
import { useSite } from '../context/SiteContext';
import {
  createAdminInvitation,
  deleteDocument,
  fetchAdminInvitations,
  fetchAdminUsers,
  fetchAllCollection,
  revokeAdminInvitation,
  saveSiteSettings,
  updateAdminUserStatus,
  updateAppointmentStatus,
  updateEnquiryStatus,
  upsertCamp,
  upsertDoctor,
  upsertFaq,
  upsertGalleryItem,
  upsertInstagramPost,
  upsertRecruitment,
  upsertService,
  upsertTestimonial,
  upsertVideo,
} from '../lib/dataService';
import {
  DEFAULT_EXAMINATION_SERVICES,
  DEFAULT_FAQS,
  DEFAULT_PRE_MEDICAL_SERVICES,
  DEFAULT_RECRUITMENT_GUIDES,
  DEFAULT_TREATMENTS,
  GALLERY_CATEGORIES,
} from '../lib/defaults';
import type {
  AdminInvitationRecord,
  AppointmentRecord,
  AppointmentStatus,
  CampRegistration,
  DoctorProfile,
  EnquiryRecord,
  FaqItem,
  GalleryCategoryType,
  GalleryItem,
  InstagramPost,
  MedicalCamp,
  ProfileRecord,
  RecruitmentGuide,
  ServiceCategoryType,
  ServiceItem,
  SiteSettings,
  TestimonialItem,
  VideoEntry,
} from '../lib/types';
import { extractYouTubeId, sanitizeId } from '../lib/validation';

type TabKey =
  | 'overview'
  | 'appointments'
  | 'admins'
  | 'services'
  | 'recruitment'
  | 'doctors'
  | 'camps'
  | 'gallery'
  | 'videos'
  | 'instagram'
  | 'testimonials'
  | 'faqs'
  | 'contact'
  | 'settings';

const NAV_ITEMS: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'appointments', label: 'Appointments', icon: CalendarCheck },
  { key: 'admins', label: 'Admin Accounts', icon: UserPlus },
  { key: 'services', label: 'Medical Services', icon: Stethoscope },
  { key: 'recruitment', label: 'Recruitment', icon: Shield },
  { key: 'doctors', label: 'Doctors & Team', icon: Users },
  { key: 'camps', label: 'Medical Camps', icon: ClipboardList },
  { key: 'gallery', label: 'Gallery', icon: ImageIcon },
  { key: 'videos', label: 'YouTube Videos', icon: Youtube },
  { key: 'instagram', label: 'Instagram Links', icon: Instagram },
  { key: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { key: 'faqs', label: 'FAQs', icon: HelpCircle },
  { key: 'contact', label: 'Contact Info', icon: Phone },
  { key: 'settings', label: 'Website Settings', icon: Settings },
];

export function AdminDashboardPage() {
  const { user, profile, authReady, isAdmin, logout, settings, refreshSettings } = useSite();
  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [appointments, setAppointments] = useState<(AppointmentRecord & { id: string })[]>([]);
  const [enquiries, setEnquiries] = useState<(EnquiryRecord & { id: string })[]>([]);
  const [campRegs, setCampRegs] = useState<(CampRegistration & { id: string })[]>([]);
  const [services, setServices] = useState<(ServiceItem & { id: string })[]>([]);
  const [recruitments, setRecruitments] = useState<(RecruitmentGuide & { id: string })[]>([]);
  const [doctors, setDoctors] = useState<(DoctorProfile & { id: string })[]>([]);
  const [camps, setCamps] = useState<(MedicalCamp & { id: string })[]>([]);
  const [gallery, setGallery] = useState<(GalleryItem & { id: string })[]>([]);
  const [videos, setVideos] = useState<(VideoEntry & { id: string })[]>([]);
  const [igPosts, setIgPosts] = useState<(InstagramPost & { id: string })[]>([]);
  const [testimonials, setTestimonials] = useState<(TestimonialItem & { id: string })[]>([]);
  const [faqs, setFaqs] = useState<(FaqItem & { id: string })[]>([]);
  const [adminUsers, setAdminUsers] = useState<ProfileRecord[]>([]);
  const [invitations, setInvitations] = useState<AdminInvitationRecord[]>([]);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteHours, setInviteHours] = useState(48);
  const [latestInvite, setLatestInvite] = useState<{
    email: string;
    token: string;
    url: string;
    expiresAt: string;
  } | null>(null);
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(settings);

  // Forms for adding items
  const [serviceForm, setServiceForm] = useState<ServiceItem>({
    title: '',
    category: 'pre-medical',
    description: '',
    availabilityNote: '',
    order: 1,
    published: true,
  });
  const [recForm, setRecForm] = useState<RecruitmentGuide>({
    slug: 'ssc-gd',
    name: 'SSC GD',
    summary: '',
    checkupNotes: '',
    officialNotificationUrl: '',
    lastVerifiedDate: new Date().toISOString().split('T')[0],
    published: true,
  });
  const [doctorForm, setDoctorForm] = useState<DoctorProfile>({
    name: '',
    qualification: '',
    specialization: '',
    designation: '',
    registrationNote: '',
    bio: '',
    photoUrl: '',
    verified: true,
    published: true,
  });
  const [campForm, setCampForm] = useState<MedicalCamp>({
    title: '',
    location: 'Kakua, Gwalior Road, Rohta, Agra',
    campDate: new Date().toISOString().split('T')[0],
    timeRange: '09:00 AM - 02:00 PM',
    description: '',
    registrationInfo: '',
    imageUrl: '',
    videoUrl: '',
    isUpcoming: true,
    published: true,
  });
  const [galForm, setGalForm] = useState<GalleryItem>({
    title: '',
    category: 'Hospital Photos',
    imageUrl: '',
    caption: '',
    isRepresentative: false,
    published: true,
  });
  const [vidForm, setVidForm] = useState({ title: '', youtubeUrl: '', category: 'Guidance', description: '', published: true });
  const [igForm, setIgForm] = useState<InstagramPost>({
    caption: '',
    imageUrl: '',
    postUrl: 'https://www.instagram.com/solanki_pre_medical_hospital/',
    category: 'Awareness',
    published: true,
  });
  const [testForm, setTestForm] = useState<TestimonialItem>({
    authorName: '',
    category: 'SSC GD Aspirant',
    quote: '',
    photoUrl: '',
    rating: 5,
    consentObtained: false,
    verified: false,
    isSample: false,
    published: false,
  });
  const [faqForm, setFaqForm] = useState<FaqItem>({
    question: '',
    answer: '',
    order: 10,
    published: true,
  });

  const flash = (type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => setNotice(null), 4000);
  };

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [apts, enqs, regs, admUsers, admInvites, svcs, recs, docs, cmps, gals, vids, igs, revs, fq] =
        await Promise.all([
          fetchAllCollection<AppointmentRecord>('appointments', 'createdAt', 100),
          fetchAllCollection<EnquiryRecord>('enquiries', 'createdAt', 100),
          fetchAllCollection<CampRegistration>('camp_registrations', 'createdAt', 100),
          fetchAdminUsers(),
          fetchAdminInvitations(),
          fetchAllCollection<ServiceItem>('services', undefined, 80),
          fetchAllCollection<RecruitmentGuide>('recruitment_categories', undefined, 30),
          fetchAllCollection<DoctorProfile>('doctors', undefined, 40),
          fetchAllCollection<MedicalCamp>('medical_camps', undefined, 40),
          fetchAllCollection<GalleryItem>('gallery', undefined, 60),
          fetchAllCollection<VideoEntry>('videos', undefined, 40),
          fetchAllCollection<InstagramPost>('instagram_posts', undefined, 40),
          fetchAllCollection<TestimonialItem>('testimonials', undefined, 40),
          fetchAllCollection<FaqItem>('faqs', undefined, 40),
        ]);
      setAppointments(apts);
      setEnquiries(enqs);
      setCampRegs(regs);
      setAdminUsers(admUsers);
      setInvitations(admInvites);
      setServices(svcs);
      setRecruitments(recs);
      setDoctors(docs);
      setCamps(cmps);
      setGallery(gals);
      setVideos(vids);
      setIgPosts(igs);
      setTestimonials(revs);
      setFaqs(fq);
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authReady && isAdmin) {
      loadAll();
    }
  }, [authReady, isAdmin, loadAll]);

  // Automatic session expiration after 30 minutes of inactivity
  useEffect(() => {
    if (!authReady || !isAdmin) return;
    let timer = window.setTimeout(() => {
      logout();
    }, 30 * 60 * 1000);

    const resetTimer = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        logout();
      }, 30 * 60 * 1000);
    };

    const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    return () => {
      window.clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [authReady, isAdmin, logout]);

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F9FC] text-slate-600 gap-2 text-sm">
        <Loader2 className="w-5 h-5 animate-spin text-[#0D7C85]" />
        Verifying administrator session...
      </div>
    );
  }

  if (!user || !profile || !profile.isActive || !isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { updatedAt: _u, ...rest } = settingsForm;
      await saveSiteSettings(rest);
      await refreshSettings();
      flash('ok', 'Site settings saved to Neon PostgreSQL.');
    } catch {
      flash('err', 'Could not save settings.');
    }
  };

  const handleDelete = async (col: string, id: string) => {
    try {
      await deleteDocument(col, id);
      await loadAll();
      flash('ok', 'Record removed.');
    } catch {
      flash('err', 'Could not delete record.');
    }
  };

  const seedDefaults = async (kind: 'services' | 'recruitment' | 'faqs') => {
    try {
      if (kind === 'services') {
        for (const s of [...DEFAULT_PRE_MEDICAL_SERVICES, ...DEFAULT_EXAMINATION_SERVICES, ...DEFAULT_TREATMENTS].slice(0, 10)) {
          await upsertService(s);
        }
        flash('ok', 'Starter services saved (first 10). Edit or add more below.');
      } else if (kind === 'recruitment') {
        for (const r of DEFAULT_RECRUITMENT_GUIDES) {
          await upsertRecruitment(r);
        }
        flash('ok', 'All 12 recruitment guide templates saved.');
      } else {
        for (const f of DEFAULT_FAQS) {
          await upsertFaq(f);
        }
        flash('ok', 'Default FAQs saved to Neon PostgreSQL.');
      }
      await loadAll();
    } catch {
      flash('err', 'Could not initialize starter items.');
    }
  };

  const pendingCount = appointments.filter((a) => a.status === 'Pending').length;
  const newEnqCount = enquiries.filter((e) => e.status === 'New').length;

  return (
    <div className="min-h-screen bg-[#F7F9FC] flex">
      <SeoHead
        title="Admin Dashboard | Solanki Hospital & Pre Medical Center"
        description="Administrator management dashboard for appointments, content, camps, doctors, and website settings."
      />

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#0B1F3A] text-slate-300 flex flex-col transform transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 border-b border-white/10 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2.5 text-white font-bold text-sm">
            <BrandLogo inverted size={28} />
            <span>Solanki Admin</span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setActiveTab(key);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                activeTab === key
                  ? 'bg-[#0D7C85] text-white'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{label}</span>
              {key === 'appointments' && pendingCount > 0 && (
                <span className="ml-auto font-mono text-[11px] bg-white/20 px-1.5 py-0.5 rounded tabular-nums">
                  {pendingCount}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <div className="text-[11px] text-slate-400 truncate">{user.email}</div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-lg bg-white/10 text-white text-xs font-medium hover:bg-white/20"
            >
              <ExternalLink className="w-3 h-3" /> Site
            </Link>
            <button
              type="button"
              onClick={logout}
              className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-lg bg-red-500/20 text-red-200 text-xs font-medium hover:bg-red-500/30 cursor-pointer"
            >
              <LogOut className="w-3 h-3" /> Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-5 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin sidebar"
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-[#0B1F3A] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-bold text-[#0B1F3A] capitalize">
              {NAV_ITEMS.find((n) => n.key === activeTab)?.label}
            </h1>
          </div>
          <button
            type="button"
            onClick={loadAll}
            className="text-xs font-semibold text-[#0D7C85] hover:text-[#0B1F3A] cursor-pointer"
          >
            Refresh Data
          </button>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto space-y-6">
          {notice && (
            <div
              className={`rounded-xl px-4 py-3 text-sm font-medium border flex items-center gap-2 ${
                notice.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {notice.text}
            </div>
          )}

          {loading ? (
            <div className="py-20 flex items-center justify-center text-slate-500 gap-2 text-sm">
              <Loader2 className="w-5 h-5 animate-spin text-[#0D7C85]" />
              Loading records from Neon PostgreSQL...
            </div>
          ) : (
            <>
              {/* 1. OVERVIEW */}
              {activeTab === 'overview' && (
                <div className="space-y-8">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      { label: 'Pending Appointments', val: pendingCount },
                      { label: 'Total Appointments', val: appointments.length },
                      { label: 'New Enquiries', val: newEnqCount },
                      { label: 'Camp Registrations', val: campRegs.length },
                    ].map((stat) => (
                      <div key={stat.label} className="bg-white border border-slate-200 rounded-xl p-5">
                        <p className="text-xs text-slate-500 font-medium">{stat.label}</p>
                        <p className="text-3xl font-bold text-[#0B1F3A] mt-1 tabular-nums">{stat.val}</p>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      { label: 'Services Saved', val: services.length, tab: 'services' as TabKey },
                      { label: 'Verified Doctors', val: doctors.length, tab: 'doctors' as TabKey },
                      { label: 'Medical Camps', val: camps.length, tab: 'camps' as TabKey },
                      { label: 'Curated Videos', val: videos.length, tab: 'videos' as TabKey },
                    ].map((stat) => (
                      <button
                        key={stat.label}
                        type="button"
                        onClick={() => setActiveTab(stat.tab)}
                        className="text-left bg-white border border-slate-200 rounded-xl p-4 hover:border-[#0D7C85] transition-colors cursor-pointer"
                      >
                        <p className="text-xs text-slate-500">{stat.label}</p>
                        <p className="text-xl font-bold text-[#0D7C85] mt-1 tabular-nums">{stat.val}</p>
                      </button>
                    ))}
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-base font-bold text-[#0B1F3A]">Recent Appointment Requests</h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('appointments')}
                        className="text-xs font-semibold text-[#0D7C85] cursor-pointer"
                      >
                        Manage All
                      </button>
                    </div>
                    {appointments.length === 0 ? (
                      <p className="text-sm text-slate-500">No appointments booked yet.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead className="border-b border-slate-200 text-xs text-slate-500">
                            <tr>
                              <th className="py-2 pr-4">Ref</th>
                              <th className="py-2 pr-4">Name</th>
                              <th className="py-2 pr-4">Category</th>
                              <th className="py-2 pr-4">Date</th>
                              <th className="py-2">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {appointments.slice(0, 6).map((a) => (
                              <tr key={a.id}>
                                <td className="py-3 pr-4 font-mono text-xs tabular-nums">{a.referenceNumber}</td>
                                <td className="py-3 pr-4 font-medium">{a.fullName}</td>
                                <td className="py-3 pr-4 text-slate-600">{a.recruitmentCategory}</td>
                                <td className="py-3 pr-4 tabular-nums text-slate-600">{a.preferredDate}</td>
                                <td className="py-3 text-xs font-semibold text-[#0B1F3A]">{a.status}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 2. APPOINTMENTS & ENQUIRIES */}
              {activeTab === 'appointments' && (
                <div className="space-y-8">
                  <div className="bg-white border border-slate-200 rounded-xl p-6">
                    <h2 className="text-base font-bold text-[#0B1F3A] mb-4">
                      Appointments ({appointments.length})
                    </h2>
                    {appointments.length === 0 ? (
                      <p className="text-sm text-slate-500">No appointments yet.</p>
                    ) : (
                      <div className="space-y-4">
                        {appointments.map((apt) => (
                          <div key={apt.id} className="border border-slate-200 rounded-xl p-4 space-y-3">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <p className="font-mono text-xs font-semibold text-[#0D7C85] tabular-nums">
                                  {apt.referenceNumber} · {apt.status}
                                </p>
                                <h3 className="text-base font-bold text-[#0B1F3A]">
                                  {apt.fullName} ({apt.age}, {apt.gender})
                                </h3>
                                <p className="text-xs text-slate-600 mt-0.5 tabular-nums">
                                  {apt.mobileNumber} · {apt.city} · {apt.recruitmentCategory} · {apt.serviceRequired}
                                </p>
                                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                                  Preferred: {apt.preferredDate} ({apt.preferredTime})
                                </p>
                                {apt.message && (
                                  <p className="text-xs text-slate-700 mt-2 bg-slate-50 p-2 rounded">
                                    Note: {apt.message}
                                  </p>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                <select
                                  value={apt.status}
                                  onChange={async (e) => {
                                    try {
                                      await updateAppointmentStatus(
                                        apt.id,
                                        e.target.value as AppointmentStatus,
                                        apt.adminNotes || ''
                                      );
                                      await loadAll();
                                      flash('ok', 'Appointment status updated.');
                                    } catch {
                                      flash('err', 'Failed to update status.');
                                    }
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold"
                                >
                                  {['Pending', 'Confirmed', 'Completed', 'Cancelled'].map((s) => (
                                    <option key={s} value={s}>{s}</option>
                                  ))}
                                </select>
                                <button
                                  type="button"
                                  onClick={() => handleDelete('appointments', apt.id)}
                                  className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                                  aria-label="Delete appointment"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-6">
                    <h2 className="text-base font-bold text-[#0B1F3A] mb-4">
                      Contact Enquiries ({enquiries.length})
                    </h2>
                    {enquiries.length === 0 ? (
                      <p className="text-sm text-slate-500">No enquiries submitted yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {enquiries.map((enq) => (
                          <div key={enq.id} className="border border-slate-200 rounded-xl p-4 flex flex-wrap justify-between gap-4">
                            <div className="space-y-1">
                              <p className="text-sm font-bold text-[#0B1F3A]">{enq.subject}</p>
                              <p className="text-xs text-slate-600 tabular-nums">
                                {enq.fullName} · {enq.mobileNumber} {enq.email ? `· ${enq.email}` : ''}
                              </p>
                              <p className="text-xs text-slate-700">{enq.message}</p>
                            </div>
                            <div className="flex items-center gap-2 self-start">
                              <select
                                value={enq.status}
                                onChange={async (e) => {
                                  await updateEnquiryStatus(enq.id, e.target.value as 'New' | 'Reviewed' | 'Resolved');
                                  await loadAll();
                                  flash('ok', 'Enquiry status updated.');
                                }}
                                className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold"
                              >
                                <option value="New">New</option>
                                <option value="Reviewed">Reviewed</option>
                                <option value="Resolved">Resolved</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => handleDelete('enquiries', enq.id)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 2B. ADMIN ACCOUNTS & INVITATIONS */}
              {activeTab === 'admins' && (
                <div className="space-y-6">
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <div>
                      <h2 className="text-base font-bold text-[#0B1F3A]">
                        Invite Additional Administrator
                      </h2>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Generate a single-use, time-limited invitation link for a trusted administrator. Only the SHA-256 hash is stored in Neon PostgreSQL.
                      </p>
                    </div>

                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        try {
                          const res = await createAdminInvitation(inviteEmail.trim(), inviteHours);
                          const fullUrl = `${window.location.origin}${res.invitePath}`;
                          setLatestInvite({
                            email: res.invitation.email,
                            token: res.token,
                            url: fullUrl,
                            expiresAt: res.invitation.expiresAt,
                          });
                          setInviteEmail('');
                          await loadAll();
                          flash('ok', 'Single-use administrator invitation created.');
                        } catch (err) {
                          flash(
                            'err',
                            err instanceof Error ? err.message : 'Could not create invitation.'
                          );
                        }
                      }}
                      className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
                    >
                      <div className="sm:col-span-2 space-y-1">
                        <label className="text-xs font-semibold text-[#0B1F3A]">
                          Invitee Email Address
                        </label>
                        <input
                          required
                          type="email"
                          placeholder="new-admin@hospital-domain.com"
                          value={inviteEmail}
                          onChange={(e) => setInviteEmail(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-[#0B1F3A]">
                          Expires In
                        </label>
                        <select
                          value={inviteHours}
                          onChange={(e) => setInviteHours(Number(e.target.value))}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                        >
                          <option value={24}>24 hours</option>
                          <option value={48}>48 hours</option>
                          <option value={72}>72 hours</option>
                          <option value={168}>7 days</option>
                        </select>
                      </div>
                      <div className="sm:col-span-3">
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#0D7C85] cursor-pointer"
                        >
                          <Plus className="w-4 h-4" /> Generate Invitation Link
                        </button>
                      </div>
                    </form>

                    {latestInvite && (
                      <div className="rounded-xl bg-teal-50 border border-teal-200 p-4 space-y-2.5 text-xs text-teal-950">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-bold">
                            One-time invitation for {latestInvite.email} (shown once)
                          </p>
                          <button
                            type="button"
                            onClick={() => setLatestInvite(null)}
                            className="text-teal-700 hover:text-teal-950 cursor-pointer"
                            aria-label="Dismiss invitation banner"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-teal-800">
                          Share this link securely with the invited administrator. Once dismissed, the link cannot be viewed again.
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          <code className="flex-1 min-w-0 break-all bg-white border border-teal-200 rounded-lg px-3 py-2 font-mono text-[11px]">
                            {latestInvite.url}
                          </code>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await navigator.clipboard.writeText(latestInvite.url);
                                flash('ok', 'Invitation link copied to clipboard.');
                              } catch {
                                flash('err', 'Could not copy automatically. Please copy the link manually.');
                              }
                            }}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0D7C85] text-white font-semibold hover:bg-[#0B1F3A] cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" /> Copy Link
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
                    <h3 className="text-sm font-bold text-[#0B1F3A]">
                      Administrator Accounts ({adminUsers.length})
                    </h3>
                    {adminUsers.length === 0 ? (
                      <p className="text-xs text-slate-500">No administrator accounts found.</p>
                    ) : (
                      adminUsers.map((adm) => (
                        <div
                          key={adm.id}
                          className="border border-slate-200 rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div className="text-sm">
                            <p className="font-bold text-[#0B1F3A]">
                              {adm.fullName}{' '}
                              {adm.id === user.id && (
                                <span className="ml-1 text-[11px] font-semibold text-[#0D7C85]">
                                  (You)
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-slate-500">
                              {adm.email} · Role: admin
                              {adm.createdAt
                                ? ` · Created ${new Date(adm.createdAt).toLocaleDateString()}`
                                : ''}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={adm.id === user.id}
                            onClick={async () => {
                              try {
                                await updateAdminUserStatus(adm.id, !adm.isActive);
                                await loadAll();
                                flash(
                                  'ok',
                                  adm.isActive
                                    ? 'Administrator deactivated and active sessions revoked.'
                                    : 'Administrator reactivated.'
                                );
                              } catch (err) {
                                flash(
                                  'err',
                                  err instanceof Error
                                    ? err.message
                                    : 'Could not update administrator status.'
                                );
                              }
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                              adm.isActive
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                                : 'bg-slate-100 border-slate-300 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            {adm.isActive ? 'Active' : 'Inactive'}
                          </button>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
                    <h3 className="text-sm font-bold text-[#0B1F3A]">
                      Invitation History ({invitations.length})
                    </h3>
                    {invitations.length === 0 ? (
                      <p className="text-xs text-slate-500">No invitations have been issued yet.</p>
                    ) : (
                      invitations.map((inv) => (
                        <div
                          key={inv.id}
                          className="border border-slate-200 rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                        >
                          <div>
                            <p className="font-bold text-[#0B1F3A] text-sm">{inv.email}</p>
                            <p className="text-slate-500">
                              Status: <span className="font-semibold text-[#0B1F3A]">{inv.status}</span> · Expires{' '}
                              {new Date(inv.expiresAt).toLocaleString()}
                            </p>
                          </div>
                          {inv.status === 'Pending' && (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await revokeAdminInvitation(inv.id);
                                  await loadAll();
                                  flash('ok', 'Invitation revoked.');
                                } catch {
                                  flash('err', 'Could not revoke invitation.');
                                }
                              }}
                              className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-red-700 font-semibold hover:bg-red-100 cursor-pointer"
                            >
                              Revoke
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* 3. MEDICAL SERVICES */}
              {activeTab === 'services' && (
                <div className="space-y-6">
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-base font-bold text-[#0B1F3A]">Add or Update Service</h2>
                      {services.length === 0 && (
                        <button
                          type="button"
                          onClick={() => seedDefaults('services')}
                          className="text-xs font-semibold text-[#0D7C85] hover:underline cursor-pointer"
                        >
                          Load Starter Services into Neon PostgreSQL
                        </button>
                      )}
                    </div>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (!serviceForm.title || !serviceForm.description) return;
                        try {
                          await upsertService(serviceForm);
                          setServiceForm({ title: '', category: 'pre-medical', description: '', availabilityNote: '', order: 1, published: true });
                          await loadAll();
                          flash('ok', 'Service saved.');
                        } catch {
                          flash('err', 'Could not save service.');
                        }
                      }}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                    >
                      <input
                        placeholder="Service Title *"
                        value={serviceForm.title}
                        onChange={(e) => setServiceForm({ ...serviceForm, title: e.target.value })}
                        required
                        className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                      />
                      <select
                        value={serviceForm.category}
                        onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value as ServiceCategoryType })}
                        className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                      >
                        <option value="pre-medical">Pre-Medical Service</option>
                        <option value="examination">Medical Examination</option>
                        <option value="treatment">Treatment Information</option>
                      </select>
                      <textarea
                        placeholder="Description *"
                        value={serviceForm.description}
                        onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                        required
                        rows={2}
                        className="sm:col-span-2 px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                      />
                      <input
                        placeholder="Availability note (optional)"
                        value={serviceForm.availabilityNote}
                        onChange={(e) => setServiceForm({ ...serviceForm, availabilityNote: e.target.value })}
                        className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                      />
                      <label className="flex items-center gap-2 text-sm text-slate-700">
                        <input
                          type="checkbox"
                          checked={serviceForm.published}
                          onChange={(e) => setServiceForm({ ...serviceForm, published: e.target.checked })}
                        />
                        Published on public site
                      </label>
                      <div>
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#0D7C85] cursor-pointer"
                        >
                          <Plus className="w-4 h-4" /> Save Service
                        </button>
                      </div>
                    </form>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
                    <h3 className="text-sm font-bold text-[#0B1F3A]">Stored Services ({services.length})</h3>
                    {services.length === 0 ? (
                      <p className="text-xs text-slate-500">Public site displays default catalog until custom items are saved here.</p>
                    ) : (
                      services.map((s) => (
                        <div key={s.id} className="border border-slate-200 rounded-lg p-3 flex items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-bold text-[#0B1F3A]">{s.title}</p>
                            <p className="text-xs text-slate-500">{s.category} · {s.published ? 'Published' : 'Draft'}</p>
                          </div>
                          <button type="button" onClick={() => handleDelete('services', s.id)} className="text-red-600 p-1.5 cursor-pointer">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* 4. RECRUITMENT CATEGORIES */}
              {activeTab === 'recruitment' && (
                <div className="space-y-6">
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-base font-bold text-[#0B1F3A]">Update Recruitment Guide</h2>
                      {recruitments.length === 0 && (
                        <button
                          type="button"
                          onClick={() => seedDefaults('recruitment')}
                          className="text-xs font-semibold text-[#0D7C85] hover:underline cursor-pointer"
                        >
                          Initialize All 12 Categories
                        </button>
                      )}
                    </div>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        try {
                          await upsertRecruitment({ ...recForm, slug: sanitizeId(recForm.slug) });
                          await loadAll();
                          flash('ok', 'Recruitment guide saved.');
                        } catch {
                          flash('err', 'Could not save guide.');
                        }
                      }}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                    >
                      <select
                        value={recForm.slug}
                        onChange={(e) => {
                          const found = DEFAULT_RECRUITMENT_GUIDES.find((g) => g.slug === e.target.value);
                          setRecForm({
                            ...recForm,
                            slug: e.target.value,
                            name: found?.name || e.target.value,
                            summary: found?.summary || '',
                            checkupNotes: found?.checkupNotes || '',
                            officialNotificationUrl: found?.officialNotificationUrl || '',
                          });
                        }}
                        className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                      >
                        {DEFAULT_RECRUITMENT_GUIDES.map((g) => (
                          <option key={g.slug} value={g.slug}>{g.name}</option>
                        ))}
                      </select>
                      <input
                        placeholder="Official Notification URL"
                        value={recForm.officialNotificationUrl}
                        onChange={(e) => setRecForm({ ...recForm, officialNotificationUrl: e.target.value })}
                        className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                      />
                      <input
                        placeholder="Short Summary"
                        value={recForm.summary}
                        onChange={(e) => setRecForm({ ...recForm, summary: e.target.value })}
                        className="sm:col-span-2 px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                      />
                      <textarea
                        placeholder="Checkup Guidance Notes (verified info only)"
                        value={recForm.checkupNotes}
                        onChange={(e) => setRecForm({ ...recForm, checkupNotes: e.target.value })}
                        rows={4}
                        className="sm:col-span-2 px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                      />
                      <input
                        placeholder="Last Verified Date (e.g. 2026-12-01)"
                        value={recForm.lastVerifiedDate}
                        onChange={(e) => setRecForm({ ...recForm, lastVerifiedDate: e.target.value })}
                        className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                      />
                      <button
                        type="submit"
                        className="px-5 py-2.5 rounded-lg bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#0D7C85] cursor-pointer"
                      >
                        Save Category Details
                      </button>
                    </form>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
                    <h3 className="text-sm font-bold text-[#0B1F3A]">Stored Guides ({recruitments.length})</h3>
                    {recruitments.map((r) => (
                      <div key={r.id} className="border border-slate-200 rounded-lg p-3 flex justify-between text-sm">
                        <span><strong>{r.name}</strong> · <span className="text-xs text-slate-500">{r.slug}</span></span>
                        <span className="text-xs text-slate-500">{r.lastVerifiedDate}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 5. DOCTORS & TEAM */}
              {activeTab === 'doctors' && (
                <div className="space-y-6">
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <h2 className="text-base font-bold text-[#0B1F3A]">Add Verified Doctor Profile</h2>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        try {
                          await upsertDoctor(doctorForm);
                          setDoctorForm({ name: '', qualification: '', specialization: '', designation: '', registrationNote: '', bio: '', photoUrl: '', verified: true, published: true });
                          await loadAll();
                          flash('ok', 'Doctor profile saved.');
                        } catch {
                          flash('err', 'Could not save doctor.');
                        }
                      }}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                    >
                      <input required placeholder="Full Name *" value={doctorForm.name} onChange={(e) => setDoctorForm({ ...doctorForm, name: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                      <input required placeholder="Qualification (verified) *" value={doctorForm.qualification} onChange={(e) => setDoctorForm({ ...doctorForm, qualification: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                      <input required placeholder="Specialization *" value={doctorForm.specialization} onChange={(e) => setDoctorForm({ ...doctorForm, specialization: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                      <input required placeholder="Designation *" value={doctorForm.designation} onChange={(e) => setDoctorForm({ ...doctorForm, designation: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                      <input placeholder="Registration number/note (optional)" value={doctorForm.registrationNote} onChange={(e) => setDoctorForm({ ...doctorForm, registrationNote: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                      <input placeholder="Verified Photo URL (optional)" value={doctorForm.photoUrl} onChange={(e) => setDoctorForm({ ...doctorForm, photoUrl: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                      <textarea placeholder="Short Profile Bio" value={doctorForm.bio} onChange={(e) => setDoctorForm({ ...doctorForm, bio: e.target.value })} rows={2} className="sm:col-span-2 px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                      <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={doctorForm.verified} onChange={(e) => setDoctorForm({ ...doctorForm, verified: e.target.checked })} />
                        Credentials verified
                      </label>
                      <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={doctorForm.published} onChange={(e) => setDoctorForm({ ...doctorForm, published: e.target.checked })} />
                        Published publicly
                      </label>
                      <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#0D7C85] cursor-pointer">
                        Save Doctor Profile
                      </button>
                    </form>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
                    <h3 className="text-sm font-bold text-[#0B1F3A]">Doctors ({doctors.length})</h3>
                    {doctors.length === 0 ? (
                      <p className="text-xs text-slate-500">No verified doctors added yet.</p>
                    ) : (
                      doctors.map((d) => (
                        <div key={d.id} className="border border-slate-200 rounded-lg p-3 flex justify-between items-center">
                          <div>
                            <p className="text-sm font-bold text-[#0B1F3A]">{d.name}</p>
                            <p className="text-xs text-slate-500">{d.qualification} · {d.specialization}</p>
                          </div>
                          <button type="button" onClick={() => handleDelete('doctors', d.id)} className="text-red-600 p-1.5 cursor-pointer">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* 6. MEDICAL CAMPS */}
              {activeTab === 'camps' && (
                <div className="space-y-6">
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <h2 className="text-base font-bold text-[#0B1F3A]">Add Medical Camp</h2>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        try {
                          await upsertCamp(campForm);
                          setCampForm({ ...campForm, title: '', description: '', registrationInfo: '', imageUrl: '', videoUrl: '' });
                          await loadAll();
                          flash('ok', 'Medical camp saved.');
                        } catch {
                          flash('err', 'Could not save medical camp.');
                        }
                      }}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                    >
                      <input required placeholder="Camp Title *" value={campForm.title} onChange={(e) => setCampForm({ ...campForm, title: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                      <input required placeholder="Location *" value={campForm.location} onChange={(e) => setCampForm({ ...campForm, location: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                      <input type="date" required value={campForm.campDate} onChange={(e) => setCampForm({ ...campForm, campDate: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm tabular-nums" />
                      <input placeholder="Time Range (e.g. 09:00 AM - 02:00 PM)" value={campForm.timeRange} onChange={(e) => setCampForm({ ...campForm, timeRange: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                      <input placeholder="Photo URL (optional)" value={campForm.imageUrl} onChange={(e) => setCampForm({ ...campForm, imageUrl: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                      <input placeholder="Video URL (optional)" value={campForm.videoUrl} onChange={(e) => setCampForm({ ...campForm, videoUrl: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                      <textarea placeholder="Camp Description & Registration Notes" value={campForm.description} onChange={(e) => setCampForm({ ...campForm, description: e.target.value })} rows={2} className="sm:col-span-2 px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                      <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={campForm.isUpcoming} onChange={(e) => setCampForm({ ...campForm, isUpcoming: e.target.checked })} />
                        Mark as Upcoming
                      </label>
                      <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={campForm.published} onChange={(e) => setCampForm({ ...campForm, published: e.target.checked })} />
                        Published publicly
                      </label>
                      <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#0D7C85] cursor-pointer">
                        Save Camp
                      </button>
                    </form>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
                    <h3 className="text-sm font-bold text-[#0B1F3A]">Camps ({camps.length})</h3>
                    {camps.map((c) => (
                      <div key={c.id} className="border border-slate-200 rounded-lg p-3 flex justify-between items-center">
                        <div>
                          <p className="text-sm font-bold text-[#0B1F3A]">{c.title}</p>
                          <p className="text-xs text-slate-500 tabular-nums">{c.campDate} · {c.location} · {c.isUpcoming ? 'Upcoming' : 'Past'}</p>
                        </div>
                        <button type="button" onClick={() => handleDelete('medical_camps', c.id)} className="text-red-600 p-1.5 cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
                    <h3 className="text-sm font-bold text-[#0B1F3A]">Camp Registrations ({campRegs.length})</h3>
                    {campRegs.length === 0 ? (
                      <p className="text-xs text-slate-500">No registrations yet.</p>
                    ) : (
                      campRegs.map((r) => (
                        <div key={r.id} className="border border-slate-200 rounded-lg p-3 flex justify-between items-center text-xs">
                          <div>
                            <p className="font-bold text-[#0B1F3A]">{r.fullName} ({r.mobileNumber})</p>
                            <p className="text-slate-500">{r.campTitle || r.campId} · {r.city} · {r.recruitmentInterest}</p>
                          </div>
                          <button type="button" onClick={() => handleDelete('camp_registrations', r.id)} className="text-red-600 p-1.5 cursor-pointer">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* 7. GALLERY */}
              {activeTab === 'gallery' && (
                <div className="space-y-6">
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <h2 className="text-base font-bold text-[#0B1F3A]">Add Gallery Image</h2>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        try {
                          await upsertGalleryItem(galForm);
                          setGalForm({ title: '', category: 'Hospital Photos', imageUrl: '', caption: '', isRepresentative: false, published: true });
                          await loadAll();
                          flash('ok', 'Gallery image saved.');
                        } catch {
                          flash('err', 'Could not save image.');
                        }
                      }}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                    >
                      <input required placeholder="Title *" value={galForm.title} onChange={(e) => setGalForm({ ...galForm, title: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                      <select
                        value={galForm.category}
                        onChange={(e) => setGalForm({ ...galForm, category: e.target.value as GalleryCategoryType })}
                        className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                      >
                        {GALLERY_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                      <input required placeholder="Image URL *" value={galForm.imageUrl} onChange={(e) => setGalForm({ ...galForm, imageUrl: e.target.value })} className="sm:col-span-2 px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                      <input placeholder="Caption (optional)" value={galForm.caption} onChange={(e) => setGalForm({ ...galForm, caption: e.target.value })} className="sm:col-span-2 px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                      <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={galForm.isRepresentative} onChange={(e) => setGalForm({ ...galForm, isRepresentative: e.target.checked })} />
                        Mark as representative image
                      </label>
                      <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#0D7C85] cursor-pointer">
                        Add Image
                      </button>
                    </form>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
                    <h3 className="text-sm font-bold text-[#0B1F3A]">Published Gallery Entries ({gallery.length})</h3>
                    {gallery.map((g) => (
                      <div key={g.id} className="border border-slate-200 rounded-lg p-3 flex justify-between items-center text-sm">
                        <span><strong>{g.title}</strong> · <span className="text-xs text-slate-500">{g.category}</span></span>
                        <button type="button" onClick={() => handleDelete('gallery', g.id)} className="text-red-600 p-1.5 cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 8. YOUTUBE VIDEOS */}
              {activeTab === 'videos' && (
                <div className="space-y-6">
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <h2 className="text-base font-bold text-[#0B1F3A]">Add Official YouTube Video</h2>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const ytId = extractYouTubeId(vidForm.youtubeUrl);
                        if (!ytId) {
                          flash('err', 'Please paste a valid YouTube video URL or 11-character ID.');
                          return;
                        }
                        try {
                          await upsertVideo({ ...vidForm, youtubeId: ytId });
                          setVidForm({ title: '', youtubeUrl: '', category: 'Guidance', description: '', published: true });
                          await loadAll();
                          flash('ok', 'YouTube video added.');
                        } catch {
                          flash('err', 'Could not save video.');
                        }
                      }}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                    >
                      <input required placeholder="Video Title *" value={vidForm.title} onChange={(e) => setVidForm({ ...vidForm, title: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                      <input required placeholder="Category (e.g. SSC GD, Awareness)" value={vidForm.category} onChange={(e) => setVidForm({ ...vidForm, category: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                      <input required placeholder="YouTube URL (https://youtube.com/watch?v=...)" value={vidForm.youtubeUrl} onChange={(e) => setVidForm({ ...vidForm, youtubeUrl: e.target.value })} className="sm:col-span-2 px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                      <input placeholder="Short Description" value={vidForm.description} onChange={(e) => setVidForm({ ...vidForm, description: e.target.value })} className="sm:col-span-2 px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                      <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#0D7C85] cursor-pointer">
                        Save Video
                      </button>
                    </form>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
                    <h3 className="text-sm font-bold text-[#0B1F3A]">Videos ({videos.length})</h3>
                    {videos.map((v) => (
                      <div key={v.id} className="border border-slate-200 rounded-lg p-3 flex justify-between items-center text-sm">
                        <span><strong>{v.title}</strong> · <span className="text-xs font-mono text-slate-500">{v.youtubeId}</span></span>
                        <button type="button" onClick={() => handleDelete('videos', v.id)} className="text-red-600 p-1.5 cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 9. INSTAGRAM LINKS */}
              {activeTab === 'instagram' && (
                <div className="space-y-6">
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <h2 className="text-base font-bold text-[#0B1F3A]">Add Instagram Update</h2>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        try {
                          await upsertInstagramPost(igForm);
                          setIgForm({ caption: '', imageUrl: '', postUrl: settings.instagramUrl, category: 'Awareness', published: true });
                          await loadAll();
                          flash('ok', 'Instagram update saved.');
                        } catch {
                          flash('err', 'Could not save Instagram post.');
                        }
                      }}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                    >
                      <input required placeholder="Image URL *" value={igForm.imageUrl} onChange={(e) => setIgForm({ ...igForm, imageUrl: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                      <input placeholder="Instagram Post URL" value={igForm.postUrl} onChange={(e) => setIgForm({ ...igForm, postUrl: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                      <input required placeholder="Caption *" value={igForm.caption} onChange={(e) => setIgForm({ ...igForm, caption: e.target.value })} className="sm:col-span-2 px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                      <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#0D7C85] cursor-pointer">
                        Save Link
                      </button>
                    </form>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
                    <h3 className="text-sm font-bold text-[#0B1F3A]">Saved Instagram Links ({igPosts.length})</h3>
                    {igPosts.map((p) => (
                      <div key={p.id} className="border border-slate-200 rounded-lg p-3 flex justify-between items-center text-sm">
                        <span className="truncate">{p.caption}</span>
                        <button type="button" onClick={() => handleDelete('instagram_posts', p.id)} className="text-red-600 p-1.5 cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 10. TESTIMONIALS */}
              {activeTab === 'testimonials' && (
                <div className="space-y-6">
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <h2 className="text-base font-bold text-[#0B1F3A]">Add Consented Testimonial</h2>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        try {
                          await upsertTestimonial(testForm);
                          setTestForm({ authorName: '', category: 'SSC GD Aspirant', quote: '', photoUrl: '', rating: 5, consentObtained: false, verified: false, isSample: false, published: false });
                          await loadAll();
                          flash('ok', 'Testimonial saved.');
                        } catch {
                          flash('err', 'Could not save testimonial.');
                        }
                      }}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                    >
                      <input required placeholder="Patient/Candidate Name (with consent) *" value={testForm.authorName} onChange={(e) => setTestForm({ ...testForm, authorName: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                      <input placeholder="Category (e.g. SSC GD Aspirant)" value={testForm.category} onChange={(e) => setTestForm({ ...testForm, category: e.target.value })} className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                      <textarea required placeholder="Review Quote *" value={testForm.quote} onChange={(e) => setTestForm({ ...testForm, quote: e.target.value })} rows={3} className="sm:col-span-2 px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                      <label className="flex items-center gap-2 text-xs">
                        <input type="checkbox" checked={testForm.consentObtained} onChange={(e) => setTestForm({ ...testForm, consentObtained: e.target.checked })} />
                        Explicit consent obtained
                      </label>
                      <label className="flex items-center gap-2 text-xs">
                        <input type="checkbox" checked={testForm.verified} onChange={(e) => setTestForm({ ...testForm, verified: e.target.checked })} />
                        Verified review
                      </label>
                      <label className="flex items-center gap-2 text-xs">
                        <input type="checkbox" checked={testForm.published} onChange={(e) => setTestForm({ ...testForm, published: e.target.checked })} />
                        Publish on website
                      </label>
                      <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#0D7C85] cursor-pointer">
                        Save Testimonial
                      </button>
                    </form>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
                    <h3 className="text-sm font-bold text-[#0B1F3A]">Testimonials ({testimonials.length})</h3>
                    {testimonials.map((t) => (
                      <div key={t.id} className="border border-slate-200 rounded-lg p-3 flex justify-between items-center text-sm">
                        <span><strong>{t.authorName}</strong> · {t.verified ? 'Verified' : 'Unverified'} · {t.published ? 'Published' : 'Draft'}</span>
                        <button type="button" onClick={() => handleDelete('testimonials', t.id)} className="text-red-600 p-1.5 cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 11. FAQS */}
              {activeTab === 'faqs' && (
                <div className="space-y-6">
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-base font-bold text-[#0B1F3A]">Add or Edit FAQ</h2>
                      {faqs.length === 0 && (
                        <button
                          type="button"
                          onClick={() => seedDefaults('faqs')}
                          className="text-xs font-semibold text-[#0D7C85] hover:underline cursor-pointer"
                        >
                          Load Default 9 FAQs
                        </button>
                      )}
                    </div>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        try {
                          await upsertFaq(faqForm);
                          setFaqForm({ question: '', answer: '', order: faqs.length + 1, published: true });
                          await loadAll();
                          flash('ok', 'FAQ saved.');
                        } catch {
                          flash('err', 'Could not save FAQ.');
                        }
                      }}
                      className="space-y-3"
                    >
                      <input required placeholder="Question *" value={faqForm.question} onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                      <textarea required placeholder="Answer *" value={faqForm.answer} onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })} rows={3} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                      <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#0D7C85] cursor-pointer">
                        Save FAQ
                      </button>
                    </form>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
                    <h3 className="text-sm font-bold text-[#0B1F3A]">FAQs ({faqs.length})</h3>
                    {faqs.map((f) => (
                      <div key={f.id} className="border border-slate-200 rounded-lg p-3 flex justify-between items-center text-sm">
                        <span className="truncate pr-4">{f.question}</span>
                        <button type="button" onClick={() => handleDelete('faqs', f.id)} className="text-red-600 p-1.5 cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 12 & 13. CONTACT INFO & WEBSITE SETTINGS */}
              {(activeTab === 'contact' || activeTab === 'settings') && (
                <form
                  onSubmit={handleSaveSettings}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
                >
                  <h2 className="text-base font-bold text-[#0B1F3A]">
                    {activeTab === 'contact' ? 'Contact Information & Maps' : 'Website & Social Settings'}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Hospital Name</label>
                      <input value={settingsForm.hospitalName} onChange={(e) => setSettingsForm({ ...settingsForm, hospitalName: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Tagline</label>
                      <input value={settingsForm.tagline} onChange={(e) => setSettingsForm({ ...settingsForm, tagline: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                      <input value={settingsForm.phone} onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm tabular-nums" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">WhatsApp Number (with 91)</label>
                      <input value={settingsForm.whatsapp} onChange={(e) => setSettingsForm({ ...settingsForm, whatsapp: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm tabular-nums" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                      <input value={settingsForm.email} onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Opening Hours</label>
                      <input value={settingsForm.openingHours} onChange={(e) => setSettingsForm({ ...settingsForm, openingHours: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Full Address</label>
                      <input value={settingsForm.address} onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Verified Google Maps Embed URL (iframe src)</label>
                      <input placeholder="https://www.google.com/maps/embed?pb=..." value={settingsForm.googleMapsEmbedUrl} onChange={(e) => setSettingsForm({ ...settingsForm, googleMapsEmbedUrl: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Google Maps Directions URL</label>
                      <input value={settingsForm.googleMapsDirectionsUrl} onChange={(e) => setSettingsForm({ ...settingsForm, googleMapsDirectionsUrl: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Instagram URL</label>
                      <input value={settingsForm.instagramUrl} onChange={(e) => setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">YouTube Channel URL</label>
                      <input value={settingsForm.youtubeUrl} onChange={(e) => setSettingsForm({ ...settingsForm, youtubeUrl: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm" />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-lg bg-[#0B1F3A] text-white text-sm font-semibold hover:bg-[#0D7C85] cursor-pointer"
                  >
                    Save Settings to Neon PostgreSQL
                  </button>
                </form>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
