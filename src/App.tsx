/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useCallback, useEffect, useMemo, useState} from 'react';
import {AdminView, SettingsView} from './components/AdminViews';
import {CategoriesView} from './components/CategoriesView';
import {DashboardView} from './components/DashboardView';
import {
  ApplicantsView,
  JobOverviewView,
  JobPostsView,
  JobSeekerDirectoryView,
  RecruitmentReportsView,
  StaffRequestsView,
} from './components/JobAdminViews';
import {JobLocationMapView} from './components/JobLocationMapView';
import {JobSeekerPortal} from './components/JobSeekerPortal';
import {LocationManagementView} from './components/LocationManagementView';
import {MemberProfileDrawer} from './components/MemberProfileDrawer';
import {MemberFormModal, MembersView} from './components/MembersView';
import {PartnerDirectoryView} from './components/PartnerDirectoryView';
import {PartnerMapView} from './components/PartnerMapView';
import {ReportsView} from './components/ReportsView';
import {ShopPartnerPortal} from './components/ShopPartnerPortal';
import {Sidebar} from './components/Sidebar';
import {TopBar} from './components/TopBar';
import {BUSINESS_CATEGORIES} from './data/cambodiaLocations';
import {TRANSLATIONS} from './data/i18n';
import {
  generateMockMembers,
  INITIAL_ACTIVITY_LOG,
  INITIAL_ADMIN_USERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_VERIFICATION_HISTORY,
} from './data/mockMembers';
import {
  buildInitialRecruitmentData,
  DEFAULT_CURRENT_SEEKER_ID,
} from './data/mockRecruitment';
import {
  AssessmentResultsAdminView,
  CertificatesAdminView,
  QrCheckinAdminView,
  SkillAssessmentsAdminView,
  SkillTestDashboardView,
  TestBookingsAdminView,
  TestCentersAdminView,
} from './components/SkillTestAdminViews';
import {
  buildInitialSkillTestData,
  TODAY_ISO,
} from './data/mockSkillTests';
import {
  clearPersistedPlatformState,
  loadPersistedMembers,
  loadPersistedPlatformState,
  savePersistedMembers,
  savePersistedPlatformState,
} from './utils/storage';
import type {
  ActivityEntry,
  AdminUser,
  BusinessCategoryId,
  BusinessCategoryMeta,
  Language,
  LocationUpdatePayload,
  MembershipStatus,
  NavPageId,
  NotificationItem,
  PartnerMember,
  PortalRole,
  VerificationHistoryEntry,
} from './types/apmp';
import type {
  ApplicationStatus,
  JobApplication,
  JobPost,
  JobSeekerProfile,
  JobStatus,
  RecruitmentActivity,
  StaffRequest,
} from './types/recruitment';
import type {
  AssessmentCriterion,
  AssessmentOutcome,
  AssessmentResult,
  AssessmentSession,
  BookingQrToken,
  BookingStatus,
  CandidateCheckin,
  Certificate,
  CertificateStatus,
  CertificateVerification,
  SkillAssessment,
  SkillTestAuditEntry,
  TestBooking,
  TestCenter,
  TestCenterStaff,
  TestSchedule,
} from './types/skillTest';

function nowTimestamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function App() {
  const [initialPersisted] = useState(() => loadPersistedPlatformState());
  const [lang, setLang] = useState<Language>(() => initialPersisted?.lang ?? 'en');
  const [activePage, setActivePage] = useState<NavPageId>('dashboard');
  const [resultsInitialTab, setResultsInitialTab] = useState<'sessions' | 'approval'>('sessions');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [globalSearch, setGlobalSearch] = useState('');
  const [membersSearchSeed, setMembersSearchSeed] = useState('');

  const [members, setMembers] = useState<PartnerMember[]>(
    () => loadPersistedMembers() ?? generateMockMembers(),
  );
  const [categories, setCategories] = useState<BusinessCategoryMeta[]>(
    () => initialPersisted?.categories ?? BUSINESS_CATEGORIES.map((c) => ({...c})),
  );
  const [activities, setActivities] = useState<ActivityEntry[]>(
    () => initialPersisted?.activities ?? INITIAL_ACTIVITY_LOG,
  );
  const [verificationHistory, setVerificationHistory] = useState<VerificationHistoryEntry[]>(
    () => initialPersisted?.verificationHistory ?? INITIAL_VERIFICATION_HISTORY,
  );
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>(
    () => initialPersisted?.adminUsers ?? INITIAL_ADMIN_USERS,
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    () => initialPersisted?.notifications ?? INITIAL_NOTIFICATIONS,
  );

  const [profileMember, setProfileMember] = useState<PartnerMember | null>(null);
  const [editingMember, setEditingMember] = useState<PartnerMember | null>(null);
  const [focusMapMember, setFocusMapMember] = useState<PartnerMember | null>(null);
  const [mapCategoryFilter, setMapCategoryFilter] = useState<BusinessCategoryId | null>(null);
  const [selectedDistrictId, setSelectedDistrictId] = useState<string | null>(null);

  // Connected Job & Staff Recruitment state (single shared source across all 3 portals)
  const [portalRole, setPortalRole] = useState<PortalRole>(
    () => initialPersisted?.portalRole ?? 'admin',
  );
  const [recruitmentSeed] = useState(() => buildInitialRecruitmentData(members));
  const [jobs, setJobs] = useState<JobPost[]>(
    () => initialPersisted?.jobs ?? recruitmentSeed.jobs,
  );
  const [staffRequests, setStaffRequests] = useState<StaffRequest[]>(
    () => initialPersisted?.staffRequests ?? recruitmentSeed.staffRequests,
  );
  const [applications, setApplications] = useState<JobApplication[]>(
    () => initialPersisted?.applications ?? recruitmentSeed.applications,
  );
  const [seekers, setSeekers] = useState<JobSeekerProfile[]>(
    () => initialPersisted?.seekers ?? recruitmentSeed.seekers,
  );
  const [recruitmentActivities, setRecruitmentActivities] = useState<RecruitmentActivity[]>(
    () => initialPersisted?.recruitmentActivities ?? recruitmentSeed.activities,
  );
  const [activePartnerId, setActivePartnerId] = useState<string>(
    () => initialPersisted?.activePartnerId ?? recruitmentSeed.defaultPartnerId,
  );
  const [currentSeekerId] = useState<string>(DEFAULT_CURRENT_SEEKER_ID);
  const [savedJobIds, setSavedJobIds] = useState<string[]>(
    () => initialPersisted?.savedJobIds ?? [],
  );

  // Connected Skill Test Center & Certification state (shared across all 3 portals)
  const [skillSeed] = useState(() => buildInitialSkillTestData(recruitmentSeed.seekers));
  const [testCenters, setTestCenters] = useState<TestCenter[]>(
    () => initialPersisted?.testCenters ?? skillSeed.centers,
  );
  const [testCenterStaff, setTestCenterStaff] = useState<TestCenterStaff[]>(
    () => initialPersisted?.testCenterStaff ?? skillSeed.staff,
  );
  const [skillAssessments, setSkillAssessments] = useState<SkillAssessment[]>(
    () => initialPersisted?.skillAssessments ?? skillSeed.assessments,
  );
  const [assessmentCriteria, setAssessmentCriteria] = useState<AssessmentCriterion[]>(
    () => initialPersisted?.assessmentCriteria ?? skillSeed.criteria,
  );
  const [testSchedules, setTestSchedules] = useState<TestSchedule[]>(
    () => initialPersisted?.testSchedules ?? skillSeed.schedules,
  );
  const [testBookings, setTestBookings] = useState<TestBooking[]>(
    () => initialPersisted?.testBookings ?? skillSeed.bookings,
  );
  const [bookingQrTokens, setBookingQrTokens] = useState<BookingQrToken[]>(
    () => initialPersisted?.bookingQrTokens ?? skillSeed.qrTokens,
  );
  const [candidateCheckins, setCandidateCheckins] = useState<CandidateCheckin[]>(
    () => initialPersisted?.candidateCheckins ?? skillSeed.checkins,
  );
  const [assessmentSessions, setAssessmentSessions] = useState<AssessmentSession[]>(
    () => initialPersisted?.assessmentSessions ?? skillSeed.sessions,
  );
  const [assessmentResults, setAssessmentResults] = useState<AssessmentResult[]>(
    () => initialPersisted?.assessmentResults ?? skillSeed.results,
  );
  const [certificates, setCertificates] = useState<Certificate[]>(
    () => initialPersisted?.certificates ?? skillSeed.certificates,
  );
  const [certificateVerifications, setCertificateVerifications] = useState<
    CertificateVerification[]
  >(() => initialPersisted?.certificateVerifications ?? skillSeed.verifications);
  const [skillTestAuditLogs, setSkillTestAuditLogs] = useState<SkillTestAuditEntry[]>(
    () => initialPersisted?.skillTestAuditLogs ?? skillSeed.auditLogs,
  );

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Debounced auto-save to localStorage so demo changes survive browser refresh
  useEffect(() => {
    const timer = window.setTimeout(() => {
      savePersistedPlatformState({
        lang,
        portalRole,
        categories,
        activities,
        verificationHistory,
        adminUsers,
        notifications,
        jobs,
        staffRequests,
        applications,
        seekers,
        recruitmentActivities,
        activePartnerId,
        savedJobIds,
        testCenters,
        testCenterStaff,
        skillAssessments,
        assessmentCriteria,
        testSchedules,
        testBookings,
        bookingQrTokens,
        candidateCheckins,
        assessmentSessions,
        assessmentResults,
        certificates,
        certificateVerifications,
        skillTestAuditLogs,
      });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [
    lang,
    portalRole,
    categories,
    activities,
    verificationHistory,
    adminUsers,
    notifications,
    jobs,
    staffRequests,
    applications,
    seekers,
    recruitmentActivities,
    activePartnerId,
    savedJobIds,
    testCenters,
    testCenterStaff,
    skillAssessments,
    assessmentCriteria,
    testSchedules,
    testBookings,
    bookingQrTokens,
    candidateCheckins,
    assessmentSessions,
    assessmentResults,
    certificates,
    certificateVerifications,
    skillTestAuditLogs,
  ]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      savePersistedMembers(members);
    }, 400);
    return () => window.clearTimeout(timer);
  }, [members]);

  const missingGpsCount = useMemo(
    () => members.filter((m) => m.gpsStatus === 'missing').length,
    [members],
  );
  const pendingCount = useMemo(
    () => members.filter((m) => m.status === 'pending').length,
    [members],
  );
  const pendingJobsCount = useMemo(
    () => jobs.filter((j) => !j.archived && j.status === 'pending_approval').length,
    [jobs],
  );
  const openStaffRequestsCount = useMemo(
    () => staffRequests.filter((r) => r.status === 'open' || r.status === 'partially_filled').length,
    [staffRequests],
  );
  const pendingTestBookingsCount = useMemo(
    () => testBookings.filter((b) => b.status === 'pending').length,
    [testBookings],
  );
  const pendingResultsCount = useMemo(
    () => assessmentResults.filter((r) => r.approvalStatus === 'pending_approval').length,
    [assessmentResults],
  );
  const currentSeekerProfile = useMemo(
    () => seekers.find((s) => s.id === currentSeekerId) ?? seekers[0],
    [seekers, currentSeekerId],
  );

  const pushRecruitmentActivity = useCallback(
    (entry: Omit<RecruitmentActivity, 'id' | 'timestamp'>) => {
      setRecruitmentActivities((prev) => [
        {...entry, id: `RA-${Date.now()}`, timestamp: nowTimestamp()},
        ...prev,
      ]);
    },
    [],
  );

  const handleUpdateJobStatus = useCallback(
    (jobId: string, status: JobStatus, reason?: string) => {
      setJobs((prev) =>
        prev.map((j) =>
          j.id === jobId
            ? {...j, status, rejectionReason: reason ?? j.rejectionReason}
            : j,
        ),
      );
      pushRecruitmentActivity({
        actor: portalRole === 'admin' ? 'Sokunthea Meas' : 'Shop Partner',
        actorRole: portalRole === 'admin' ? 'admin' : 'partner',
        actionEn: `Updated job status to ${status.replace('_', ' ')}`,
        actionKm: `បានប្តូរស្ថានភាពដំណឹងការងារ`,
        targetName: jobId,
        type: 'approval',
      });
    },
    [portalRole, pushRecruitmentActivity],
  );

  const handleToggleArchiveJob = useCallback(
    (jobId: string) => {
      setJobs((prev) =>
        prev.map((j) => (j.id === jobId ? {...j, archived: !j.archived} : j)),
      );
      pushRecruitmentActivity({
        actor: portalRole === 'admin' ? 'Sokunthea Meas' : 'Shop Partner',
        actorRole: portalRole === 'admin' ? 'admin' : 'partner',
        actionEn: 'Toggled archive state on job post',
        actionKm: 'បានប្តូរស្ថានភាពរក្សាទុកដំណឹងការងារ',
        targetName: jobId,
        type: 'job',
      });
    },
    [portalRole, pushRecruitmentActivity],
  );

  const handleCreateJob = useCallback(
    (jobData: Omit<JobPost, 'id' | 'isDemoData'>) => {
      const nextId = `JOB-2026-${String(jobs.length + 1).padStart(3, '0')}`;
      setJobs((prev) => [{...jobData, id: nextId, isDemoData: true}, ...prev]);
      pushRecruitmentActivity({
        actor: portalRole === 'admin' ? 'Sokunthea Meas' : jobData.contactName,
        actorRole: portalRole === 'admin' ? 'admin' : 'partner',
        actionEn:
          jobData.status === 'draft'
            ? 'Saved job post draft'
            : jobData.status === 'published'
              ? 'Published new job post'
              : 'Submitted new job post for review',
        actionKm:
          jobData.status === 'draft'
            ? 'បានរក្សាទុកសេចក្តីព្រាងដំណឹងការងារ'
            : 'បានបង្កើតដំណឹងជ្រើសរើសបុគ្គលិកថ្មី',
        targetName: jobData.titleEn,
        type: 'job',
      });
    },
    [jobs.length, portalRole, pushRecruitmentActivity],
  );

  const handleEditJob = useCallback(
    (jobId: string, patch: Partial<JobPost>) => {
      setJobs((prev) =>
        prev.map((j) =>
          j.id === jobId
            ? {
                ...j,
                ...patch,
                hiredCount: patch.hiredCount === undefined ? j.hiredCount : patch.hiredCount,
              }
            : j,
        ),
      );
      pushRecruitmentActivity({
        actor: portalRole === 'admin' ? 'Sokunthea Meas' : 'Shop Partner',
        actorRole: portalRole === 'admin' ? 'admin' : 'partner',
        actionEn: 'Updated job post details',
        actionKm: 'បានកែប្រែព័ត៌មានដំណឹងការងារ',
        targetName: patch.titleEn ?? jobId,
        type: 'job',
      });
    },
    [portalRole, pushRecruitmentActivity],
  );

  const handleDuplicateJob = useCallback(
    (job: JobPost) => {
      const nextId = `JOB-2026-${String(jobs.length + 1).padStart(3, '0')}`;
      const today = nowTimestamp().slice(0, 10);
      const copy: JobPost = {
        ...job,
        id: nextId,
        titleEn: `${job.titleEn} (Copy)`,
        titleKm: `${job.titleKm} (ចម្លង)`,
        status: 'draft',
        hiredCount: 0,
        postedDate: today,
        archived: false,
        rejectionReason: undefined,
        isDemoData: true,
      };
      setJobs((prev) => [copy, ...prev]);
      pushRecruitmentActivity({
        actor: portalRole === 'admin' ? 'Sokunthea Meas' : job.contactName,
        actorRole: portalRole === 'admin' ? 'admin' : 'partner',
        actionEn: 'Duplicated job post as draft',
        actionKm: 'បានចម្លងដំណឹងការងារជាសេចក្តីព្រាង',
        targetName: copy.titleEn,
        type: 'job',
      });
    },
    [jobs.length, portalRole, pushRecruitmentActivity],
  );

  const handleCreateStaffRequest = useCallback(
    (reqData: Omit<StaffRequest, 'id'>) => {
      const nextId = `SR-2026-${String(staffRequests.length + 200).padStart(3, '0')}`;
      setStaffRequests((prev) => [{...reqData, id: nextId}, ...prev]);
      pushRecruitmentActivity({
        actor: 'Shop Partner',
        actorRole: 'partner',
        actionEn: `Requested ${reqData.staffRequired} ${reqData.positionEn}`,
        actionKm: `បានស្នើសុំបុគ្គលិក ${reqData.positionKm}`,
        targetName: reqData.partnerId,
        type: 'request',
      });
    },
    [staffRequests.length, pushRecruitmentActivity],
  );

  const handleUpdateStaffRequest = useCallback(
    (reqId: string, patch: Partial<StaffRequest>) => {
      setStaffRequests((prev) =>
        prev.map((r) => (r.id === reqId ? {...r, ...patch} : r)),
      );
      pushRecruitmentActivity({
        actor: portalRole === 'admin' ? 'Sokunthea Meas' : 'Shop Partner',
        actorRole: portalRole === 'admin' ? 'admin' : 'partner',
        actionEn: patch.status
          ? `Updated staff request to ${patch.status.replace('_', ' ')}`
          : 'Updated staff request details',
        actionKm: 'បានធ្វើបច្ចុប្បន្នភាពសំណើបុគ្គលិក',
        targetName: reqId,
        type: 'request',
      });
    },
    [portalRole, pushRecruitmentActivity],
  );

  const handleToggleSaveJob = useCallback((jobId: string) => {
    setSavedJobIds((prev) =>
      prev.includes(jobId) ? prev.filter((id) => id !== jobId) : [...prev, jobId],
    );
  }, []);

  const handleUpdateApplication = useCallback(
    (
      appId: string,
      patch: {
        status?: ApplicationStatus;
        interviewDate?: string;
        interviewLocation?: string;
        internalNotes?: string;
      },
    ) => {
      const existing = applications.find((a) => a.id === appId);
      setApplications((prev) =>
        prev.map((a) => {
          if (a.id !== appId) return a;
          const nextStatus = patch.status ?? a.status;
          const nextHistory =
            patch.status && patch.status !== a.status
              ? [
                  ...a.statusHistory,
                  {
                    status: nextStatus,
                    date: nowTimestamp().slice(0, 10),
                    note: patch.internalNotes,
                  },
                ]
              : a.statusHistory;
          return {
            ...a,
            status: nextStatus,
            interviewDate: patch.interviewDate ?? a.interviewDate,
            interviewLocation: patch.interviewLocation ?? a.interviewLocation,
            internalNotes: patch.internalNotes ?? a.internalNotes,
            statusHistory: nextHistory,
          };
        }),
      );

      // Sync hired headcount when an applicant is newly accepted
      if (existing && patch.status === 'accepted' && existing.status !== 'accepted') {
        setJobs((prev) =>
          prev.map((j) =>
            j.id === existing.jobId
              ? {
                  ...j,
                  hiredCount: Math.min(j.staffRequired, j.hiredCount + 1),
                  status:
                    j.hiredCount + 1 >= j.staffRequired ? 'filled' : j.status,
                }
              : j,
          ),
        );
        setStaffRequests((prev) =>
          prev.map((r) => {
            if (r.linkedJobId !== existing.jobId) return r;
            const nextHired = Math.min(r.staffRequired, r.hiredCount + 1);
            return {
              ...r,
              hiredCount: nextHired,
              status: nextHired >= r.staffRequired ? 'fulfilled' : 'partially_filled',
            };
          }),
        );
      }

      if (existing && patch.status) {
        pushRecruitmentActivity({
          actor: portalRole === 'admin' ? 'Sokunthea Meas' : 'Shop Partner',
          actorRole: portalRole === 'admin' ? 'admin' : 'partner',
          actionEn: `Updated applicant status to ${patch.status.replace('_', ' ')}`,
          actionKm: 'បានធ្វើបច្ចុប្បន្នភាពស្ថានភាពបេក្ខជន',
          targetName: existing.applicantName,
          type: patch.status === 'accepted' ? 'hire' : patch.status === 'interview_scheduled' ? 'interview' : 'application',
        });
      }
    },
    [applications, portalRole, pushRecruitmentActivity],
  );

  const handleApplyJob = useCallback(
    (
      job: JobPost,
      coverNote: string,
      cvFileName: string,
      attachedCertificateIds?: string[],
      shareScoresConsent?: boolean,
    ) => {
      const duplicate = applications.some(
        (a) =>
          a.jobId === job.id &&
          a.seekerId === currentSeekerProfile.id &&
          a.status !== 'withdrawn',
      );
      if (duplicate) {
        return {
          ok: false,
          message: 'You have already submitted an active application for this vacancy.',
        };
      }
      const nextId = `APP-2026-${String(applications.length + 100).padStart(3, '0')}`;
      const today = nowTimestamp().slice(0, 10);
      const newApp: JobApplication = {
        id: nextId,
        jobId: job.id,
        partnerId: job.partnerId,
        seekerId: currentSeekerProfile.id,
        applicantName: currentSeekerProfile.fullNameEn,
        applicantPhone: currentSeekerProfile.phone,
        applicantEmail: currentSeekerProfile.email,
        appliedPosition: job.titleEn,
        appliedDate: today,
        experienceYears: currentSeekerProfile.experienceYears,
        cvFileName: cvFileName || 'Resume.pdf',
        coverNote: coverNote.trim() || `Applied for ${job.titleEn}.`,
        status: 'new',
        statusHistory: [{status: 'new', date: today, note: 'Submitted via Job Seeker App.'}],
        attachedCertificateIds,
        shareScoresConsent,
      };
      setApplications((prev) => [newApp, ...prev]);
      pushRecruitmentActivity({
        actor: currentSeekerProfile.fullNameEn,
        actorRole: 'seeker',
        actionEn: 'Submitted new job application',
        actionKm: 'បានដាក់ពាក្យស្វែងរកការងារថ្មី',
        targetName: job.titleEn,
        type: 'application',
      });
      return {
        ok: true,
        message: `Application ${nextId} submitted for ${job.titleEn}! Track it in My Applications.`,
      };
    },
    [applications, currentSeekerProfile, pushRecruitmentActivity],
  );

  const handleUpdateSeekerProfile = useCallback((next: JobSeekerProfile) => {
    setSeekers((prev) => prev.map((s) => (s.id === next.id ? next : s)));
  }, []);

  /* ── Skill Test Center & Certification Handlers ── */
  const pushSkillAudit = useCallback(
    (entry: Omit<SkillTestAuditEntry, 'id' | 'timestamp'>) => {
      setSkillTestAuditLogs((prev) => [
        {
          ...entry,
          id: `STA-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          timestamp: nowTimestamp(),
        },
        ...prev,
      ]);
    },
    [],
  );

  const handleSaveTestCenter = useCallback(
    (data: Omit<TestCenter, 'id'>, existingId?: string) => {
      if (existingId) {
        setTestCenters((prev) =>
          prev.map((c) => (c.id === existingId ? {...data, id: existingId} : c)),
        );
        pushSkillAudit({
          actor: 'Sokunthea Meas',
          role: 'admin',
          action: 'Updated test center branch',
          entityType: 'test_center',
          entityId: existingId,
          details: `Updated ${data.nameEn} (${data.branchCode})`,
        });
      } else {
        const nextId = `TC-PP-${String(testCenters.length + 1).padStart(2, '0')}`;
        setTestCenters((prev) => [{...data, id: nextId}, ...prev]);
        pushSkillAudit({
          actor: 'Sokunthea Meas',
          role: 'admin',
          action: 'Created test center branch',
          entityType: 'test_center',
          entityId: nextId,
          details: `Created ${data.nameEn} (${data.branchCode})`,
        });
      }
    },
    [testCenters.length, pushSkillAudit],
  );

  const handleToggleCenterActive = useCallback(
    (centerId: string) => {
      setTestCenters((prev) =>
        prev.map((c) => (c.id === centerId ? {...c, active: !c.active} : c)),
      );
      const target = testCenters.find((c) => c.id === centerId);
      pushSkillAudit({
        actor: 'Sokunthea Meas',
        role: 'admin',
        action: target?.active ? 'Deactivated test center' : 'Activated test center',
        entityType: 'test_center',
        entityId: centerId,
        details: target ? `${target.nameEn} toggled active state` : centerId,
      });
    },
    [testCenters, pushSkillAudit],
  );

  const handleSaveAssessment = useCallback(
    (
      data: Omit<SkillAssessment, 'id'>,
      newCriteria: Array<{labelEn: string; maxPoints: number}>,
      existingId?: string,
    ) => {
      const targetId =
        existingId ?? `SA-${data.code.replace(/[^A-Z0-9]/gi, '').toUpperCase() || Date.now()}`;
      if (existingId) {
        setSkillAssessments((prev) =>
          prev.map((a) => (a.id === existingId ? {...data, id: existingId} : a)),
        );
      } else {
        setSkillAssessments((prev) => [{...data, id: targetId}, ...prev]);
      }

      if (newCriteria.length > 0) {
        const totalMax = newCriteria.reduce((sum, c) => sum + Math.max(1, c.maxPoints), 0);
        const mapped: AssessmentCriterion[] = newCriteria.map((c, idx) => ({
          id: `CR-${targetId}-${idx + 1}`,
          assessmentId: targetId,
          labelEn: c.labelEn,
          labelKm: c.labelEn,
          labelZh: c.labelEn,
          maxPoints: Math.max(1, c.maxPoints),
          weightPct: Math.round((Math.max(1, c.maxPoints) / totalMax) * 100),
        }));
        setAssessmentCriteria((prev) => [
          ...prev.filter((c) => c.assessmentId !== targetId),
          ...mapped,
        ]);
      }

      // Sync supported centers bidirectional reference
      setTestCenters((prev) =>
        prev.map((center) => {
          const shouldSupport = data.supportedCenterIds.includes(center.id);
          const currentlySupports = center.supportedAssessmentIds.includes(targetId);
          if (shouldSupport && !currentlySupports) {
            return {...center, supportedAssessmentIds: [...center.supportedAssessmentIds, targetId]};
          }
          if (!shouldSupport && currentlySupports) {
            return {
              ...center,
              supportedAssessmentIds: center.supportedAssessmentIds.filter((id) => id !== targetId),
            };
          }
          return center;
        }),
      );

      pushSkillAudit({
        actor: 'Sokunthea Meas',
        role: 'admin',
        action: existingId ? 'Updated skill assessment' : 'Created skill assessment',
        entityType: 'skill_assessment',
        entityId: targetId,
        details: `${data.nameEn} (passing ${data.passingScore}%)`,
      });
    },
    [pushSkillAudit],
  );

  const handleBookTest = useCallback(
    (payload: {
      scheduleId: string;
      candidateId: string;
      candidateName: string;
      candidatePhone: string;
      candidateEmail: string;
      notes?: string;
    }) => {
      const schedule = testSchedules.find((s) => s.id === payload.scheduleId);
      if (!schedule) {
        return {ok: false, message: 'Selected schedule slot was not found.'};
      }
      if (schedule.status === 'closed' || schedule.bookedCount >= schedule.capacity) {
        return {ok: false, message: 'This schedule slot is already at full capacity.'};
      }
      const duplicate = testBookings.some(
        (b) =>
          b.candidateId === payload.candidateId &&
          b.scheduleId === payload.scheduleId &&
          b.status !== 'cancelled',
      );
      if (duplicate) {
        return {ok: false, message: 'You already have an active booking for this slot.'};
      }

      const ts = nowTimestamp();
      const nextNum = testBookings.length + 1;
      const bookingId = `TB-2026-${String(nextNum).padStart(4, '0')}`;
      const qrTokenId = `QRT-${String(bookingQrTokens.length + 1).padStart(4, '0')}`;
      const tokenCode = `APMP-TB-${bookingId.slice(-4)}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

      const newToken: BookingQrToken = {
        id: qrTokenId,
        bookingId,
        token: tokenCode,
        issuedAt: ts,
        expiresAt: `${schedule.date} 23:59`,
      };

      const newBooking: TestBooking = {
        id: bookingId,
        scheduleId: schedule.id,
        centerId: schedule.centerId,
        assessmentId: schedule.assessmentId,
        candidateId: payload.candidateId,
        candidateName: payload.candidateName,
        candidatePhone: payload.candidatePhone,
        candidateEmail: payload.candidateEmail,
        date: schedule.date,
        timeSlot: `${schedule.startTime}–${schedule.endTime}`,
        status: 'pending',
        qrTokenId,
        createdAt: ts,
        updatedAt: ts,
        notes: payload.notes,
        history: [{status: 'pending', at: ts, actor: payload.candidateName, note: 'Booking created via Job Seeker app.'}],
      };

      setBookingQrTokens((prev) => [newToken, ...prev]);
      setTestBookings((prev) => [newBooking, ...prev]);
      setTestSchedules((prev) =>
        prev.map((s) => {
          if (s.id !== schedule.id) return s;
          const nextBooked = s.bookedCount + 1;
          return {
            ...s,
            bookedCount: nextBooked,
            status: nextBooked >= s.capacity ? 'full' : s.status,
          };
        }),
      );
      pushSkillAudit({
        actor: payload.candidateName,
        role: 'seeker',
        action: 'Created test booking',
        entityType: 'booking',
        entityId: bookingId,
        details: `Scheduled ${schedule.date} ${schedule.startTime}–${schedule.endTime}`,
      });

      return {
        ok: true,
        message: `Booking ${bookingId} created! Present your QR pass at the test center.`,
        booking: newBooking,
      };
    },
    [testSchedules, testBookings, bookingQrTokens.length, pushSkillAudit],
  );

  const handleUpdateBookingStatus = useCallback(
    (bookingId: string, status: BookingStatus, note?: string) => {
      const target = testBookings.find((b) => b.id === bookingId);
      if (!target) return;
      const ts = nowTimestamp();
      const actor = portalRole === 'admin' ? 'Sokunthea Meas' : target.candidateName;

      setTestBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                status,
                updatedAt: ts,
                history: [...b.history, {status, at: ts, actor, note}],
              }
            : b,
        ),
      );

      // Revoke QR token and free schedule capacity when cancelling an active booking
      if (status === 'cancelled' && target.status !== 'cancelled' && target.status !== 'completed') {
        setBookingQrTokens((prev) =>
          prev.map((tok) => (tok.id === target.qrTokenId ? {...tok, revokedAt: ts} : tok)),
        );
        setTestSchedules((prev) =>
          prev.map((s) => {
            if (s.id !== target.scheduleId) return s;
            const nextBooked = Math.max(0, s.bookedCount - 1);
            return {
              ...s,
              bookedCount: nextBooked,
              status: s.status === 'full' && nextBooked < s.capacity ? 'open' : s.status,
            };
          }),
        );
      }

      pushSkillAudit({
        actor,
        role: portalRole === 'admin' ? 'admin' : 'seeker',
        action: `Updated booking status to ${status}`,
        entityType: 'booking',
        entityId: bookingId,
        details: note ?? `Status changed ${target.status} -> ${status}`,
      });
    },
    [testBookings, portalRole, pushSkillAudit],
  );

  const handleRescheduleBooking = useCallback(
    (bookingId: string, newScheduleId: string) => {
      const target = testBookings.find((b) => b.id === bookingId);
      const nextSched = testSchedules.find((s) => s.id === newScheduleId);
      if (!target || !nextSched) {
        return {ok: false, message: 'Booking or target schedule not found.'};
      }
      if (target.scheduleId === newScheduleId) {
        return {ok: false, message: 'Booking is already assigned to that slot.'};
      }
      if (nextSched.status === 'closed' || nextSched.bookedCount >= nextSched.capacity) {
        return {ok: false, message: 'Target slot is already full or closed.'};
      }
      const duplicate = testBookings.some(
        (b) =>
          b.id !== bookingId &&
          b.candidateId === target.candidateId &&
          b.scheduleId === newScheduleId &&
          b.status !== 'cancelled',
      );
      if (duplicate) {
        return {ok: false, message: 'Candidate already has an active booking in the target slot.'};
      }

      const ts = nowTimestamp();
      setTestSchedules((prev) =>
        prev.map((s) => {
          if (s.id === target.scheduleId) {
            const nextBooked = Math.max(0, s.bookedCount - 1);
            return {
              ...s,
              bookedCount: nextBooked,
              status: s.status === 'full' && nextBooked < s.capacity ? 'open' : s.status,
            };
          }
          if (s.id === newScheduleId) {
            const nextBooked = s.bookedCount + 1;
            return {
              ...s,
              bookedCount: nextBooked,
              status: nextBooked >= s.capacity ? 'full' : s.status,
            };
          }
          return s;
        }),
      );
      setTestBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                scheduleId: nextSched.id,
                centerId: nextSched.centerId,
                assessmentId: nextSched.assessmentId,
                date: nextSched.date,
                timeSlot: `${nextSched.startTime}–${nextSched.endTime}`,
                status: 'confirmed',
                rescheduleRequest: undefined,
                updatedAt: ts,
                history: [
                  ...b.history,
                  {
                    status: 'confirmed',
                    at: ts,
                    actor: 'Sokunthea Meas',
                    note: `Rescheduled to ${nextSched.date} ${nextSched.startTime}–${nextSched.endTime}`,
                  },
                ],
              }
            : b,
        ),
      );
      setBookingQrTokens((prev) =>
        prev.map((tok) =>
          tok.id === target.qrTokenId ? {...tok, expiresAt: `${nextSched.date} 23:59`} : tok,
        ),
      );
      pushSkillAudit({
        actor: 'Sokunthea Meas',
        role: 'admin',
        action: 'Rescheduled booking',
        entityType: 'booking',
        entityId: bookingId,
        details: `Moved to ${nextSched.date} ${nextSched.startTime}–${nextSched.endTime}`,
      });
      return {ok: true, message: `Rescheduled ${bookingId} to ${nextSched.date} ${nextSched.startTime}–${nextSched.endTime}.`};
    },
    [testBookings, testSchedules, pushSkillAudit],
  );

  const handleRequestReschedule = useCallback(
    (bookingId: string, requestedDate: string, requestedTimeSlot: string, reason: string) => {
      const ts = nowTimestamp();
      setTestBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                updatedAt: ts,
                rescheduleRequest: {
                  requestedDate,
                  requestedTimeSlot,
                  reason,
                  requestedAt: ts,
                },
              }
            : b,
        ),
      );
      pushSkillAudit({
        actor: currentSeekerProfile.fullNameEn,
        role: 'seeker',
        action: 'Requested booking reschedule',
        entityType: 'booking',
        entityId: bookingId,
        details: `Requested ${requestedDate} ${requestedTimeSlot}: ${reason}`,
      });
    },
    [currentSeekerProfile.fullNameEn, pushSkillAudit],
  );

  const handleAttemptCheckin = useCallback(
    (tokenValue: string, centerId: string, staffId: string) => {
      const clean = tokenValue.trim();
      const staffMember = testCenterStaff.find((s) => s.id === staffId);
      const staffName = staffMember?.name ?? 'Check-in Officer';
      const ts = nowTimestamp();

      const logAttempt = (
        bookingId: string,
        qrTokenId: string,
        result: 'accepted' | 'rejected',
        reason?: string,
      ) => {
        const entry: CandidateCheckin = {
          id: `CHK-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          bookingId,
          qrTokenId,
          tokenScanned: clean,
          centerId,
          staffId,
          staffName,
          checkedInAt: ts,
          method: 'qr_scan',
          result,
          reason,
        };
        setCandidateCheckins((prev) => [entry, ...prev]);
        pushSkillAudit({
          actor: staffName,
          role: 'staff',
          action: result === 'accepted' ? 'QR check-in accepted' : 'QR check-in rejected',
          entityType: 'checkin',
          entityId: bookingId || 'INVALID',
          details: reason ?? `Token ${clean} accepted at ${centerId}`,
        });
      };

      const token = bookingQrTokens.find((tok) => tok.token === clean);
      if (!token) {
        logAttempt('', '', 'rejected', 'Invalid QR token — not found in system.');
        return {ok: false, message: 'Invalid QR token — no matching booking found.'};
      }
      const booking = testBookings.find((b) => b.id === token.bookingId);
      if (!booking) {
        logAttempt(token.bookingId, token.id, 'rejected', 'Booking record missing.');
        return {ok: false, message: 'Booking record not found for this token.'};
      }
      if (token.revokedAt || booking.status === 'cancelled') {
        logAttempt(booking.id, token.id, 'rejected', 'Booking cancelled / QR token revoked.');
        return {ok: false, message: `Rejected: booking ${booking.id} is cancelled or token was revoked.`};
      }
      if (booking.status === 'completed' || booking.status === 'no_show') {
        logAttempt(booking.id, token.id, 'rejected', `Booking already ${booking.status}.`);
        return {ok: false, message: `Rejected: booking ${booking.id} is already ${booking.status}.`};
      }
      if (token.usedAt || booking.status === 'checked_in' || booking.status === 'in_progress') {
        logAttempt(booking.id, token.id, 'rejected', 'Duplicate scan — candidate already checked in.');
        return {ok: false, message: `Duplicate scan rejected: ${booking.candidateName} already checked in.`};
      }
      if (booking.centerId !== centerId) {
        logAttempt(booking.id, token.id, 'rejected', `Wrong test center (expected ${booking.centerId}).`);
        return {ok: false, message: `Wrong center: booking ${booking.id} is scheduled at ${booking.centerId}.`};
      }
      const expiresDate = token.expiresAt.slice(0, 10);
      if (expiresDate < TODAY_ISO) {
        logAttempt(booking.id, token.id, 'rejected', `Expired QR pass (expired ${expiresDate}).`);
        return {ok: false, message: `Expired QR pass: expired on ${expiresDate}.`};
      }

      // Accept check-in
      setBookingQrTokens((prev) =>
        prev.map((tok) => (tok.id === token.id ? {...tok, usedAt: ts} : tok)),
      );
      setTestBookings((prev) =>
        prev.map((b) =>
          b.id === booking.id
            ? {
                ...b,
                status: 'checked_in',
                updatedAt: ts,
                history: [...b.history, {status: 'checked_in', at: ts, actor: staffName, note: `QR checked in at ${centerId}`}],
              }
            : b,
        ),
      );
      logAttempt(booking.id, token.id, 'accepted');
      return {
        ok: true,
        message: `Checked in ${booking.candidateName} (${booking.id}).`,
        booking: {...booking, status: 'checked_in' as BookingStatus},
      };
    },
    [bookingQrTokens, testBookings, testCenterStaff, pushSkillAudit],
  );

  const handleStartSession = useCallback(
    (bookingId: string, assessorId: string) => {
      const booking = testBookings.find((b) => b.id === bookingId);
      const assessor = testCenterStaff.find((s) => s.id === assessorId);
      if (!booking || !assessor) return;
      if (
        !assessor.active ||
        (assessor.role !== 'manager' && !assessor.authorizedAssessmentIds.includes(booking.assessmentId))
      ) {
        return;
      }
      const ts = nowTimestamp();
      const sessionId = `SES-${Date.now()}`;
      setAssessmentSessions((prev) => [
        {
          id: sessionId,
          bookingId: booking.id,
          assessmentId: booking.assessmentId,
          centerId: booking.centerId,
          assessorId: assessor.id,
          assessorName: assessor.name,
          startedAt: ts,
          status: 'in_progress',
        },
        ...prev,
      ]);
      setTestBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                status: 'in_progress',
                updatedAt: ts,
                history: [...b.history, {status: 'in_progress', at: ts, actor: assessor.name, note: 'Assessment session started.'}],
              }
            : b,
        ),
      );
      pushSkillAudit({
        actor: assessor.name,
        role: 'assessor',
        action: 'Started assessment session',
        entityType: 'booking',
        entityId: bookingId,
        details: `Session ${sessionId} started`,
      });
    },
    [testBookings, testCenterStaff, pushSkillAudit],
  );

  const handleSubmitResult = useCallback(
    (
      bookingId: string,
      assessorId: string,
      criteriaScores: Record<string, number>,
      outcome: AssessmentOutcome,
      notes: string,
      evidenceFileName?: string,
    ) => {
      const booking = testBookings.find((b) => b.id === bookingId);
      const assessment = booking
        ? skillAssessments.find((a) => a.id === booking.assessmentId)
        : undefined;
      const assessor = testCenterStaff.find((s) => s.id === assessorId);
      if (!booking || !assessment || !assessor) return;

      const relevantCriteria = assessmentCriteria.filter((c) => c.assessmentId === assessment.id);
      const maxTotal = relevantCriteria.reduce((s, c) => s + c.maxPoints, 0);
      const scoredTotal = relevantCriteria.reduce((s, c) => s + (criteriaScores[c.id] ?? 0), 0);
      const totalScore = maxTotal > 0 ? Math.round((scoredTotal / maxTotal) * 100) : 0;

      const ts = nowTimestamp();
      const existingSession = assessmentSessions.find((s) => s.bookingId === bookingId);
      const sessionId = existingSession?.id ?? `SES-${Date.now()}`;
      const resultId = `RES-${String(assessmentResults.length + 1).padStart(4, '0')}`;

      if (existingSession) {
        setAssessmentSessions((prev) =>
          prev.map((s) =>
            s.id === existingSession.id
              ? {...s, status: 'submitted', completedAt: ts, evidenceNotes: notes, evidenceFileName}
              : s,
          ),
        );
      } else {
        setAssessmentSessions((prev) => [
          {
            id: sessionId,
            bookingId,
            assessmentId: assessment.id,
            centerId: booking.centerId,
            assessorId: assessor.id,
            assessorName: assessor.name,
            startedAt: ts,
            completedAt: ts,
            status: 'submitted',
            evidenceNotes: notes,
            evidenceFileName,
          },
          ...prev,
        ]);
      }

      const newResult: AssessmentResult = {
        id: resultId,
        sessionId,
        bookingId,
        candidateId: booking.candidateId,
        assessmentId: assessment.id,
        centerId: booking.centerId,
        assessorId: assessor.id,
        assessorName: assessor.name,
        criteriaScores,
        totalScore,
        passingScore: assessment.passingScore,
        outcome,
        approvalStatus: 'pending_approval',
        evaluatorNotes: notes,
        evidenceFileName,
        submittedAt: ts,
      };
      setAssessmentResults((prev) => [newResult, ...prev]);
      setTestBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                status: 'completed',
                updatedAt: ts,
                history: [...b.history, {status: 'completed', at: ts, actor: assessor.name, note: `Submitted score ${totalScore}/100 (${outcome}). Pending Admin approval.`}],
              }
            : b,
        ),
      );
      pushSkillAudit({
        actor: assessor.name,
        role: 'assessor',
        action: 'Submitted assessment result',
        entityType: 'result',
        entityId: resultId,
        details: `${booking.candidateName}: ${totalScore}/100 (${outcome}) — pending Admin approval`,
      });
    },
    [
      testBookings,
      skillAssessments,
      testCenterStaff,
      assessmentCriteria,
      assessmentSessions,
      assessmentResults.length,
      pushSkillAudit,
    ],
  );

  const handleApproveResult = useCallback(
    (resultId: string, approve: boolean, reason?: string) => {
      const target = assessmentResults.find((r) => r.id === resultId);
      if (!target) return;
      const ts = nowTimestamp();

      setAssessmentResults((prev) =>
        prev.map((r) =>
          r.id === resultId
            ? {
                ...r,
                approvalStatus: approve ? 'approved' : 'rejected',
                approvedBy: 'Sokunthea Meas',
                approvedAt: ts,
                rejectionReason: approve ? undefined : reason,
              }
            : r,
        ),
      );
      setAssessmentSessions((prev) =>
        prev.map((s) =>
          s.id === target.sessionId ? {...s, status: approve ? 'approved' : 'rejected'} : s,
        ),
      );

      // Strictly enforce: ONLY approved passing results generate an Active Certificate
      if (approve && target.outcome === 'passed') {
        const alreadyIssued = certificates.some((c) => c.resultId === resultId);
        if (!alreadyIssued) {
          const booking = testBookings.find((b) => b.id === target.bookingId);
          const assessment = skillAssessments.find((a) => a.id === target.assessmentId);
          const center = testCenters.find((c) => c.id === target.centerId);
          if (booking && assessment && center) {
            const issueDate = ts.slice(0, 10);
            let expiryDate: string | null = null;
            if (assessment.validityMonths) {
              const d = new Date(`${issueDate}T00:00:00Z`);
              d.setUTCMonth(d.getUTCMonth() + assessment.validityMonths);
              expiryDate = d.toISOString().slice(0, 10);
            }
            const certId = `CERT-PP-2026-${String(certificates.length + 1).padStart(4, '0')}`;
            const codePrefix = assessment.code.slice(0, 3).toUpperCase();
            const verificationCode = `APMP-${codePrefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
            const newCert: Certificate = {
              id: certId,
              verificationCode,
              resultId: target.id,
              bookingId: booking.id,
              candidateId: target.candidateId,
              candidateName: booking.candidateName,
              assessmentId: assessment.id,
              skillCategory: assessment.categoryKey,
              skillNameEn: assessment.nameEn,
              skillNameKm: assessment.nameKm,
              skillNameZh: assessment.nameZh,
              titleEn: assessment.certificateTitleEn,
              titleKm: assessment.certificateTitleKm,
              titleZh: assessment.certificateTitleZh,
              score: target.totalScore,
              assessmentDate: booking.date,
              centerId: center.id,
              centerName: center.nameEn,
              assessorName: target.assessorName,
              issueDate,
              expiryDate,
              status: 'active',
              statusHistory: [
                {status: 'active', at: ts, actor: 'Sokunthea Meas', reason: 'Issued after Admin approval of passing result.'},
              ],
            };
            setCertificates((prev) => [newCert, ...prev]);
            pushSkillAudit({
              actor: 'Sokunthea Meas',
              role: 'admin',
              action: 'Issued Active Certificate',
              entityType: 'certificate',
              entityId: certId,
              details: `Issued ${verificationCode} to ${booking.candidateName} (${assessment.nameEn})`,
            });
          }
        }
      } else {
        pushSkillAudit({
          actor: 'Sokunthea Meas',
          role: 'admin',
          action: approve ? 'Approved non-passing result' : 'Rejected assessment result',
          entityType: 'result',
          entityId: resultId,
          details: reason ?? `Result ${resultId} ${approve ? 'approved (no certificate issued)' : 'rejected'}`,
        });
      }
    },
    [assessmentResults, certificates, testBookings, skillAssessments, testCenters, pushSkillAudit],
  );

  const handleUpdateCertificateStatus = useCallback(
    (certId: string, status: CertificateStatus, reason: string) => {
      const ts = nowTimestamp();
      setCertificates((prev) =>
        prev.map((c) =>
          c.id === certId
            ? {
                ...c,
                status,
                statusHistory: [...c.statusHistory, {status, at: ts, actor: 'Sokunthea Meas', reason}],
              }
            : c,
        ),
      );
      pushSkillAudit({
        actor: 'Sokunthea Meas',
        role: 'admin',
        action: `Changed certificate status to ${status}`,
        entityType: 'certificate',
        entityId: certId,
        details: reason,
      });
    },
    [pushSkillAudit],
  );

  const handleVerifyCertificate = useCallback(
    (code: string, role: 'admin' | 'partner' | 'public', name: string): Certificate | null => {
      const clean = code.trim().toUpperCase();
      const found =
        certificates.find(
          (c) =>
            c.verificationCode.toUpperCase() === clean ||
            c.id.toUpperCase() === clean,
        ) ?? null;

      let outcome: CertificateVerification['outcome'] = 'invalid';
      if (found) {
        if (found.status === 'active') {
          outcome = found.expiryDate && found.expiryDate < TODAY_ISO ? 'expired' : 'valid';
        } else {
          outcome = found.status;
        }
      }

      const log: CertificateVerification = {
        id: `VER-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        certificateId: found?.id ?? null,
        verificationCode: clean,
        verifiedByRole: role,
        verifiedByName: name,
        verifiedAt: nowTimestamp(),
        outcome,
      };
      setCertificateVerifications((prev) => [log, ...prev]);
      return found;
    },
    [certificates],
  );

  const handleSaveStaffMember = useCallback(
    (data: Omit<TestCenterStaff, 'id'>, existingId?: string) => {
      if (existingId) {
        setTestCenterStaff((prev) =>
          prev.map((s) => (s.id === existingId ? {...data, id: existingId} : s)),
        );
        pushSkillAudit({
          actor: 'Sokunthea Meas',
          role: 'admin',
          action: 'Updated test center staff & permissions',
          entityType: 'test_center',
          entityId: data.centerId,
          details: `Updated ${data.name} (${data.role}) — ${data.authorizedAssessmentIds.length} authorized skills`,
        });
      } else {
        const nextId = `TCS-${String(testCenterStaff.length + 1).padStart(2, '0')}`;
        setTestCenterStaff((prev) => [...prev, {...data, id: nextId}]);
        pushSkillAudit({
          actor: 'Sokunthea Meas',
          role: 'admin',
          action: 'Added test center staff member',
          entityType: 'test_center',
          entityId: data.centerId,
          details: `Assigned ${data.name} (${data.role}) to ${data.centerId}`,
        });
      }
    },
    [testCenterStaff.length, pushSkillAudit],
  );

  const handleToggleStaffActive = useCallback(
    (staffId: string) => {
      const target = testCenterStaff.find((s) => s.id === staffId);
      setTestCenterStaff((prev) =>
        prev.map((s) => (s.id === staffId ? {...s, active: !s.active} : s)),
      );
      if (target) {
        pushSkillAudit({
          actor: 'Sokunthea Meas',
          role: 'admin',
          action: target.active ? 'Deactivated staff member' : 'Activated staff member',
          entityType: 'test_center',
          entityId: target.centerId,
          details: `${target.name} (${target.role}) toggled active state`,
        });
      }
    },
    [testCenterStaff, pushSkillAudit],
  );

  const handleSaveScheduleSlot = useCallback(
    (data: Omit<TestSchedule, 'id' | 'bookedCount'>, existingId?: string) => {
      if (existingId) {
        setTestSchedules((prev) =>
          prev.map((s) => {
            if (s.id !== existingId) return s;
            const nextStatus: TestSchedule['status'] =
              data.status === 'closed'
                ? 'closed'
                : s.bookedCount >= data.capacity
                  ? 'full'
                  : 'open';
            return {...s, ...data, status: nextStatus};
          }),
        );
        pushSkillAudit({
          actor: 'Sokunthea Meas',
          role: 'admin',
          action: 'Updated test schedule slot',
          entityType: 'booking',
          entityId: existingId,
          details: `${data.date} ${data.startTime}–${data.endTime} (cap ${data.capacity})`,
        });
      } else {
        const nextId = `SCH-${String(testSchedules.length + 1).padStart(3, '0')}`;
        const created: TestSchedule = {...data, id: nextId, bookedCount: 0};
        setTestSchedules((prev) => [created, ...prev]);
        pushSkillAudit({
          actor: 'Sokunthea Meas',
          role: 'admin',
          action: 'Created test schedule slot',
          entityType: 'booking',
          entityId: nextId,
          details: `${data.centerId} · ${data.date} ${data.startTime}–${data.endTime} (cap ${data.capacity})`,
        });
      }
    },
    [testSchedules.length, pushSkillAudit],
  );

  const handleToggleScheduleStatus = useCallback(
    (scheduleId: string) => {
      const target = testSchedules.find((s) => s.id === scheduleId);
      setTestSchedules((prev) =>
        prev.map((s) => {
          if (s.id !== scheduleId) return s;
          if (s.status === 'closed') {
            return {...s, status: s.bookedCount >= s.capacity ? 'full' : 'open'};
          }
          return {...s, status: 'closed'};
        }),
      );
      if (target) {
        pushSkillAudit({
          actor: 'Sokunthea Meas',
          role: 'admin',
          action: target.status === 'closed' ? 'Reopened schedule slot' : 'Disabled schedule slot',
          entityType: 'booking',
          entityId: scheduleId,
          details: `${target.date} ${target.startTime}–${target.endTime}`,
        });
      }
    },
    [testSchedules, pushSkillAudit],
  );

  const appendActivity = useCallback((entry: Omit<ActivityEntry, 'id' | 'timestamp'>) => {
    setActivities((prev) => [
      {
        ...entry,
        id: `ACT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        timestamp: nowTimestamp(),
      },
      ...prev,
    ]);
  }, []);

  const handleNavigate = useCallback((page: NavPageId) => {
    setActivePage(page);
    setMobileMenuOpen(false);
  }, []);

  const handleGlobalSearchSubmit = useCallback(() => {
    const q = globalSearch.trim().toUpperCase();
    setPortalRole('admin');
    if (q.startsWith('APMP-') || q.startsWith('CERT-')) {
      setActivePage('certificates');
      return;
    }
    if (q.startsWith('JOB-')) {
      setActivePage('job-posts');
      return;
    }
    setMembersSearchSeed(globalSearch);
    setActivePage('members');
  }, [globalSearch]);

  const handleCreateMember = useCallback(
    (data: Omit<PartnerMember, 'id'>) => {
      setMembers((prev) => {
        const nextNum = prev.length + 1;
        const newId = `PP-${String(nextNum).padStart(5, '0')}`;
        const created: PartnerMember = {...data, id: newId};
        appendActivity({
          actor: 'Sokunthea Meas',
          actionEn: 'Registered new business member',
          actionKm: 'បានចុះឈ្មោះសមាជិកអាជីវកម្មថ្មី',
          targetName: created.businessNameEn,
          memberId: created.id,
          type: 'registration',
        });
        return [created, ...prev];
      });
    },
    [appendActivity],
  );

  const handleUpdateMember = useCallback(
    (updated: PartnerMember) => {
      setMembers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
      setProfileMember((prev) => (prev?.id === updated.id ? updated : prev));
      appendActivity({
        actor: 'Sokunthea Meas',
        actionEn: 'Updated member profile record',
        actionKm: 'បានធ្វើបច្ចុប្បន្នភាពព័ត៌មានសមាជិក',
        targetName: updated.businessNameEn,
        memberId: updated.id,
        type: 'edit',
      });
    },
    [appendActivity],
  );

  const handleSaveFromModal = useCallback(
    (data: Omit<PartnerMember, 'id'>, existingId?: string) => {
      if (existingId) {
        handleUpdateMember({...data, id: existingId});
      } else {
        handleCreateMember(data);
      }
      setEditingMember(null);
    },
    [handleCreateMember, handleUpdateMember],
  );

  const handleBulkUpdateStatus = useCallback(
    (ids: string[], status: MembershipStatus) => {
      const idSet = new Set(ids);
      setMembers((prev) =>
        prev.map((m) => (idSet.has(m.id) ? {...m, status} : m)),
      );
      setProfileMember((prev) =>
        prev && idSet.has(prev.id) ? {...prev, status} : prev,
      );
      appendActivity({
        actor: 'Sokunthea Meas',
        actionEn: `Bulk updated ${ids.length} members to ${status}`,
        actionKm: `បានធ្វើបច្ចុប្បន្នភាពស្ថានភាព ${ids.length} សមាជិក`,
        targetName: `${ids.length} records`,
        type: 'status',
      });
    },
    [appendActivity],
  );

  const handleVerifyLocation = useCallback(
    (payload: LocationUpdatePayload) => {
      const ts = nowTimestamp();
      const target = members.find((m) => m.id === payload.memberId);
      if (!target) return;

      const updated: PartnerMember = {
        ...target,
        districtId: payload.districtId,
        communeId: payload.communeId,
        street: payload.street,
        houseNo: payload.houseNo,
        lat: payload.lat,
        lng: payload.lng,
        addressEn: payload.addressEn,
        addressKm: payload.addressKm,
        gpsStatus: payload.gpsStatus,
        verifiedBy: payload.gpsStatus === 'verified' ? 'Sokunthea Meas' : target.verifiedBy,
        verifiedAt: payload.gpsStatus === 'verified' ? ts.slice(0, 10) : target.verifiedAt,
      };

      setMembers((prev) => prev.map((m) => (m.id === payload.memberId ? updated : m)));
      setProfileMember((prev) => (prev?.id === payload.memberId ? updated : prev));
      setVerificationHistory((prev) => [
        {
          id: `VH-${Date.now()}`,
          memberId: payload.memberId,
          businessName: target.businessNameEn,
          previousStatus: target.gpsStatus,
          newStatus: payload.gpsStatus,
          lat: payload.lat,
          lng: payload.lng,
          officer: 'Sokunthea Meas',
          timestamp: ts,
          note: `Updated Phnom Penh location (${payload.houseNo ? `No. ${payload.houseNo}, ` : ''}${payload.street}).`,
        },
        ...prev,
      ]);
      appendActivity({
        actor: 'Sokunthea Meas',
        actionEn: 'Updated & verified Phnom Penh location',
        actionKm: 'បានកែប្រែ និងផ្ទៀងផ្ទាត់ទីតាំងនៅភ្នំពេញ',
        targetName: target.businessNameEn,
        memberId: target.id,
        type: 'verification',
      });
    },
    [members, appendActivity],
  );

  const handleUpdateCategory = useCallback(
    (updated: BusinessCategoryMeta) => {
      setCategories((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      appendActivity({
        actor: 'Sokunthea Meas',
        actionEn: 'Updated business category classification',
        actionKm: 'បានកែប្រែប្រភេទអាជីវកម្ម',
        targetName: updated.nameEn,
        type: 'system',
      });
    },
    [appendActivity],
  );

  const handleFilterMapByCategory = useCallback((catId: BusinessCategoryId) => {
    setMapCategoryFilter(catId);
    setActivePage('map');
  }, []);

  const handleOpenMemberInMap = useCallback((member: PartnerMember) => {
    setProfileMember(null);
    setFocusMapMember(member);
    setActivePage('map');
  }, []);

  const handleAddUser = useCallback(
    (user: Omit<AdminUser, 'id' | 'lastLogin'>) => {
      const created: AdminUser = {
        ...user,
        id: `USR-${String(adminUsers.length + 1).padStart(3, '0')}`,
        lastLogin: 'Never',
      };
      setAdminUsers((prev) => [created, ...prev]);
      appendActivity({
        actor: 'Sokunthea Meas',
        actionEn: 'Added administrator account',
        actionKm: 'បានបន្ថែមគណនីអ្នកគ្រប់គ្រង',
        targetName: created.nameEn,
        type: 'system',
      });
    },
    [adminUsers.length, appendActivity],
  );

  const handleToggleUserStatus = useCallback(
    (id: string) => {
      setAdminUsers((prev) =>
        prev.map((u) =>
          u.id === id
            ? {...u, status: u.status === 'active' ? 'suspended' : 'active'}
            : u,
        ),
      );
      appendActivity({
        actor: 'Sokunthea Meas',
        actionEn: 'Changed administrator account status',
        actionKm: 'បានផ្លាស់ប្តូរស្ថានភាពគណនីអ្នកគ្រប់គ្រង',
        targetName: id,
        type: 'system',
      });
    },
    [appendActivity],
  );

  const handleMarkAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({...n, read: true})));
  }, []);

  const handleRefreshMockData = useCallback(() => {
    setMembers(generateMockMembers(Date.now() & 0xfffffff));
    setProfileMember(null);
    setFocusMapMember(null);
  }, []);

  const handleResetDemoData = useCallback(() => {
    clearPersistedPlatformState();
    const freshMembers = generateMockMembers();
    const freshRecruitment = buildInitialRecruitmentData(freshMembers);
    const freshSkills = buildInitialSkillTestData(freshRecruitment.seekers);
    setMembers(freshMembers);
    setCategories(BUSINESS_CATEGORIES.map((c) => ({...c})));
    setActivities(INITIAL_ACTIVITY_LOG);
    setVerificationHistory(INITIAL_VERIFICATION_HISTORY);
    setAdminUsers(INITIAL_ADMIN_USERS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setJobs(freshRecruitment.jobs);
    setStaffRequests(freshRecruitment.staffRequests);
    setApplications(freshRecruitment.applications);
    setSeekers(freshRecruitment.seekers);
    setRecruitmentActivities(freshRecruitment.activities);
    setActivePartnerId(freshRecruitment.defaultPartnerId);
    setSavedJobIds([]);
    setTestCenters(freshSkills.centers);
    setTestCenterStaff(freshSkills.staff);
    setSkillAssessments(freshSkills.assessments);
    setAssessmentCriteria(freshSkills.criteria);
    setTestSchedules(freshSkills.schedules);
    setTestBookings(freshSkills.bookings);
    setBookingQrTokens(freshSkills.qrTokens);
    setCandidateCheckins(freshSkills.checkins);
    setAssessmentSessions(freshSkills.sessions);
    setAssessmentResults(freshSkills.results);
    setCertificates(freshSkills.certificates);
    setCertificateVerifications(freshSkills.verifications);
    setSkillTestAuditLogs(freshSkills.auditLogs);
    setProfileMember(null);
    setEditingMember(null);
    setFocusMapMember(null);
  }, []);

  const clearFocusMember = useCallback(() => setFocusMapMember(null), []);
  const clearMapCategoryFilter = useCallback(() => setMapCategoryFilter(null), []);

  const isMapPage = activePage === 'map';

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-[#F8FAFB] text-[#0F172A]">
      {portalRole === 'admin' && (
        <Sidebar
          activePage={activePage}
          onNavigate={handleNavigate}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          t={t}
          missingGpsCount={missingGpsCount}
          pendingCount={pendingCount}
          pendingJobsCount={pendingJobsCount}
          openStaffRequestsCount={openStaffRequestsCount}
          pendingTestBookingsCount={pendingTestBookingsCount}
          pendingResultsCount={pendingResultsCount}
        />
      )}

      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <TopBar
          activePage={activePage}
          portalRole={portalRole}
          onChangePortalRole={(role) => {
            setPortalRole(role);
            setMobileMenuOpen(false);
          }}
          lang={lang}
          onChangeLang={setLang}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={(page) => {
            setPortalRole('admin');
            handleNavigate(page);
          }}
          globalSearch={globalSearch}
          onGlobalSearchChange={setGlobalSearch}
          onGlobalSearchSubmit={handleGlobalSearchSubmit}
          notifications={notifications}
          onMarkAllRead={handleMarkAllRead}
          t={t}
        />

        <main
          className={`flex-1 min-h-0 ${
            portalRole === 'admin' && isMapPage
              ? 'overflow-hidden flex flex-col'
              : 'overflow-y-auto'
          }`}
        >
          {portalRole === 'partner' && (
            <ShopPartnerPortal
              members={members}
              activePartnerId={activePartnerId}
              onChangePartnerId={setActivePartnerId}
              jobs={jobs}
              staffRequests={staffRequests}
              applications={applications}
              certificates={certificates}
              skillAssessments={skillAssessments}
              lang={lang}
              t={t}
              onCreateJob={handleCreateJob}
              onEditJob={handleEditJob}
              onDuplicateJob={handleDuplicateJob}
              onUpdateJobStatus={handleUpdateJobStatus}
              onToggleArchiveJob={handleToggleArchiveJob}
              onCreateStaffRequest={handleCreateStaffRequest}
              onVerifyCertificate={handleVerifyCertificate}
              onUpdateApplication={handleUpdateApplication}
            />
          )}

          {portalRole === 'seeker' && currentSeekerProfile && (
            <JobSeekerPortal
              members={members}
              jobs={jobs}
              applications={applications}
              profile={currentSeekerProfile}
              lang={lang}
              t={t}
              savedJobIds={savedJobIds}
              onToggleSaveJob={handleToggleSaveJob}
              testCenters={testCenters}
              skillAssessments={skillAssessments}
              testSchedules={testSchedules}
              testBookings={testBookings}
              bookingQrTokens={bookingQrTokens}
              assessmentResults={assessmentResults}
              certificates={certificates}
              onBookTest={handleBookTest}
              onCancelTestBooking={(bookingId) =>
                handleUpdateBookingStatus(bookingId, 'cancelled', 'Cancelled by candidate.')
              }
              onRequestReschedule={handleRequestReschedule}
              onApplyJob={handleApplyJob}
              onWithdrawApplication={(appId) =>
                handleUpdateApplication(appId, {status: 'withdrawn'})
              }
              onUpdateProfile={handleUpdateSeekerProfile}
            />
          )}

          {portalRole === 'admin' && activePage === 'dashboard' && (
            <DashboardView
              members={members}
              activities={activities}
              lang={lang}
              t={t}
              selectedDistrictId={selectedDistrictId}
              onSelectDistrictId={setSelectedDistrictId}
              onNavigate={handleNavigate}
              onSelectMemberProfile={setProfileMember}
              pendingJobsCount={pendingJobsCount}
              pendingResultsCount={pendingResultsCount}
              pendingTestBookingsCount={pendingTestBookingsCount}
            />
          )}

          {portalRole === 'admin' && activePage === 'job-overview' && (
            <JobOverviewView
              members={members}
              jobs={jobs}
              staffRequests={staffRequests}
              applications={applications}
              activities={recruitmentActivities}
              lang={lang}
              onNavigate={handleNavigate}
            />
          )}

          {portalRole === 'admin' && activePage === 'job-posts' && (
            <JobPostsView
              members={members}
              jobs={jobs}
              applications={applications}
              lang={lang}
              t={t}
              onUpdateJobStatus={handleUpdateJobStatus}
              onToggleArchiveJob={handleToggleArchiveJob}
              onCreateJob={handleCreateJob}
              onEditJob={handleEditJob}
            />
          )}

          {portalRole === 'admin' && activePage === 'staff-requests' && (
            <StaffRequestsView
              members={members}
              staffRequests={staffRequests}
              applications={applications}
              lang={lang}
              onUpdateStaffRequest={handleUpdateStaffRequest}
            />
          )}

          {portalRole === 'admin' && activePage === 'applicants' && (
            <ApplicantsView
              members={members}
              applications={applications}
              lang={lang}
              onUpdateApplicationStatus={(appId, status, note, interviewDate, interviewLocation) =>
                handleUpdateApplication(appId, {
                  status,
                  internalNotes: note,
                  interviewDate,
                  interviewLocation,
                })
              }
            />
          )}

          {portalRole === 'admin' && activePage === 'job-seekers' && (
            <JobSeekerDirectoryView
              seekers={seekers}
              lang={lang}
              isAuthorizedForContacts={false}
            />
          )}

          {portalRole === 'admin' && activePage === 'job-map' && (
            <div className="p-4 sm:p-6">
              <JobLocationMapView
                members={members}
                jobs={jobs.filter((j) => !j.archived)}
                testCenters={testCenters}
                skillAssessments={skillAssessments}
                testSchedules={testSchedules}
                lang={lang}
                t={t}
                selectedDistrictId={selectedDistrictId}
                onSelectDistrictId={setSelectedDistrictId}
              />
            </div>
          )}

          {portalRole === 'admin' && activePage === 'recruitment-reports' && (
            <RecruitmentReportsView
              jobs={jobs}
              staffRequests={staffRequests}
              applications={applications}
              lang={lang}
            />
          )}

          {portalRole === 'admin' && activePage === 'skill-dashboard' && (
            <SkillTestDashboardView
              centers={testCenters}
              assessments={skillAssessments}
              bookings={testBookings}
              results={assessmentResults}
              certificates={certificates}
              lang={lang}
              onNavigate={handleNavigate}
              onOpenApprovalQueue={() => {
                setResultsInitialTab('approval');
                handleNavigate('assessment-results');
              }}
            />
          )}

          {portalRole === 'admin' && activePage === 'test-centers' && (
            <TestCentersAdminView
              centers={testCenters}
              staff={testCenterStaff}
              assessments={skillAssessments}
              schedules={testSchedules}
              bookings={testBookings}
              lang={lang}
              onSaveCenter={handleSaveTestCenter}
              onToggleCenterActive={handleToggleCenterActive}
              onSaveStaffMember={handleSaveStaffMember}
              onToggleStaffActive={handleToggleStaffActive}
              onSaveScheduleSlot={handleSaveScheduleSlot}
              onToggleScheduleStatus={handleToggleScheduleStatus}
              onOpenOnMap={() => handleNavigate('job-map')}
            />
          )}

          {portalRole === 'admin' && activePage === 'skill-assessments' && (
            <SkillAssessmentsAdminView
              assessments={skillAssessments}
              criteria={assessmentCriteria}
              centers={testCenters}
              lang={lang}
              onSaveAssessment={handleSaveAssessment}
            />
          )}

          {portalRole === 'admin' && activePage === 'test-bookings' && (
            <TestBookingsAdminView
              bookings={testBookings}
              qrTokens={bookingQrTokens}
              centers={testCenters}
              assessments={skillAssessments}
              schedules={testSchedules}
              lang={lang}
              onUpdateBookingStatus={handleUpdateBookingStatus}
              onRescheduleBooking={handleRescheduleBooking}
            />
          )}

          {portalRole === 'admin' && activePage === 'qr-checkin' && (
            <QrCheckinAdminView
              centers={testCenters}
              staff={testCenterStaff}
              bookings={testBookings}
              qrTokens={bookingQrTokens}
              checkins={candidateCheckins}
              assessments={skillAssessments}
              lang={lang}
              onAttemptCheckin={handleAttemptCheckin}
              onGoToScoring={() => {
                setResultsInitialTab('sessions');
                handleNavigate('assessment-results');
              }}
            />
          )}

          {portalRole === 'admin' && activePage === 'assessment-results' && (
            <AssessmentResultsAdminView
              bookings={testBookings}
              assessments={skillAssessments}
              criteria={assessmentCriteria}
              centers={testCenters}
              staff={testCenterStaff}
              sessions={assessmentSessions}
              results={assessmentResults}
              lang={lang}
              initialTab={resultsInitialTab}
              onStartSession={handleStartSession}
              onSubmitResult={handleSubmitResult}
              onApproveResult={handleApproveResult}
            />
          )}

          {portalRole === 'admin' && activePage === 'certificates' && (
            <CertificatesAdminView
              certificates={certificates}
              verifications={certificateVerifications}
              auditLogs={skillTestAuditLogs}
              lang={lang}
              onUpdateCertificateStatus={handleUpdateCertificateStatus}
              onVerifyCode={handleVerifyCertificate}
            />
          )}

          {portalRole === 'admin' && activePage === 'map' && (
            <PartnerMapView
              members={members}
              jobs={jobs}
              staffRequests={staffRequests}
              lang={lang}
              t={t}
              selectedDistrictId={selectedDistrictId}
              onSelectDistrictId={setSelectedDistrictId}
              onSelectMemberProfile={setProfileMember}
              focusMember={focusMapMember}
              onClearFocusMember={clearFocusMember}
              initialCategory={mapCategoryFilter}
              onClearInitialCategory={clearMapCategoryFilter}
              onRefreshMockData={handleRefreshMockData}
            />
          )}

          {portalRole === 'admin' && activePage === 'members' && (
            <MembersView
              members={members}
              lang={lang}
              t={t}
              initialSearch={membersSearchSeed}
              onSelectMemberProfile={setProfileMember}
              onCreateMember={handleCreateMember}
              onUpdateMember={handleUpdateMember}
              onBulkUpdateStatus={handleBulkUpdateStatus}
            />
          )}

          {portalRole === 'admin' && activePage === 'directory' && (
            <PartnerDirectoryView
              members={members}
              lang={lang}
              t={t}
              onSelectMemberProfile={setProfileMember}
            />
          )}

          {portalRole === 'admin' && activePage === 'categories' && (
            <CategoriesView
              categories={categories}
              members={members}
              lang={lang}
              t={t}
              onUpdateCategory={handleUpdateCategory}
              onFilterByCategory={handleFilterMapByCategory}
            />
          )}

          {portalRole === 'admin' && activePage === 'locations' && (
            <LocationManagementView
              members={members}
              history={verificationHistory}
              lang={lang}
              t={t}
              onVerifyLocation={handleVerifyLocation}
            />
          )}

          {portalRole === 'admin' && activePage === 'reports' && (
            <ReportsView members={members} lang={lang} t={t} />
          )}

          {portalRole === 'admin' && activePage === 'admin' && (
            <AdminView
              users={adminUsers}
              activities={activities}
              lang={lang}
              t={t}
              onAddUser={handleAddUser}
              onToggleUserStatus={handleToggleUserStatus}
            />
          )}

          {portalRole === 'admin' && activePage === 'settings' && (
            <SettingsView
              lang={lang}
              onChangeLang={setLang}
              t={t}
              onResetDemoData={handleResetDemoData}
            />
          )}
        </main>
      </div>

      <MemberProfileDrawer
        member={profileMember}
        activities={activities}
        lang={lang}
        t={t}
        onClose={() => setProfileMember(null)}
        onEdit={(m) => setEditingMember(m)}
        onOpenInMap={handleOpenMemberInMap}
      />

      {editingMember && (
        <MemberFormModal
          initial={editingMember}
          lang={lang}
          t={t}
          onClose={() => setEditingMember(null)}
          onSave={handleSaveFromModal}
        />
      )}
    </div>
  );
}
