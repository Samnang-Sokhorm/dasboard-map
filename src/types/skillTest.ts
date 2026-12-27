export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'checked_in'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'no_show';

export type AssessmentOutcome = 'passed' | 'failed' | 'pending_review';

export type ResultApprovalStatus = 'pending_approval' | 'approved' | 'rejected';

export type CertificateStatus =
  | 'pending'
  | 'active'
  | 'expired'
  | 'suspended'
  | 'revoked';

export type TestCenterStaffRole = 'manager' | 'assessor' | 'checkin_officer';

export interface TestCenter {
  id: string; // e.g. TC-PP-01
  branchCode: string;
  nameEn: string;
  nameKm: string;
  nameZh: string;
  addressEn: string;
  addressKm: string;
  addressZh: string;
  districtId: string;
  lat: number;
  lng: number;
  phone: string;
  openingHours: string;
  availableDays: string[]; // e.g. ['Mon','Tue','Wed','Thu','Fri','Sat']
  maxDailyCapacity: number;
  facilities: string[];
  supportedAssessmentIds: string[];
  managerName: string;
  photoUrl?: string;
  active: boolean;
}

export interface TestCenterStaff {
  id: string; // e.g. TCS-01
  centerId: string; // FK -> TestCenter.id
  name: string;
  role: TestCenterStaffRole;
  phone: string;
  authorizedAssessmentIds: string[];
  active: boolean;
}

export interface AssessmentCriterion {
  id: string;
  assessmentId: string; // FK -> SkillAssessment.id
  labelEn: string;
  labelKm: string;
  labelZh: string;
  maxPoints: number;
  weightPct: number;
}

export interface SkillAssessment {
  id: string; // e.g. SA-BARISTA
  code: string;
  categoryKey:
    | 'barista'
    | 'pos_cashier'
    | 'retail_sales'
    | 'office_admin'
    | 'delivery'
    | 'restaurant_service'
    | 'kitchen_ops';
  nameEn: string;
  nameKm: string;
  nameZh: string;
  descriptionEn: string;
  descriptionKm: string;
  descriptionZh: string;
  requiredEquipment: string[];
  durationMin: number;
  feeUsd: number;
  passingScore: number; // 0..100
  rubricNotes: string;
  certificateTitleEn: string;
  certificateTitleKm: string;
  certificateTitleZh: string;
  validityMonths: number | null; // null = no expiry
  supportedCenterIds: string[];
  whatToBring: string[];
  active: boolean;
  /** Keywords matched against job.requiredSkills / jobCategory for partner matching */
  skillKeywords: string[];
}

export interface TestSchedule {
  id: string; // e.g. SCH-001
  centerId: string; // FK -> TestCenter.id
  assessmentId: string; // FK -> SkillAssessment.id
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  capacity: number;
  bookedCount: number;
  status: 'open' | 'full' | 'closed';
}

export interface BookingHistoryEvent {
  status: BookingStatus;
  at: string;
  actor: string;
  note?: string;
}

export interface TestBooking {
  id: string; // e.g. TB-2026-0001
  scheduleId: string; // FK -> TestSchedule.id
  centerId: string; // FK -> TestCenter.id
  assessmentId: string; // FK -> SkillAssessment.id
  candidateId: string; // FK -> JobSeekerProfile.id
  candidateName: string;
  candidatePhone: string;
  candidateEmail: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "09:00–10:00"
  status: BookingStatus;
  qrTokenId: string; // FK -> BookingQrToken.id
  createdAt: string;
  updatedAt: string;
  notes?: string;
  rescheduleRequest?: {
    requestedDate: string;
    requestedTimeSlot: string;
    reason: string;
    requestedAt: string;
  };
  history: BookingHistoryEvent[];
}

export interface BookingQrToken {
  id: string; // e.g. QRT-0001
  bookingId: string; // FK -> TestBooking.id
  token: string; // unique cryptographic-like token string
  issuedAt: string;
  expiresAt: string;
  revokedAt?: string;
  usedAt?: string;
}

export interface CandidateCheckin {
  id: string;
  bookingId: string;
  qrTokenId: string;
  tokenScanned: string;
  centerId: string;
  staffId: string;
  staffName: string;
  checkedInAt: string;
  method: 'qr_scan' | 'manual_id';
  result: 'accepted' | 'rejected';
  reason?: string;
}

export interface AssessmentSession {
  id: string;
  bookingId: string;
  assessmentId: string;
  centerId: string;
  assessorId: string;
  assessorName: string;
  startedAt: string;
  completedAt?: string;
  status: 'in_progress' | 'submitted' | 'approved' | 'rejected';
  evidenceNotes?: string;
  evidenceFileName?: string;
}

export interface AssessmentResult {
  id: string;
  sessionId: string;
  bookingId: string;
  candidateId: string;
  assessmentId: string;
  centerId: string;
  assessorId: string;
  assessorName: string;
  criteriaScores: Record<string, number>; // criterionId -> numeric score
  totalScore: number; // 0..100
  passingScore: number;
  outcome: AssessmentOutcome;
  approvalStatus: ResultApprovalStatus;
  evaluatorNotes: string;
  evidenceFileName?: string;
  submittedAt: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
}

export interface CertificateStatusEvent {
  status: CertificateStatus;
  at: string;
  actor: string;
  reason?: string;
}

export interface Certificate {
  id: string; // e.g. CERT-PP-2026-0001
  verificationCode: string; // unique public lookup code e.g. APMP-BAR-88412A
  resultId: string; // FK -> AssessmentResult.id
  bookingId: string; // FK -> TestBooking.id
  candidateId: string; // FK -> JobSeekerProfile.id
  candidateName: string;
  assessmentId: string; // FK -> SkillAssessment.id
  skillCategory: SkillAssessment['categoryKey'];
  skillNameEn: string;
  skillNameKm: string;
  skillNameZh: string;
  titleEn: string;
  titleKm: string;
  titleZh: string;
  score: number;
  assessmentDate: string;
  centerId: string;
  centerName: string;
  assessorName: string;
  issueDate: string;
  expiryDate: string | null;
  status: CertificateStatus;
  statusHistory: CertificateStatusEvent[];
}

export interface CertificateVerification {
  id: string;
  certificateId: string | null;
  verificationCode: string;
  verifiedByRole: 'admin' | 'partner' | 'public';
  verifiedByName: string;
  verifiedAt: string;
  outcome: 'valid' | 'invalid' | 'revoked' | 'expired' | 'suspended' | 'pending';
}

export interface SkillTestAuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: 'admin' | 'assessor' | 'partner' | 'seeker' | 'staff';
  action: string;
  entityType:
    | 'test_center'
    | 'skill_assessment'
    | 'booking'
    | 'checkin'
    | 'result'
    | 'certificate';
  entityId: string;
  details: string;
}
