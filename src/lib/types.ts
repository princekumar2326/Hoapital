export type AppointmentStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
export type EnquiryStatus = 'New' | 'Reviewed' | 'Resolved';

export type RecruitmentCategoryName =
  | 'SSC GD'
  | 'Army'
  | 'Airforce'
  | 'CAPF'
  | 'CRPF'
  | 'BSF'
  | 'CISF'
  | 'ITBP'
  | 'SSB'
  | 'Police'
  | 'RPF'
  | 'Other';

export type ServiceCategoryType = 'pre-medical' | 'examination' | 'treatment';

export type GalleryCategoryType =
  | 'Hospital Photos'
  | 'Medical Checkups'
  | 'Medical Camps'
  | 'Patient Awareness'
  | 'Hospital Events'
  | 'Medical Team';

export interface AppointmentRecord {
  id?: string;
  referenceNumber: string;
  fullName: string;
  mobileNumber: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
  city: string;
  recruitmentCategory: RecruitmentCategoryName;
  serviceRequired: string;
  preferredDate: string;
  preferredTime: string;
  message?: string;
  status: AppointmentStatus;
  adminNotes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EnquiryRecord {
  id?: string;
  fullName: string;
  mobileNumber: string;
  email?: string;
  subject: string;
  message: string;
  status: EnquiryStatus;
  createdAt?: unknown;
}

export interface ServiceItem {
  id?: string;
  title: string;
  category: ServiceCategoryType;
  description: string;
  iconName?: string;
  availabilityNote?: string;
  order?: number;
  published: boolean;
  updatedAt?: unknown;
}

export interface RecruitmentGuide {
  id?: string;
  slug: string;
  name: string;
  summary: string;
  checkupNotes?: string;
  officialNotificationUrl?: string;
  lastVerifiedDate?: string;
  published: boolean;
  updatedAt?: unknown;
}

export interface DoctorProfile {
  id?: string;
  name: string;
  qualification: string;
  specialization: string;
  designation: string;
  registrationNote?: string;
  bio?: string;
  photoUrl?: string;
  verified: boolean;
  published: boolean;
  updatedAt?: unknown;
}

export interface MedicalCamp {
  id?: string;
  title: string;
  location: string;
  campDate: string;
  timeRange?: string;
  description?: string;
  registrationInfo?: string;
  imageUrl?: string;
  videoUrl?: string;
  isUpcoming: boolean;
  published: boolean;
  updatedAt?: unknown;
}

export interface CampRegistration {
  id?: string;
  campId: string;
  campTitle?: string;
  fullName: string;
  mobileNumber: string;
  city?: string;
  recruitmentInterest?: string;
  createdAt?: unknown;
}

export interface GalleryItem {
  id?: string;
  title: string;
  category: GalleryCategoryType;
  imageUrl: string;
  caption?: string;
  isRepresentative: boolean;
  published: boolean;
  updatedAt?: unknown;
}

export interface VideoEntry {
  id?: string;
  title: string;
  youtubeUrl: string;
  youtubeId: string;
  category: string;
  description?: string;
  published: boolean;
  updatedAt?: unknown;
}

export interface InstagramPost {
  id?: string;
  caption: string;
  imageUrl: string;
  postUrl?: string;
  category?: string;
  published: boolean;
  updatedAt?: unknown;
}

export interface TestimonialItem {
  id?: string;
  authorName: string;
  category?: string;
  quote: string;
  photoUrl?: string;
  rating?: number;
  consentObtained: boolean;
  verified: boolean;
  isSample?: boolean;
  published: boolean;
  updatedAt?: unknown;
}

export interface FaqItem {
  id?: string;
  question: string;
  answer: string;
  order?: number;
  published: boolean;
  updatedAt?: unknown;
}

export interface SiteSettings {
  hospitalName: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  openingHours: string;
  instagramUrl: string;
  youtubeUrl: string;
  instagramFollowersText: string;
  youtubeSubscribersText: string;
  youtubeVideosText: string;
  googleMapsEmbedUrl: string;
  googleMapsDirectionsUrl: string;
  updatedAt?: unknown;
}

export type UserRole = 'admin';

export interface ProfileRecord {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt?: string;
}

export interface AdminInvitationRecord {
  id: string;
  email: string;
  invitedBy: string | null;
  status: 'Pending' | 'Used' | 'Expired' | 'Revoked';
  expiresAt: string;
  usedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
}

