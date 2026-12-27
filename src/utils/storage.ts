import type {
  ActivityEntry,
  AdminUser,
  BusinessCategoryMeta,
  Language,
  NotificationItem,
  PartnerMember,
  PortalRole,
  VerificationHistoryEntry,
} from '../types/apmp';
import type {
  JobApplication,
  JobPost,
  JobSeekerProfile,
  RecruitmentActivity,
  StaffRequest,
} from '../types/recruitment';
import type {
  AssessmentCriterion,
  AssessmentResult,
  AssessmentSession,
  BookingQrToken,
  CandidateCheckin,
  Certificate,
  CertificateVerification,
  SkillAssessment,
  SkillTestAuditEntry,
  TestBooking,
  TestCenter,
  TestCenterStaff,
  TestSchedule,
} from '../types/skillTest';

const STORAGE_KEY = 'apmp_platform_state_v1';
const MEMBERS_KEY = 'apmp_members_state_v1';

export interface PersistedPlatformState {
  lang?: Language;
  portalRole?: PortalRole;
  categories?: BusinessCategoryMeta[];
  activities?: ActivityEntry[];
  verificationHistory?: VerificationHistoryEntry[];
  adminUsers?: AdminUser[];
  notifications?: NotificationItem[];
  jobs?: JobPost[];
  staffRequests?: StaffRequest[];
  applications?: JobApplication[];
  seekers?: JobSeekerProfile[];
  recruitmentActivities?: RecruitmentActivity[];
  activePartnerId?: string;
  savedJobIds?: string[];
  testCenters?: TestCenter[];
  testCenterStaff?: TestCenterStaff[];
  skillAssessments?: SkillAssessment[];
  assessmentCriteria?: AssessmentCriterion[];
  testSchedules?: TestSchedule[];
  testBookings?: TestBooking[];
  bookingQrTokens?: BookingQrToken[];
  candidateCheckins?: CandidateCheckin[];
  assessmentSessions?: AssessmentSession[];
  assessmentResults?: AssessmentResult[];
  certificates?: Certificate[];
  certificateVerifications?: CertificateVerification[];
  skillTestAuditLogs?: SkillTestAuditEntry[];
}

export function loadPersistedPlatformState(): PersistedPlatformState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PersistedPlatformState;
  } catch {
    return null;
  }
}

export function savePersistedPlatformState(state: PersistedPlatformState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Gracefully skip if browser storage quota is exceeded or disabled
  }
}

export function loadPersistedMembers(): PartnerMember[] | null {
  try {
    const raw = window.localStorage.getItem(MEMBERS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? (parsed as PartnerMember[]) : null;
  } catch {
    return null;
  }
}

export function savePersistedMembers(members: PartnerMember[]): void {
  try {
    window.localStorage.setItem(MEMBERS_KEY, JSON.stringify(members));
  } catch {
    // Gracefully skip if 6,000-record dataset exceeds localStorage quota
  }
}

export function clearPersistedPlatformState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(MEMBERS_KEY);
  } catch {
    // Ignore storage access errors
  }
}
