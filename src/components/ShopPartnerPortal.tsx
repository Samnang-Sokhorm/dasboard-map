import React, {useMemo, useState} from 'react';
import {
  Archive,
  ArchiveRestore,
  Award,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Copy,
  Edit3,
  FileText,
  Map as MapIcon,
  MapPin,
  PauseCircle,
  PlayCircle,
  Plus,
  ShieldCheck,
  Store,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  BUSINESS_CATEGORIES,
  DISTRICT_BY_ID,
} from '../data/cambodiaLocations';
import type {Translations} from '../data/i18n';
import type {Language, PartnerMember} from '../types/apmp';
import type {
  ApplicationStatus,
  EmploymentType,
  JobApplication,
  JobCategoryId,
  JobPost,
  JobStatus,
  SalaryType,
  StaffRequest,
  StaffRequestUrgency,
} from '../types/recruitment';
import type {Certificate, SkillAssessment} from '../types/skillTest';
import {CategoryTag} from './CategoryBadge';
import {JobLocationMapView} from './JobLocationMapView';
import {CertificateCardModal, VerifiedSkillBadge} from './SkillTestBadges';
import {
  APPLICATION_STATUS_LABELS,
  ApplicationStatusBadge,
  DemoDataBadge,
  EMPLOYMENT_TYPE_LABELS,
  formatSalaryRange,
  JOB_CATEGORIES,
  JobStatusBadge,
  pickLang,
  StaffRequestStatusBadge,
  URGENCY_LABELS,
  UrgencyBadge,
} from './RecruitmentBadges';

interface ShopPartnerPortalProps {
  members: PartnerMember[];
  activePartnerId: string;
  onChangePartnerId: (id: string) => void;
  jobs: JobPost[];
  staffRequests: StaffRequest[];
  applications: JobApplication[];
  certificates?: Certificate[];
  skillAssessments?: SkillAssessment[];
  lang: Language;
  t?: Translations;
  onCreateJob: (job: Omit<JobPost, 'id' | 'isDemoData'>) => void;
  onEditJob?: (jobId: string, patch: Partial<JobPost>) => void;
  onDuplicateJob?: (job: JobPost) => void;
  onUpdateJobStatus: (jobId: string, status: JobStatus) => void;
  onToggleArchiveJob?: (jobId: string) => void;
  onCreateStaffRequest: (req: Omit<StaffRequest, 'id'>) => void;
  onVerifyCertificate?: (code: string, role: 'admin' | 'partner' | 'public', name: string) => Certificate | null;
  onUpdateApplication: (
    appId: string,
    patch: {
      status?: ApplicationStatus;
      interviewDate?: string;
      interviewLocation?: string;
      internalNotes?: string;
    },
  ) => void;
}

export const ShopPartnerPortal: React.FC<ShopPartnerPortalProps> = ({
  members,
  activePartnerId,
  onChangePartnerId,
  jobs,
  staffRequests,
  applications,
  certificates = [],
  skillAssessments = [],
  lang,
  t,
  onCreateJob,
  onEditJob,
  onDuplicateJob,
  onUpdateJobStatus,
  onToggleArchiveJob,
  onCreateStaffRequest,
  onVerifyCertificate,
  onUpdateApplication,
}) => {
  const [tab, setTab] = useState<'overview' | 'jobs' | 'requests' | 'applicants' | 'map'>('overview');
  const [showCreateJob, setShowCreateJob] = useState(false);
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [showCreateRequest, setShowCreateRequest] = useState(false);
  const [reviewApp, setReviewApp] = useState<JobApplication | null>(null);
  const [interviewDraft, setInterviewDraft] = useState('2026-12-24 10:00');
  const [interviewLocationDraft, setInterviewLocationDraft] = useState('');
  const [noteDraft, setNoteDraft] = useState('');
  const [formError, setFormError] = useState('');
  const [confirmAction, setConfirmAction] = useState<{title: string; desc: string; run: () => void} | null>(null);
  const [certFilterAssessmentId, setCertFilterAssessmentId] = useState<string>('all');
  const [certifiedOnly, setCertifiedOnly] = useState(false);
  const [viewingCert, setViewingCert] = useState<{cert: Certificate; showScore: boolean} | null>(null);
  const [verifyToast, setVerifyToast] = useState<string | null>(null);

  // Selectable partner list scoped to shops that have activity or active registration
  const partnerOptions = useMemo(() => {
    const activeIds = new Set([...jobs.map((j) => j.partnerId), ...staffRequests.map((r) => r.partnerId)]);
    return members.filter((m) => activeIds.has(m.id)).slice(0, 30);
  }, [members, jobs, staffRequests]);

  const partner = useMemo(
    () => members.find((m) => m.id === activePartnerId) ?? partnerOptions[0] ?? members[0],
    [members, activePartnerId, partnerOptions],
  );

  // Strictly isolate records to the logged-in Shop Partner's business ID
  const shopJobs = useMemo(
    () => jobs.filter((j) => j.partnerId === partner?.id),
    [jobs, partner?.id],
  );
  const shopRequests = useMemo(
    () => staffRequests.filter((r) => r.partnerId === partner?.id),
    [staffRequests, partner?.id],
  );
  const shopApps = useMemo(
    () => applications.filter((a) => a.partnerId === partner?.id),
    [applications, partner?.id],
  );

  // Only show ACTIVE certificates explicitly attached or belonging to the candidate
  const getVisibleCertificatesForApp = (app: JobApplication): Certificate[] => {
    if (app.attachedCertificateIds) {
      const idSet = new Set(app.attachedCertificateIds);
      return certificates.filter((c) => c.status === 'active' && idSet.has(c.id));
    }
    return certificates.filter((c) => c.status === 'active' && c.candidateId === app.seekerId);
  };

  const filteredShopApps = useMemo(() => {
    return shopApps.filter((app) => {
      const certs = getVisibleCertificatesForApp(app);
      if (certifiedOnly && certs.length === 0) return false;
      if (certFilterAssessmentId !== 'all' && !certs.some((c) => c.assessmentId === certFilterAssessmentId)) {
        return false;
      }
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shopApps, certifiedOnly, certFilterAssessmentId, certificates]);

  // Create Job Form state (all 17 fields)
  const [jobForm, setJobForm] = useState({
    titleEn: '',
    titleKm: '',
    jobCategory: 'front_of_house' as JobCategoryId,
    descriptionEn: '',
    staffRequired: 2,
    salaryMin: 220,
    salaryMax: 340,
    salaryType: 'monthly' as SalaryType,
    employmentType: 'full_time' as EmploymentType,
    workingHours: '08:00–17:00 (6 days/week)',
    skills: 'Customer Service, POS, Teamwork',
    experienceRequired: '1 year',
    educationRequired: 'High School',
    benefits: 'Meals, Monthly bonus, NSSF',
    expiryDate: '2027-01-31',
    contactPhone: '',
    contactEmail: '',
    addressOverride: '',
    confirmLocation: true,
  });

  // Request Staff Form state (enriched)
  const [reqForm, setReqForm] = useState({
    positionEn: 'Waiter',
    positionKm: 'អ្នករត់តុ',
    staffRequired: 2,
    urgency: 'high' as StaffRequestUrgency,
    requiredSkills: 'Customer Service, POS',
    experiencePreferred: '6+ months',
    salaryMin: 220,
    salaryMax: 320,
    workSchedule: '09:00–18:00 (6 days/week)',
    requestedStartDate: '2027-01-05',
    notes: '',
  });

  if (!partner) return null;

  const district = DISTRICT_BY_ID[partner.districtId];
  const activeOpenings = shopJobs
    .filter((j) => j.status === 'published')
    .reduce((s, j) => s + Math.max(0, j.staffRequired - j.hiredCount), 0);
  const hiredCount = shopApps.filter((a) => a.status === 'accepted').length;
  const interviewCount = shopApps.filter((a) => a.status === 'interview_scheduled').length;

  const submitJobWithStatus = (targetStatus: JobStatus) => {
    if (!jobForm.titleEn.trim()) {
      setFormError('Job title is required.');
      return;
    }
    if (!jobForm.confirmLocation) {
      setFormError('Please confirm the job location before submitting.');
      return;
    }
    const minSal = Math.max(0, Number(jobForm.salaryMin) || 0);
    const maxSal = Math.max(0, Number(jobForm.salaryMax) || 0);
    if (maxSal < minSal) {
      setFormError('Maximum salary must be greater than or equal to minimum salary.');
      return;
    }
    setFormError('');
    const payload: Omit<JobPost, 'id' | 'isDemoData'> = {
      partnerId: partner.id,
      businessCategory: partner.category,
      jobCategory: jobForm.jobCategory,
      titleEn: jobForm.titleEn.trim(),
      titleKm: jobForm.titleKm.trim() || jobForm.titleEn.trim(),
      positions: [jobForm.titleEn.trim()],
      staffRequired: Math.max(1, Number(jobForm.staffRequired) || 1),
      hiredCount: 0,
      salaryMin: minSal,
      salaryMax: maxSal,
      salaryType: jobForm.salaryType,
      currency: 'USD',
      employmentType: jobForm.employmentType,
      workingHours: jobForm.workingHours,
      descriptionEn:
        jobForm.descriptionEn.trim() ||
        `${partner.businessNameEn} is hiring ${jobForm.staffRequired} ${jobForm.titleEn}.`,
      descriptionKm:
        jobForm.descriptionEn.trim() ||
        `${partner.businessNameKm} កំពុងជ្រើសរើសបុគ្គលិក ${jobForm.titleKm || jobForm.titleEn}។`,
      responsibilities: ['Deliver attentive customer service', 'Maintain station cleanliness and SOPs'],
      requiredSkills: jobForm.skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      experienceRequired: jobForm.experienceRequired,
      educationRequired: jobForm.educationRequired,
      benefits: jobForm.benefits
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      contactName: partner.ownerNameEn,
      contactPhone: jobForm.contactPhone || partner.phone,
      contactEmail: jobForm.contactEmail || partner.email,
      districtId: partner.districtId,
      communeId: partner.communeId,
      addressEn: jobForm.addressOverride.trim() || partner.addressEn,
      addressKm: jobForm.addressOverride.trim() || partner.addressKm,
      lat: partner.lat,
      lng: partner.lng,
      postedDate: '2026-12-20',
      expiryDate: jobForm.expiryDate,
      status: targetStatus,
    };
    if (editingJobId && onEditJob) {
      onEditJob(editingJobId, {...payload, hiredCount: undefined});
    } else {
      onCreateJob(payload);
    }
    setShowCreateJob(false);
    setEditingJobId(null);
    setJobForm((prev) => ({...prev, titleEn: '', titleKm: '', descriptionEn: ''}));
    setTab('jobs');
  };

  const handleSubmitJob = (e: React.FormEvent) => {
    e.preventDefault();
    submitJobWithStatus('pending_approval');
  };

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateStaffRequest({
      partnerId: partner.id,
      businessCategory: partner.category,
      districtId: partner.districtId,
      positionEn: reqForm.positionEn.trim(),
      positionKm: reqForm.positionKm.trim() || reqForm.positionEn.trim(),
      staffRequired: Math.max(1, Number(reqForm.staffRequired) || 1),
      hiredCount: 0,
      requestDate: '2026-12-20',
      urgency: reqForm.urgency,
      status: 'open',
      notes: reqForm.notes.trim() || undefined,
      requiredSkills: reqForm.requiredSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      experiencePreferred: reqForm.experiencePreferred.trim() || undefined,
      salaryMin: Number(reqForm.salaryMin) || undefined,
      salaryMax: Number(reqForm.salaryMax) || undefined,
      workSchedule: reqForm.workSchedule.trim() || undefined,
      workLocation: partner.addressEn,
      requestedStartDate: reqForm.requestedStartDate || undefined,
    });
    setShowCreateRequest(false);
    setReqForm({
      positionEn: 'Waiter',
      positionKm: 'អ្នករត់តុ',
      staffRequired: 2,
      urgency: 'high',
      requiredSkills: 'Customer Service, POS',
      experiencePreferred: '6+ months',
      salaryMin: 220,
      salaryMax: 320,
      workSchedule: '09:00–18:00 (6 days/week)',
      requestedStartDate: '2027-01-05',
      notes: '',
    });
    setTab('requests');
  };

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-[1440px] mx-auto">
      {/* Partner Context Header */}
      <div className="bg-[#17365D] border-b-4 border-[#C6A15B] rounded-lg p-4 sm:p-5 text-white flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-11 h-11 rounded-lg bg-[#244B75] border border-[#C6A15B]/60 flex items-center justify-center shrink-0">
            <Store className="w-5 h-5 text-[#C6A15B]" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono text-[#E5C98B]">{partner.id}</span>
              <DemoDataBadge lang={lang} />
            </div>
            <h1 className="text-lg sm:text-xl font-semibold truncate mt-0.5">
              {lang === 'km' ? partner.businessNameKm : partner.businessNameEn}
            </h1>
            <p className="text-xs text-slate-200/85 mt-0.5 inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#C6A15B]" />
              {district ? (lang === 'km' ? district.nameKm : district.nameEn) : partner.districtId} ·{' '}
              {lang === 'km' ? 'វិសាលភាព៖ ហាងផ្ទាល់ខ្លួនប៉ុណ្ណោះ' : 'Isolated employer workspace'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={partner.id}
            onChange={(e) => {
              onChangePartnerId(e.target.value);
              setReviewApp(null);
            }}
            aria-label="Switch demo shop partner"
            className="h-9 px-2.5 rounded-md bg-white/10 border border-white/25 text-xs text-white focus:outline-none max-w-[230px]"
          >
            {partnerOptions.map((m) => (
              <option key={m.id} value={m.id} className="text-[#1F2937]">
                {m.id} · {m.businessNameEn}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setShowCreateRequest(true)}
            className="h-9 px-3 rounded-md bg-white/15 hover:bg-white/25 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ClipboardList className="w-3.5 h-3.5" />
            {lang === 'km' ? 'ស្នើសុំបុគ្គលិក' : 'Request Staff'}
          </button>
          <button
            type="button"
            onClick={() => setShowCreateJob(true)}
            className="h-9 px-3.5 rounded-md bg-[#C6A15B] hover:bg-[#b5914b] text-[#17365D] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {lang === 'km' ? 'បង្កើតដំណឹងការងារ' : 'Create Job Post'}
          </button>
        </div>
      </div>

      {/* Sub Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 bg-white border border-[#E2E8F0] rounded-2xl p-1.5 w-fit shadow-sm">
        {(
          [
            {id: 'overview', label: pickLang(lang, 'Dashboard', 'ទិដ្ឋភាពទូទៅ', '概览')},
            {id: 'jobs', label: `${pickLang(lang, 'My Job Posts', 'ដំណឹងការងារ', '我的职位')} (${shopJobs.length})`},
            {id: 'requests', label: `${pickLang(lang, 'Staff Requests', 'សំណើបុគ្គលិក', '用人申请')} (${shopRequests.length})`},
            {id: 'applicants', label: `${pickLang(lang, 'Applicants', 'អ្នកដាក់ពាក្យ', '求职申请')} (${shopApps.length})`},
            {id: 'map', label: pickLang(lang, 'Partner Map', 'ផែនទីហាង', '门店地图')},
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`h-8 px-3 rounded-xl text-xs font-semibold cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
              tab === item.id
                ? 'bg-[#0D8A7E] text-white'
                : 'text-[#475569] hover:bg-[#F3F5F8]'
            }`}
          >
            {item.id === 'map' && <MapIcon className="w-3.5 h-3.5" />}
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              {label: 'Active Open Vacancies', value: activeOpenings, Icon: Briefcase, color: '#17365D'},
              {label: 'My Applicants', value: shopApps.length, Icon: Users, color: '#3277D5'},
              {label: 'Interviews Scheduled', value: interviewCount, Icon: CalendarClock, color: '#8753C5'},
              {label: 'Hired Candidates', value: hiredCount, Icon: UserCheck, color: '#279B68'},
            ].map(({label, value, Icon, color}) => (
              <div key={label} className="bg-white border border-[#E2E8F0] rounded-lg p-4">
                <div className="flex items-center justify-between text-xs text-[#64748B]">
                  <span>{label}</span>
                  <Icon className="w-4 h-4" style={{color}} />
                </div>
                <div className="text-2xl font-bold text-[#1F2937] mt-2 tabular-nums">{value}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#17365D]">Registered Partner Location</h2>
                <CategoryTag category={partner.category} lang={lang} />
              </div>
              <p className="text-xs text-[#475569]">
                {lang === 'km' ? partner.addressKm : partner.addressEn}
              </p>
              <div className="text-[11px] font-mono text-[#64748B]">
                GPS: {partner.lat?.toFixed(5)}, {partner.lng?.toFixed(5)} · Auto-linked to job posts
              </div>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 space-y-2.5">
              <h2 className="text-sm font-semibold text-[#17365D]">Recent Applicants</h2>
              {shopApps.length === 0 ? (
                <p className="text-xs text-[#64748B]">No applicants yet for this shop.</p>
              ) : (
                <ul className="divide-y divide-[#E2E8F0]">
                  {shopApps.slice(0, 4).map((a) => (
                    <li key={a.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <div className="font-semibold text-[#1F2937] truncate">{a.applicantName}</div>
                        <div className="text-[#64748B] truncate">{a.appliedPosition}</div>
                      </div>
                      <ApplicationStatusBadge status={a.status} lang={lang} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'jobs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {shopJobs.map((job) => (
            <div key={job.id} className="bg-white border border-[#E2E8F0] rounded-lg p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[10.5px] font-mono text-[#64748B]">{job.id}</div>
                  <h3 className="text-sm font-semibold text-[#17365D]">
                    {lang === 'km' ? job.titleKm : job.titleEn}
                  </h3>
                </div>
                <JobStatusBadge status={job.status} lang={lang} />
              </div>
              <div className="flex flex-wrap gap-3 text-xs text-[#475569]">
                <span className="font-semibold text-emerald-700">
                  {formatSalaryRange(job.salaryMin, job.salaryMax, job.salaryType, lang)}
                </span>
                <span>{EMPLOYMENT_TYPE_LABELS[job.employmentType][lang]}</span>
                <span>Required: {job.staffRequired} (Hired: {job.hiredCount})</span>
              </div>
              <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E2E8F0]">
                {onEditJob && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingJobId(job.id);
                      setJobForm({
                        titleEn: job.titleEn,
                        titleKm: job.titleKm,
                        jobCategory: job.jobCategory,
                        descriptionEn: job.descriptionEn,
                        staffRequired: job.staffRequired,
                        salaryMin: job.salaryMin,
                        salaryMax: job.salaryMax,
                        salaryType: job.salaryType,
                        employmentType: job.employmentType,
                        workingHours: job.workingHours,
                        skills: job.requiredSkills.join(', '),
                        experienceRequired: job.experienceRequired,
                        educationRequired: job.educationRequired,
                        benefits: job.benefits.join(', '),
                        expiryDate: job.expiryDate,
                        contactPhone: job.contactPhone,
                        contactEmail: job.contactEmail,
                        addressOverride: job.addressEn,
                        confirmLocation: true,
                      });
                      setShowCreateJob(true);
                    }}
                    className="h-7 px-2.5 rounded-lg border border-[#E2E8F0] bg-white text-[#17365D] hover:bg-[#F3F5F8] text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                )}
                {onDuplicateJob && (
                  <button
                    type="button"
                    onClick={() => onDuplicateJob(job)}
                    className="h-7 px-2.5 rounded-lg border border-[#0D8A7E]/30 bg-[#0D8A7E]/8 text-[#0D8A7E] hover:bg-[#0D8A7E]/15 text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3 h-3" /> Duplicate
                  </button>
                )}
                {job.status === 'draft' && (
                  <button
                    type="button"
                    onClick={() => onUpdateJobStatus(job.id, 'pending_approval')}
                    className="h-7 px-2.5 rounded-lg bg-[#0D8A7E] text-white text-[11px] font-medium cursor-pointer"
                  >
                    Submit for Approval
                  </button>
                )}
                {job.status === 'published' && (
                  <button
                    type="button"
                    onClick={() => onUpdateJobStatus(job.id, 'paused')}
                    className="h-7 px-2.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-800 text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                  >
                    <PauseCircle className="w-3 h-3" /> Pause
                  </button>
                )}
                {job.status === 'paused' && (
                  <button
                    type="button"
                    onClick={() => onUpdateJobStatus(job.id, 'published')}
                    className="h-7 px-2.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                  >
                    <PlayCircle className="w-3 h-3" /> Resume
                  </button>
                )}
                {job.status !== 'filled' && (
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmAction({
                        title: pickLang(lang, 'Close this vacancy?', 'បិទដំណឹងការងារនេះ?', '确认关闭此职位？'),
                        desc: `${job.id} — ${job.titleEn}`,
                        run: () => onUpdateJobStatus(job.id, 'filled'),
                      })
                    }
                    className="h-7 px-2.5 rounded-lg border border-[#17365D] text-[#17365D] hover:bg-[#17365D] hover:text-white text-[11px] font-medium cursor-pointer"
                  >
                    Close / Mark Filled
                  </button>
                )}
                {onToggleArchiveJob && (
                  <button
                    type="button"
                    onClick={() => {
                      if (job.archived) {
                        onToggleArchiveJob(job.id);
                      } else {
                        setConfirmAction({
                          title: pickLang(lang, 'Archive this job post?', 'រក្សាទុកក្នុងប័ណ្ណសារ?', '确认归档此职位？'),
                          desc: `${job.id} — ${job.titleEn}`,
                          run: () => onToggleArchiveJob(job.id),
                        });
                      }
                    }}
                    className="h-7 px-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-slate-200/70 text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                  >
                    {job.archived ? <ArchiveRestore className="w-3 h-3" /> : <Archive className="w-3 h-3" />}
                    {job.archived ? 'Restore' : 'Archive'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'requests' && (
        <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs tabular-nums">
              <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[10.5px] font-semibold text-[#64748B] uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Position</th>
                  <th className="py-3 px-3 text-center">Required</th>
                  <th className="py-3 px-3 text-center">Hired</th>
                  <th className="py-3 px-3 text-center">Remaining</th>
                  <th className="py-3 px-3">Urgency</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-4">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {shopRequests.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2.5 px-4 font-semibold text-[#17365D]">
                      {lang === 'km' ? r.positionKm : r.positionEn}
                    </td>
                    <td className="py-2.5 px-3 text-center">{r.staffRequired}</td>
                    <td className="py-2.5 px-3 text-center text-emerald-700 font-semibold">{r.hiredCount}</td>
                    <td className="py-2.5 px-3 text-center font-bold text-[#17365D]">
                      {Math.max(0, r.staffRequired - r.hiredCount)}
                    </td>
                    <td className="py-2.5 px-3"><UrgencyBadge urgency={r.urgency} lang={lang} /></td>
                    <td className="py-2.5 px-3"><StaffRequestStatusBadge status={r.status} lang={lang} /></td>
                    <td className="py-2.5 px-4 text-[#64748B]">{r.notes ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'applicants' && (
        <div className="space-y-3">
          {verifyToast && (
            <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
              {verifyToast}
            </div>
          )}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-[#17365D] inline-flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-[#EAB85E]" />
                {pickLang(lang, 'Filter Certified Skills:', 'ត្រងតាមជំនាញបញ្ជាក់៖', '按认证技能筛选：')}
              </span>
              <select
                value={certFilterAssessmentId}
                onChange={(e) => setCertFilterAssessmentId(e.target.value)}
                className="h-8 px-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFB]"
              >
                <option value="all">{pickLang(lang, 'All Applicants', 'បេក្ខជនទាំងអស់', '全部候选人')}</option>
                {skillAssessments.map((a) => (
                  <option key={a.id} value={a.id}>{pickLang(lang, a.nameEn, a.nameKm, a.nameZh)}</option>
                ))}
              </select>
              <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-[#0D8A7E]/30 bg-[#0D8A7E]/5 text-[#0D8A7E] font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={certifiedOnly}
                  onChange={(e) => setCertifiedOnly(e.target.checked)}
                />
                {pickLang(lang, 'Verified Skill Only', 'មានវិញ្ញាបនបត្រប៉ុណ្ណោះ', '仅限持证')}
              </label>
            </div>
            <span className="text-[11px] text-[#64748B]">
              {pickLang(lang, 'Read-only verification: partners cannot edit scores or issue certificates.', 'សិទ្ធិផ្ទៀងផ្ទាត់តែប៉ុណ្ណោះ៖ មិនអាចកែពិន្ទុទេ។', '只读验真：商户不可修改成绩或签发证书。')}
            </span>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[10.5px] font-semibold text-[#64748B] uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Candidate</th>
                    <th className="py-3 px-3">Position</th>
                    <th className="py-3 px-3">Verified Skills</th>
                    <th className="py-3 px-3">Applied</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Interview</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {filteredShopApps.map((app) => {
                    const appCerts = getVisibleCertificatesForApp(app);
                    const job = shopJobs.find((j) => j.id === app.jobId);
                    const matchedCert = appCerts.some((c) => {
                      const assess = skillAssessments.find((s) => s.id === c.assessmentId);
                      return (
                        job &&
                        assess &&
                        job.requiredSkills.some((sk) =>
                          assess.skillKeywords.some((kw) => sk.toLowerCase().includes(kw)),
                        )
                      );
                    });
                    return (
                      <tr key={app.id} className="hover:bg-[#F8FAFC]">
                        <td className="py-2.5 px-4">
                          <div className="font-semibold text-[#1F2937] flex items-center gap-1.5">
                            {app.applicantName}
                            {appCerts.length > 0 && (
                              <ShieldCheck className="w-3.5 h-3.5 text-[#0D8A7E] shrink-0" />
                            )}
                          </div>
                          {matchedCert && (
                            <span className="text-[10px] font-semibold text-[#0D8A7E]">
                              ★ Role Skill Match
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-[#17365D]">{app.appliedPosition}</td>
                        <td className="py-2.5 px-3">
                          {appCerts.length === 0 ? (
                            <span className="text-[11px] text-[#94A3B8]">—</span>
                          ) : (
                            <div className="flex flex-wrap gap-1">
                              {appCerts.map((cert) => (
                                <button
                                  key={cert.id}
                                  type="button"
                                  onClick={() =>
                                    setViewingCert({
                                      cert,
                                      showScore: app.shareScoresConsent !== false,
                                    })
                                  }
                                  className="cursor-pointer"
                                >
                                  <VerifiedSkillBadge
                                    label={cert.skillCategory.replace('_', ' ')}
                                    score={app.shareScoresConsent !== false ? cert.score : undefined}
                                  />
                                </button>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-[#64748B]">{app.appliedDate}</td>
                        <td className="py-2.5 px-3"><ApplicationStatusBadge status={app.status} lang={lang} /></td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-[#475569]">{app.interviewDate ?? '—'}</td>
                        <td className="py-2.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setReviewApp(app);
                              setInterviewDraft(app.interviewDate ?? '2026-12-24 10:00');
                              setInterviewLocationDraft(app.interviewLocation ?? partner.addressEn);
                              setNoteDraft(app.internalNotes ?? '');
                            }}
                            className="h-7 px-2.5 rounded bg-[#17365D] hover:bg-[#244B75] text-white text-[11px] font-medium cursor-pointer"
                          >
                            Manage
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredShopApps.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-6 text-center text-[#64748B]">
                        No applicants match the selected certification filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'map' && t && (
        <div className="space-y-2.5">
          <div className="text-xs text-[#64748B]">
            {pickLang(
              lang,
              `Showing strictly ${partner.businessNameEn} and its published job locations.`,
              `បង្ហាញតែទីតាំង ${partner.businessNameKm} និងដំណឹងការងារដែលបានផ្សព្វផ្សាយប៉ុណ្ណោះ។`,
              `仅显示 ${partner.businessNameEn} 及其已发布职位位置。`,
            )}
          </div>
          <JobLocationMapView
            members={[partner]}
            jobs={shopJobs.filter((j) => !j.archived && j.status === 'published')}
            lang={lang}
            t={t}
            compact
            selectedDistrictId={partner.districtId}
          />
        </div>
      )}

      {/* Create Job Post Modal (17 fields) */}
      {showCreateJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleSubmitJob}
            className="w-full max-w-2xl bg-white rounded-lg shadow-2xl overflow-hidden border border-[#E2E8F0] flex flex-col max-h-[90vh]"
          >
            <div className="px-5 py-3.5 bg-[#17365D] border-b-2 border-[#C6A15B] text-white flex items-center justify-between shrink-0">
              <h3 className="text-sm font-semibold">Create Job Post · {partner.businessNameEn}</h3>
              <button type="button" onClick={() => setShowCreateJob(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto gov-scroll grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Job Title (English) *</span>
                <input
                  required
                  value={jobForm.titleEn}
                  onChange={(e) => setJobForm({...jobForm, titleEn: e.target.value})}
                  className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded"
                  placeholder="e.g. Evening Barista"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Job Title (Khmer)</span>
                <input
                  value={jobForm.titleKm}
                  onChange={(e) => setJobForm({...jobForm, titleKm: e.target.value})}
                  className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded"
                  placeholder="e.g. អ្នកឆុងកាហ្វេ"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Business / Shop (Auto-linked)</span>
                <input disabled value={partner.businessNameEn} className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded bg-[#F3F5F8]" />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Business Category</span>
                <input
                  disabled
                  value={BUSINESS_CATEGORIES.find((c) => c.id === partner.category)?.nameEn ?? partner.category}
                  className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded bg-[#F3F5F8]"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Job Category</span>
                <select
                  value={jobForm.jobCategory}
                  onChange={(e) => setJobForm({...jobForm, jobCategory: e.target.value as JobCategoryId})}
                  className="w-full h-8 px-2 border border-[#E2E8F0] rounded bg-white"
                >
                  {JOB_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.nameEn}</option>)}
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Staff Required</span>
                <input
                  type="number"
                  min={1}
                  value={jobForm.staffRequired}
                  onChange={(e) => setJobForm({...jobForm, staffRequired: Number(e.target.value)})}
                  className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Salary Min (USD)</span>
                <input
                  type="number"
                  value={jobForm.salaryMin}
                  onChange={(e) => setJobForm({...jobForm, salaryMin: Number(e.target.value)})}
                  className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Salary Max (USD)</span>
                <input
                  type="number"
                  value={jobForm.salaryMax}
                  onChange={(e) => setJobForm({...jobForm, salaryMax: Number(e.target.value)})}
                  className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Salary Type</span>
                <select
                  value={jobForm.salaryType}
                  onChange={(e) => setJobForm({...jobForm, salaryType: e.target.value as SalaryType})}
                  className="w-full h-8 px-2 border border-[#E2E8F0] rounded bg-white"
                >
                  <option value="monthly">Monthly</option>
                  <option value="daily">Daily</option>
                  <option value="hourly">Hourly</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Employment Type</span>
                <select
                  value={jobForm.employmentType}
                  onChange={(e) => setJobForm({...jobForm, employmentType: e.target.value as EmploymentType})}
                  className="w-full h-8 px-2 border border-[#E2E8F0] rounded bg-white"
                >
                  {(Object.keys(EMPLOYMENT_TYPE_LABELS) as EmploymentType[]).map((k) => (
                    <option key={k} value={k}>{EMPLOYMENT_TYPE_LABELS[k].en}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Working Hours</span>
                <input
                  value={jobForm.workingHours}
                  onChange={(e) => setJobForm({...jobForm, workingHours: e.target.value})}
                  className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Application Deadline</span>
                <input
                  type="date"
                  value={jobForm.expiryDate}
                  onChange={(e) => setJobForm({...jobForm, expiryDate: e.target.value})}
                  className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Experience Required</span>
                <input
                  value={jobForm.experienceRequired}
                  onChange={(e) => setJobForm({...jobForm, experienceRequired: e.target.value})}
                  className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Education Requirements</span>
                <input
                  value={jobForm.educationRequired}
                  onChange={(e) => setJobForm({...jobForm, educationRequired: e.target.value})}
                  className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded"
                />
              </label>
              <label className="sm:col-span-2 space-y-1">
                <span className="font-medium text-[#475569]">Required Skills (comma separated)</span>
                <input
                  value={jobForm.skills}
                  onChange={(e) => setJobForm({...jobForm, skills: e.target.value})}
                  className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded"
                />
              </label>
              <label className="sm:col-span-2 space-y-1">
                <span className="font-medium text-[#475569]">Job Benefits (comma separated)</span>
                <input
                  value={jobForm.benefits}
                  onChange={(e) => setJobForm({...jobForm, benefits: e.target.value})}
                  className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded"
                />
              </label>
              <label className="sm:col-span-2 space-y-1">
                <span className="font-medium text-[#475569]">Job Description</span>
                <textarea
                  rows={2}
                  value={jobForm.descriptionEn}
                  onChange={(e) => setJobForm({...jobForm, descriptionEn: e.target.value})}
                  className="w-full p-2 border border-[#E2E8F0] rounded"
                  placeholder="Describe daily responsibilities and shift expectations..."
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Contact Phone</span>
                <input
                  value={jobForm.contactPhone || partner.phone}
                  onChange={(e) => setJobForm({...jobForm, contactPhone: e.target.value})}
                  className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Contact Email</span>
                <input
                  type="email"
                  value={jobForm.contactEmail || partner.email}
                  onChange={(e) => setJobForm({...jobForm, contactEmail: e.target.value})}
                  className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded"
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-medium text-[#475569]">Job Location (Auto-linked Registered Shop)</span>
                <input
                  value={jobForm.addressOverride || partner.addressEn}
                  onChange={(e) => setJobForm({...jobForm, addressOverride: e.target.value})}
                  className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded"
                />
              </label>
              <label className="sm:col-span-2 inline-flex items-center gap-2 cursor-pointer text-[11px] text-[#334155]">
                <input
                  type="checkbox"
                  checked={jobForm.confirmLocation}
                  onChange={(e) => setJobForm({...jobForm, confirmLocation: e.target.checked})}
                />
                I confirm this registered business location is accurate for candidates.
              </label>
              {formError && (
                <div className="sm:col-span-2 p-2 rounded bg-red-50 border border-red-200 text-red-700 text-[11px]">
                  {formError}
                </div>
              )}
              <div className="sm:col-span-2 text-[11px] text-[#64748B] inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Submitted posts enter Admin review queue as &quot;Pending Approval&quot;.
              </div>
            </div>
            <div className="px-5 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] flex flex-wrap justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setShowCreateJob(false);
                  setEditingJobId(null);
                }}
                className="h-8 px-3 rounded-lg border border-[#E2E8F0] bg-white text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => submitJobWithStatus('draft')}
                className="h-8 px-3.5 rounded-lg border border-[#0D8A7E] text-[#0D8A7E] hover:bg-[#0D8A7E]/10 text-xs font-semibold cursor-pointer"
              >
                Save as Draft
              </button>
              <button
                type="submit"
                className="h-8 px-4 rounded-lg bg-[#0D8A7E] hover:bg-[#0A6F65] text-white text-xs font-semibold cursor-pointer"
              >
                {editingJobId ? 'Save Changes' : 'Submit for Approval'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Request Staff Modal */}
      {showCreateRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleSubmitRequest}
            className="w-full max-w-md bg-white rounded-lg shadow-2xl overflow-hidden border border-[#E2E8F0]"
          >
            <div className="px-5 py-3.5 bg-[#17365D] border-b-2 border-[#C6A15B] text-white flex items-center justify-between">
              <h3 className="text-sm font-semibold">Request Staff · {partner.businessNameEn}</h3>
              <button type="button" onClick={() => setShowCreateRequest(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <label className="block space-y-1">
                <span className="font-medium text-[#475569]">Position (English)</span>
                <input
                  required
                  value={reqForm.positionEn}
                  onChange={(e) => setReqForm({...reqForm, positionEn: e.target.value})}
                  className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-medium text-[#475569]">Number of Staff Required</span>
                <input
                  type="number"
                  min={1}
                  value={reqForm.staffRequired}
                  onChange={(e) => setReqForm({...reqForm, staffRequired: Number(e.target.value)})}
                  className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-medium text-[#475569]">Urgency</span>
                <select
                  value={reqForm.urgency}
                  onChange={(e) => setReqForm({...reqForm, urgency: e.target.value as StaffRequestUrgency})}
                  className="w-full h-8 px-2 border border-[#E2E8F0] rounded bg-white"
                >
                  {(Object.keys(URGENCY_LABELS) as StaffRequestUrgency[]).map((k) => (
                    <option key={k} value={k}>{URGENCY_LABELS[k].en}</option>
                  ))}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="block space-y-1">
                  <span className="font-medium text-[#475569]">Salary Min ($)</span>
                  <input
                    type="number"
                    value={reqForm.salaryMin}
                    onChange={(e) => setReqForm({...reqForm, salaryMin: Number(e.target.value)})}
                    className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-medium text-[#475569]">Salary Max ($)</span>
                  <input
                    type="number"
                    value={reqForm.salaryMax}
                    onChange={(e) => setReqForm({...reqForm, salaryMax: Number(e.target.value)})}
                    className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="block space-y-1">
                  <span className="font-medium text-[#475569]">Experience Preferred</span>
                  <input
                    value={reqForm.experiencePreferred}
                    onChange={(e) => setReqForm({...reqForm, experiencePreferred: e.target.value})}
                    className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-medium text-[#475569]">Start Date</span>
                  <input
                    type="date"
                    value={reqForm.requestedStartDate}
                    onChange={(e) => setReqForm({...reqForm, requestedStartDate: e.target.value})}
                    className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded"
                  />
                </label>
              </div>
              <label className="block space-y-1">
                <span className="font-medium text-[#475569]">Required Skills</span>
                <input
                  value={reqForm.requiredSkills}
                  onChange={(e) => setReqForm({...reqForm, requiredSkills: e.target.value})}
                  className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-medium text-[#475569]">Work Schedule</span>
                <input
                  value={reqForm.workSchedule}
                  onChange={(e) => setReqForm({...reqForm, workSchedule: e.target.value})}
                  className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-medium text-[#475569]">Notes</span>
                <textarea
                  rows={2}
                  value={reqForm.notes}
                  onChange={(e) => setReqForm({...reqForm, notes: e.target.value})}
                  className="w-full p-2 border border-[#E2E8F0] rounded"
                />
              </label>
            </div>
            <div className="px-5 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] flex justify-end gap-2">
              <button type="button" onClick={() => setShowCreateRequest(false)} className="h-8 px-3 rounded border border-[#E2E8F0] bg-white text-xs cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="h-8 px-4 rounded bg-[#17365D] text-white text-xs font-medium cursor-pointer">
                Submit Request
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Applicant Review / Interview Scheduling / Internal Notes Modal */}
      {reviewApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg bg-white rounded-lg shadow-2xl overflow-hidden border border-[#E2E8F0]">
            <div className="px-5 py-3.5 bg-[#17365D] border-b-2 border-[#C6A15B] text-white flex items-start justify-between">
              <div>
                <div className="text-[10.5px] font-mono text-[#E5C98B]">{reviewApp.id}</div>
                <h3 className="text-base font-semibold">{reviewApp.applicantName}</h3>
              </div>
              <button type="button" onClick={() => setReviewApp(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#17365D]">{reviewApp.appliedPosition}</span>
                <ApplicationStatusBadge status={reviewApp.status} lang={lang} />
              </div>
              <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded space-y-1">
                <div className="inline-flex items-center gap-1.5 font-semibold text-[#17365D]">
                  <FileText className="w-3.5 h-3.5 text-[#C6A15B]" />
                  {reviewApp.cvFileName}
                </div>
                <p className="text-[#475569]">{reviewApp.coverNote}</p>
                <div className="text-[11px] text-[#64748B]">
                  {reviewApp.applicantPhone} · {reviewApp.applicantEmail}
                </div>
              </div>
              {/* Verified Skill Center Certificates (read-only) */}
              {(() => {
                const appCerts = getVisibleCertificatesForApp(reviewApp);
                if (appCerts.length === 0) return null;
                return (
                  <div className="p-3 bg-[#0D8A7E]/5 border border-[#0D8A7E]/25 rounded-xl space-y-2">
                    <div className="font-semibold text-[#0D8A7E] inline-flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-[#EAB85E]" />
                      Verified Test Center Certificates ({appCerts.length})
                    </div>
                    <div className="space-y-1.5">
                      {appCerts.map((cert) => (
                        <div key={cert.id} className="flex items-center justify-between gap-2 bg-white px-2.5 py-1.5 rounded-lg border border-[#E2E8F0]">
                          <div className="min-w-0">
                            <div className="font-semibold text-[#17365D] truncate">{cert.titleEn}</div>
                            <div className="text-[10.5px] font-mono text-[#64748B]">
                              {cert.verificationCode}
                              {reviewApp.shareScoresConsent !== false ? ` · Score ${cert.score}%` : ' · Score hidden'}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setViewingCert({
                                cert,
                                showScore: reviewApp.shareScoresConsent !== false,
                              })
                            }
                            className="h-7 px-2.5 rounded-lg bg-[#0D8A7E] text-white text-[10.5px] font-semibold shrink-0 cursor-pointer"
                          >
                            Verify
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
              <label className="block space-y-1">
                <span className="font-medium text-[#475569]">Interview Date / Time</span>
                <input
                  value={interviewDraft}
                  onChange={(e) => setInterviewDraft(e.target.value)}
                  className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded font-mono"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-medium text-[#475569]">Interview Location</span>
                <input
                  value={interviewLocationDraft}
                  onChange={(e) => setInterviewLocationDraft(e.target.value)}
                  className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded"
                  placeholder="Registered shop address or meeting link..."
                />
              </label>
              <label className="block space-y-1">
                <span className="font-medium text-[#475569]">Internal Recruitment Notes</span>
                <textarea
                  rows={2}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  className="w-full p-2 border border-[#E2E8F0] rounded"
                  placeholder="Private hiring notes visible only to this shop..."
                />
              </label>
              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#E2E8F0]">
                {(['shortlisted', 'interview_scheduled', 'accepted', 'rejected'] as ApplicationStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      onUpdateApplication(reviewApp.id, {
                        status: st,
                        interviewDate: st === 'interview_scheduled' ? interviewDraft : reviewApp.interviewDate,
                        interviewLocation: st === 'interview_scheduled' ? interviewLocationDraft : reviewApp.interviewLocation,
                        internalNotes: noteDraft,
                      });
                      setReviewApp({
                        ...reviewApp,
                        status: st,
                        interviewDate: st === 'interview_scheduled' ? interviewDraft : reviewApp.interviewDate,
                        interviewLocation: st === 'interview_scheduled' ? interviewLocationDraft : reviewApp.interviewLocation,
                        internalNotes: noteDraft,
                      });
                    }}
                    className={`h-8 px-3 rounded text-xs font-medium cursor-pointer ${
                      st === 'accepted'
                        ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                        : st === 'rejected'
                          ? 'bg-red-50 hover:bg-red-100 text-red-700 border border-red-200'
                          : 'bg-[#17365D] hover:bg-[#244B75] text-white'
                    }`}
                  >
                    {APPLICATION_STATUS_LABELS[st].en}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      {confirmAction && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-sm bg-white rounded-[20px] shadow-2xl border border-[#E2E8F0] p-5 space-y-3 text-xs">
            <h3 className="text-sm font-semibold text-[#17365D]">{confirmAction.title}</h3>
            <p className="text-[#475569]">{confirmAction.desc}</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="h-8 px-3 rounded-lg border border-[#E2E8F0] bg-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  confirmAction.run();
                  setConfirmAction(null);
                }}
                className="h-8 px-3.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold cursor-pointer"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {viewingCert && (
        <CertificateCardModal
          certificate={viewingCert.cert}
          lang={lang}
          showScore={viewingCert.showScore}
          publicMode
          onClose={() => setViewingCert(null)}
          onVerify={
            onVerifyCertificate
              ? () => {
                  onVerifyCertificate(viewingCert.cert.verificationCode, 'partner', partner.businessNameEn);
                  setVerifyToast(`Certificate ${viewingCert.cert.verificationCode} verified and logged.`);
                  setViewingCert(null);
                  window.setTimeout(() => setVerifyToast(null), 4000);
                }
              : undefined
          }
        />
      )}
    </div>
  );
};
