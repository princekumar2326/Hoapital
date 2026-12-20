import { apiRequest } from './api';
import type {
  AdminInvitationRecord,
  AppointmentRecord,
  AppointmentStatus,
  CampRegistration,
  DoctorProfile,
  EnquiryRecord,
  EnquiryStatus,
  FaqItem,
  GalleryItem,
  InstagramPost,
  MedicalCamp,
  ProfileRecord,
  RecruitmentGuide,
  ServiceItem,
  SiteSettings,
  TestimonialItem,
  VideoEntry,
} from './types';

// ---------- Public Submissions (Stored in Neon PostgreSQL via backend API) ----------

export async function createAppointment(
  data: Omit<AppointmentRecord, 'id' | 'status' | 'createdAt' | 'updatedAt' | 'adminNotes'> & {
    email?: string;
  }
): Promise<{ id: string; referenceNumber: string }> {
  return apiRequest<{ id: string; referenceNumber: string }>('/api/public/appointments', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function createEnquiry(
  data: Omit<EnquiryRecord, 'id' | 'status' | 'createdAt'>
): Promise<string> {
  const res = await apiRequest<{ id: string }>('/api/public/contact-messages', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return res.id;
}

export async function createCampRegistration(
  data: Omit<CampRegistration, 'id' | 'createdAt'>
): Promise<string> {
  const res = await apiRequest<{ id: string }>('/api/public/camp-registrations', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return res.id;
}

// ---------- Public Reads (Graceful fallback when Neon DATABASE_URL is not configured yet) ----------

export async function fetchSiteSettings(): Promise<SiteSettings | null> {
  try {
    const res = await apiRequest<{ settings: SiteSettings | null }>('/api/public/settings');
    return res.settings ?? null;
  } catch {
    return null;
  }
}

export async function fetchPublishedCollection<T>(
  tableName: string,
  maxItems = 50
): Promise<(T & { id: string })[]> {
  try {
    const res = await apiRequest<{ items: (T & { id: string })[] }>(
      `/api/public/catalog/${encodeURIComponent(tableName)}?limit=${encodeURIComponent(String(maxItems))}`
    );
    return res.items ?? [];
  } catch {
    return [];
  }
}

// ---------- Authenticated Admin Reads & Mutations ----------

export async function fetchAllCollection<T>(
  tableName: string,
  _orderField?: string,
  _maxItems = 100
): Promise<(T & { id: string })[]> {
  const res = await apiRequest<{ items: (T & { id: string })[] }>(
    `/api/admin/collection/${encodeURIComponent(tableName)}`
  );
  return res.items ?? [];
}

export async function updateAppointmentStatus(
  id: string,
  status: AppointmentStatus,
  adminNotes?: string
): Promise<void> {
  await apiRequest(`/api/admin/appointments/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status, ...(adminNotes !== undefined ? { adminNotes } : {}) }),
  });
}

export async function updateEnquiryStatus(id: string, status: EnquiryStatus): Promise<void> {
  await apiRequest(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

// ---------- Admin-Only Mutations ----------

export async function saveSiteSettings(settings: Omit<SiteSettings, 'updatedAt'>): Promise<void> {
  await apiRequest('/api/admin/settings', {
    method: 'PUT',
    body: JSON.stringify(settings),
  });
}

export async function deleteDocument(tableName: string, id: string): Promise<void> {
  await apiRequest(
    `/api/admin/collection/${encodeURIComponent(tableName)}/${encodeURIComponent(id)}`,
    { method: 'DELETE' }
  );
}

export async function upsertService(item: ServiceItem): Promise<string> {
  const res = await apiRequest<{ id: string }>('/api/admin/services', {
    method: 'POST',
    body: JSON.stringify(item),
  });
  return res.id;
}

export async function upsertRecruitment(item: RecruitmentGuide): Promise<string> {
  const res = await apiRequest<{ id: string }>('/api/admin/recruitment', {
    method: 'POST',
    body: JSON.stringify(item),
  });
  return res.id;
}

export async function upsertDoctor(item: DoctorProfile): Promise<string> {
  const res = await apiRequest<{ id: string }>('/api/admin/doctors', {
    method: 'POST',
    body: JSON.stringify(item),
  });
  return res.id;
}

export async function upsertCamp(item: MedicalCamp): Promise<string> {
  const res = await apiRequest<{ id: string }>('/api/admin/camps', {
    method: 'POST',
    body: JSON.stringify(item),
  });
  return res.id;
}

export async function upsertGalleryItem(item: GalleryItem): Promise<string> {
  const res = await apiRequest<{ id: string }>('/api/admin/gallery', {
    method: 'POST',
    body: JSON.stringify(item),
  });
  return res.id;
}

export async function upsertVideo(item: VideoEntry): Promise<string> {
  const res = await apiRequest<{ id: string }>('/api/admin/videos', {
    method: 'POST',
    body: JSON.stringify(item),
  });
  return res.id;
}

export async function upsertInstagramPost(item: InstagramPost): Promise<string> {
  const res = await apiRequest<{ id: string }>('/api/admin/instagram', {
    method: 'POST',
    body: JSON.stringify(item),
  });
  return res.id;
}

export async function upsertTestimonial(item: TestimonialItem): Promise<string> {
  const res = await apiRequest<{ id: string }>('/api/admin/testimonials', {
    method: 'POST',
    body: JSON.stringify(item),
  });
  return res.id;
}

export async function upsertFaq(item: FaqItem): Promise<string> {
  const res = await apiRequest<{ id: string }>('/api/admin/faqs', {
    method: 'POST',
    body: JSON.stringify(item),
  });
  return res.id;
}

// ---------- Admin Accounts & Invitations ----------

export async function fetchAdminUsers(): Promise<ProfileRecord[]> {
  const res = await apiRequest<{ items: ProfileRecord[] }>('/api/admin/users');
  return res.items ?? [];
}

export async function updateAdminUserStatus(id: string, isActive: boolean): Promise<void> {
  await apiRequest(`/api/admin/users/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ isActive }),
  });
}

export async function fetchAdminInvitations(): Promise<AdminInvitationRecord[]> {
  const res = await apiRequest<{ items: AdminInvitationRecord[] }>('/api/admin/invitations');
  return res.items ?? [];
}

export async function createAdminInvitation(
  email: string,
  expiresInHours = 48
): Promise<{ invitation: AdminInvitationRecord; token: string; invitePath: string }> {
  return apiRequest('/api/admin/invitations', {
    method: 'POST',
    body: JSON.stringify({ email, expiresInHours }),
  });
}

export async function revokeAdminInvitation(id: string): Promise<void> {
  await apiRequest(`/api/admin/invitations/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

