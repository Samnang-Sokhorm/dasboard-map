import type {BusinessCategoryId} from './apmp';

export type JobStatus =
  | 'draft'
  | 'pending_approval'
  | 'published'
  | 'paused'
  | 'filled'
  | 'expired'
  | 'rejected';

export type EmploymentType =
  | 'full_time'
  | 'part_time'
  | 'temporary'
  | 'internship';

export type SalaryType = 'monthly' | 'hourly' | 'daily';

export type JobCategoryId =
  | 'front_of_house'
  | 'kitchen_culinary'
  | 'barista_beverage'
  | 'management'
  | 'hospitality_entertainment'
  | 'retail_sales'
  | 'operations_admin'
  | 'delivery'
  | 'it';

export type StaffRequestUrgency = 'low' | 'normal' | 'high' | 'urgent';

export type StaffRequestStatus = 'open' | 'partially_filled' | 'fulfilled' | 'cancelled';

export type ApplicationStatus =
  | 'new'
  | 'reviewing'
  | 'shortlisted'
  | 'interview_scheduled'
  | 'accepted'
  | 'rejected'
  | 'withdrawn';

export interface JobCategoryMeta {
  id: JobCategoryId;
  nameEn: string;
  nameKm: string;
  nameZh: string;
}

export interface JobPost {
  id: string; // e.g. JOB-2026-001
  partnerId: string; // FK -> PartnerMember.id
  businessCategory: BusinessCategoryId;
  jobCategory: JobCategoryId;
  titleEn: string;
  titleKm: string;
  positions: string[];
  staffRequired: number;
  hiredCount: number;
  salaryMin: number;
  salaryMax: number;
  salaryType: SalaryType;
  currency: 'USD';
  employmentType: EmploymentType;
  workingHours: string;
  descriptionEn: string;
  descriptionKm: string;
  responsibilities: string[];
  requiredSkills: string[];
  experienceRequired: string;
  educationRequired: string;
  benefits: string[];
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  districtId: string;
  communeId: string;
  addressEn: string;
  addressKm: string;
  lat: number | null;
  lng: number | null;
  postedDate: string; // YYYY-MM-DD
  expiryDate: string; // YYYY-MM-DD
  status: JobStatus;
  rejectionReason?: string;
  archived?: boolean;
  isDemoData: true;
}

export interface StaffRequest {
  id: string; // e.g. SR-2026-001
  partnerId: string;
  businessCategory: BusinessCategoryId;
  districtId: string;
  positionEn: string;
  positionKm: string;
  staffRequired: number;
  hiredCount: number;
  requestDate: string; // YYYY-MM-DD
  urgency: StaffRequestUrgency;
  status: StaffRequestStatus;
  linkedJobId?: string;
  notes?: string;
  requiredSkills?: string[];
  experiencePreferred?: string;
  salaryMin?: number;
  salaryMax?: number;
  workSchedule?: string;
  workLocation?: string;
  requestedStartDate?: string;
  assignedOfficer?: string;
  rejectionReason?: string;
}

export interface JobSeekerProfile {
  id: string; // e.g. JSK-001
  fullNameEn: string;
  fullNameKm: string;
  avatarInitials: string;
  avatarColor: string;
  photoUrl?: string;
  phone: string;
  email: string;
  desiredPositionEn: string;
  desiredPositionKm: string;
  skills: string[];
  experienceYears: number;
  workExperienceSummary: string;
  education: string;
  preferredDistrictIds: string[];
  expectedSalaryMin: number;
  expectedSalaryMax: number;
  availabilityEn: string;
  availabilityKm: string;
  cvStatus: 'uploaded' | 'draft' | 'missing';
  cvFileName?: string;
  isProfilePublic: boolean; // Explicit user consent gate
  autoAttachVerifiedCertificates?: boolean;
  sharedCertificateIds?: string[];
  shareScoresConsent?: boolean;
  updatedAt: string;
}

export interface JobApplication {
  id: string; // e.g. APP-2026-001
  jobId: string;
  partnerId: string;
  seekerId: string;
  applicantName: string;
  applicantPhone: string;
  applicantEmail: string;
  appliedPosition: string;
  appliedDate: string; // YYYY-MM-DD
  experienceYears: number;
  cvFileName: string;
  coverNote: string;
  status: ApplicationStatus;
  interviewDate?: string; // YYYY-MM-DD HH:mm
  interviewLocation?: string;
  internalNotes?: string;
  attachedCertificateIds?: string[];
  shareScoresConsent?: boolean;
  statusHistory: Array<{
    status: ApplicationStatus;
    date: string;
    note?: string;
  }>;
}

export interface RecruitmentActivity {
  id: string;
  timestamp: string;
  actor: string;
  actorRole: 'admin' | 'partner' | 'seeker';
  actionEn: string;
  actionKm: string;
  targetName: string;
  type: 'job' | 'request' | 'application' | 'interview' | 'hire' | 'approval';
}

export interface SkillTestItem {
  id: string;
  titleEn: string;
  titleKm: string;
  titleZh: string;
  category: string;
  durationMin: number;
  feeLabel: string;
  centerEn: string;
  centerKm: string;
  centerZh: string;
  descriptionEn: string;
  descriptionKm: string;
  descriptionZh: string;
  modulesEn: string[];
}

export interface SkillTestRecord {
  id: string;
  testId: string;
  titleEn: string;
  requestedDate: string;
  centerName: string;
  status: 'demo_requested' | 'completed_sample';
  scoreLabel?: string;
  isDemoData: true;
}
