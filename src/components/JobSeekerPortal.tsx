import React, {useEffect, useMemo, useState} from 'react';
import {
  Award,
  Bell,
  Briefcase,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  Compass,
  FileText,
  Heart,
  Lock,
  Map as MapIcon,
  MapPin,
  MessageSquare,
  Navigation,
  QrCode,
  Search,
  Send,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import {
  BUSINESS_CATEGORIES,
  DISTRICT_BY_ID,
  PHNOM_PENH_DISTRICTS,
} from '../data/cambodiaLocations';
import type {Translations} from '../data/i18n';
import type {BusinessCategoryId, Language, PartnerMember} from '../types/apmp';
import type {
  EmploymentType,
  JobApplication,
  JobCategoryId,
  JobPost,
  JobSeekerProfile,
} from '../types/recruitment';
import type {
  AssessmentResult,
  BookingQrToken,
  Certificate,
  SkillAssessment,
  TestBooking,
  TestCenter,
  TestSchedule,
} from '../types/skillTest';
import {CategoryTag} from './CategoryBadge';
import {JobLocationMapView} from './JobLocationMapView';
import {QrCodeSvg} from './QrCodeSvg';
import {
  BookingStatusBadge,
  CertificateCardModal,
  CertificateStatusBadge,
  OutcomeBadge,
  VerifiedSkillBadge,
} from './SkillTestBadges';
import {
  ApplicationStatusBadge,
  DemoDataBadge,
  EMPLOYMENT_TYPE_LABELS,
  formatSalaryRange,
  JOB_CATEGORIES,
  pickLang,
} from './RecruitmentBadges';

interface JobSeekerPortalProps {
  members: PartnerMember[];
  jobs: JobPost[];
  applications: JobApplication[];
  profile: JobSeekerProfile;
  lang: Language;
  t: Translations;
  savedJobIds?: string[];
  onToggleSaveJob?: (jobId: string) => void;
  testCenters?: TestCenter[];
  skillAssessments?: SkillAssessment[];
  testSchedules?: TestSchedule[];
  testBookings?: TestBooking[];
  bookingQrTokens?: BookingQrToken[];
  assessmentResults?: AssessmentResult[];
  certificates?: Certificate[];
  onBookTest?: (payload: {
    scheduleId: string;
    candidateId: string;
    candidateName: string;
    candidatePhone: string;
    candidateEmail: string;
    notes?: string;
  }) => {ok: boolean; message: string; booking?: TestBooking};
  onCancelTestBooking?: (bookingId: string) => void;
  onRequestReschedule?: (bookingId: string, requestedDate: string, requestedTimeSlot: string, reason: string) => void;
  onApplyJob: (
    job: JobPost,
    coverNote: string,
    cvFileName: string,
    attachedCertificateIds?: string[],
    shareScoresConsent?: boolean,
  ) => {ok: boolean; message: string};
  onWithdrawApplication: (appId: string) => void;
  onUpdateProfile: (next: JobSeekerProfile) => void;
}

const TRACKER_STEPS = [
  'new',
  'reviewing',
  'shortlisted',
  'interview_scheduled',
  'accepted',
] as const;

function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const JobSeekerPortal: React.FC<JobSeekerPortalProps> = ({
  members,
  jobs,
  applications,
  profile,
  lang,
  t,
  savedJobIds,
  onToggleSaveJob,
  testCenters = [],
  skillAssessments = [],
  testSchedules = [],
  testBookings = [],
  bookingQrTokens = [],
  assessmentResults = [],
  certificates = [],
  onBookTest,
  onCancelTestBooking,
  onRequestReschedule,
  onApplyJob,
  onWithdrawApplication,
  onUpdateProfile,
}) => {
  const [tab, setTab] = useState<'discover' | 'map' | 'skills' | 'chats' | 'me'>('discover');
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<BusinessCategoryId | 'all'>('all');
  const [jobCatFilter, setJobCatFilter] = useState<JobCategoryId | 'all'>('all');
  const [districtFilter, setDistrictFilter] = useState<string>('all');
  const [empFilter, setEmpFilter] = useState<EmploymentType | 'all'>('all');
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [localSaved, setLocalSaved] = useState<string[]>([]);
  const [activeJob, setActiveJob] = useState<JobPost | null>(null);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showChatPreview, setShowChatPreview] = useState(false);
  const [showNotifDrawer, setShowNotifDrawer] = useState(false);
  const [coverNote, setCoverNote] = useState('');
  const [cvName, setCvName] = useState(profile.cvFileName ?? 'My_Resume.pdf');
  const [attachCertIds, setAttachCertIds] = useState<string[]>([]);
  const [shareScoresOnApply, setShareScoresOnApply] = useState(true);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<{lat: number; lng: number} | null>(null);
  const [locationNotice, setLocationNotice] = useState('');
  const [profileDraft, setProfileDraft] = useState<JobSeekerProfile>(profile);
  const [profileSavedToast, setProfileSavedToast] = useState(false);

  // Skill Test 5-step Booking Wizard state
  const [skillsSubTab, setSkillsSubTab] = useState<'book' | 'upcoming' | 'history' | 'results' | 'certs'>('book');
  const [bookStep, setBookStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [bookAssessmentId, setBookAssessmentId] = useState<string>('');
  const [bookCenterId, setBookCenterId] = useState<string>('');
  const [bookScheduleId, setBookScheduleId] = useState<string>('');
  const [bookNotes, setBookNotes] = useState('');
  const [bookError, setBookError] = useState('');
  const [activePassBooking, setActivePassBooking] = useState<TestBooking | null>(null);
  const [viewingCert, setViewingCert] = useState<Certificate | null>(null);
  const [reschedTarget, setReschedTarget] = useState<TestBooking | null>(null);
  const [reschedDate, setReschedDate] = useState('2026-12-26');
  const [reschedSlot, setReschedSlot] = useState('10:00–11:00');
  const [reschedReason, setReschedReason] = useState('');

  const effectiveSavedIds = savedJobIds ?? localSaved;
  const toggleSave = (jobId: string) => {
    if (onToggleSaveJob) {
      onToggleSaveJob(jobId);
    } else {
      setLocalSaved((prev) =>
        prev.includes(jobId) ? prev.filter((id) => id !== jobId) : [...prev, jobId],
      );
    }
  };

  useEffect(() => {
    setProfileDraft(profile);
  }, [profile]);

  const memberById = useMemo(
    () => Object.fromEntries(members.map((m) => [m.id, m])),
    [members],
  );

  // Normal users only browse PUBLISHED, non-archived jobs from active registered partners
  const publishedJobs = useMemo(
    () =>
      jobs.filter((j) => {
        if (j.archived || j.status !== 'published') return false;
        const shop = memberById[j.partnerId];
        return Boolean(shop && shop.status === 'active');
      }),
    [jobs, memberById],
  );

  const popularPositions = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const j of publishedJobs) {
      for (const p of j.positions) counts[p] = (counts[p] ?? 0) + 1;
    }
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [publishedJobs]);

  const recommendedJobs = useMemo(() => {
    const pref = new Set(profile.preferredDistrictIds);
    return [...publishedJobs]
      .sort((a, b) => Number(pref.has(b.districtId)) - Number(pref.has(a.districtId)))
      .slice(0, 4);
  }, [publishedJobs, profile.preferredDistrictIds]);

  const recentJobs = useMemo(
    () => [...publishedJobs].sort((a, b) => b.postedDate.localeCompare(a.postedDate)).slice(0, 4),
    [publishedJobs],
  );

  const nearbyJobs = useMemo(() => {
    if (!userLocation) return [];
    return publishedJobs
      .filter((j) => typeof j.lat === 'number' && typeof j.lng === 'number')
      .map((j) => ({
        job: j,
        km: distanceKm(userLocation.lat, userLocation.lng, j.lat as number, j.lng as number),
      }))
      .sort((a, b) => a.km - b.km)
      .slice(0, 4);
  }, [publishedJobs, userLocation]);

  const myApps = useMemo(
    () => applications.filter((a) => a.seekerId === profile.id),
    [applications, profile.id],
  );

  const appliedJobIds = useMemo(
    () => new Set(myApps.filter((a) => a.status !== 'withdrawn').map((a) => a.jobId)),
    [myApps],
  );

  const myBookings = useMemo(
    () => testBookings.filter((b) => b.candidateId === profile.id),
    [testBookings, profile.id],
  );
  const upcomingBookings = myBookings.filter(
    (b) => b.status === 'pending' || b.status === 'confirmed' || b.status === 'checked_in' || b.status === 'in_progress',
  );
  const historyBookings = myBookings.filter(
    (b) => b.status === 'completed' || b.status === 'cancelled' || b.status === 'no_show',
  );
  const myResults = useMemo(
    () => assessmentResults.filter((r) => r.candidateId === profile.id),
    [assessmentResults, profile.id],
  );
  // ONLY display active, admin-approved earned certificates as verified badges
  const myActiveCertificates = useMemo(
    () => certificates.filter((c) => c.candidateId === profile.id && c.status === 'active'),
    [certificates, profile.id],
  );
  const tokenById = useMemo(
    () => Object.fromEntries(bookingQrTokens.map((tk) => [tk.id, tk])),
    [bookingQrTokens],
  );

  const popularHiringPartners = useMemo(() => {
    const map: Record<string, {partner: PartnerMember; openCount: number; vacancies: number}> = {};
    for (const j of publishedJobs) {
      const shop = memberById[j.partnerId];
      if (!shop) continue;
      if (!map[shop.id]) map[shop.id] = {partner: shop, openCount: 0, vacancies: 0};
      map[shop.id].openCount += 1;
      map[shop.id].vacancies += Math.max(0, j.staffRequired - j.hiredCount);
    }
    return Object.values(map)
      .sort((a, b) => b.vacancies - a.vacancies)
      .slice(0, 6);
  }, [publishedJobs, memberById]);

  const statusNotifications = useMemo(() => {
    const items: Array<{id: string; position: string; shopName: string; status: string; date: string}> = [];
    for (const app of myApps) {
      const shop = memberById[app.partnerId];
      for (const h of app.statusHistory) {
        items.push({
          id: `${app.id}-${h.status}-${h.date}`,
          position: app.appliedPosition,
          shopName: shop?.businessNameEn ?? app.partnerId,
          status: h.status.replace('_', ' '),
          date: h.date,
        });
      }
    }
    return items.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
  }, [myApps, memberById]);

  const filteredJobs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return publishedJobs.filter((j) => {
      if (showSavedOnly && !effectiveSavedIds.includes(j.id)) return false;
      if (catFilter !== 'all' && j.businessCategory !== catFilter) return false;
      if (jobCatFilter !== 'all' && j.jobCategory !== jobCatFilter) return false;
      if (districtFilter !== 'all' && j.districtId !== districtFilter) return false;
      if (empFilter !== 'all' && j.employmentType !== empFilter) return false;
      if (q) {
        const shop = memberById[j.partnerId];
        const hit =
          j.titleEn.toLowerCase().includes(q) ||
          j.titleKm.toLowerCase().includes(q) ||
          shop?.businessNameEn.toLowerCase().includes(q) ||
          shop?.businessNameKm.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [publishedJobs, showSavedOnly, effectiveSavedIds, catFilter, jobCatFilter, districtFilter, empFilter, search, memberById]);

  const handleRequestLocation = () => {
    if (!navigator.geolocation) {
      setLocationNotice('Geolocation is not supported in this browser.');
      return;
    }
    setLocationNotice('Requesting your location (kept strictly private in your browser)...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({lat: pos.coords.latitude, lng: pos.coords.longitude});
        setLocationNotice(
          'Location enabled locally to highlight nearby Phnom Penh jobs. Your exact location is NEVER shared with shops.',
        );
      },
      () => {
        setLocationNotice('Location permission declined. You can still browse all 14 Phnom Penh districts.');
      },
      {timeout: 7000},
    );
  };

  const handleConfirmApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeJob) return;
    const result = onApplyJob(
      activeJob,
      coverNote,
      cvName,
      attachCertIds,
      shareScoresOnApply,
    );
    setFeedbackBanner(result.message);
    setShowApplyModal(false);
    setCoverNote('');
    window.setTimeout(() => setFeedbackBanner(null), 4000);
  };

  const renderJobCard = (job: JobPost) => {
    const shop = memberById[job.partnerId];
    const dist = DISTRICT_BY_ID[job.districtId];
    const remaining = Math.max(0, job.staffRequired - job.hiredCount);
    const alreadyApplied = appliedJobIds.has(job.id);
    const isSaved = effectiveSavedIds.includes(job.id);
    return (
      <div
        key={job.id}
        onClick={() => setActiveJob(job)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') setActiveJob(job);
        }}
        className="w-full text-left bg-white border border-[#E6ECEF] hover:border-[#0D8A7E]/60 rounded-[22px] p-4 space-y-2.5 transition-all cursor-pointer shadow-[0_4px_20px_rgba(15,23,42,0.04)]"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-[#17365D] truncate">
              {lang === 'km' ? job.titleKm : job.titleEn}
            </h3>
            <p className="text-xs text-[#475569] truncate mt-0.5 inline-flex items-center gap-1">
              {shop ? (lang === 'km' ? shop.businessNameKm : shop.businessNameEn) : job.partnerId}
              <ShieldCheck className="w-3.5 h-3.5 text-[#0D8A7E] shrink-0" />
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleSave(job.id);
              }}
              aria-label={isSaved ? 'Remove from saved' : 'Save job'}
              className={`w-7 h-7 rounded-full flex items-center justify-center border cursor-pointer transition-colors ${
                isSaved
                  ? 'bg-rose-50 border-rose-200 text-rose-500'
                  : 'bg-[#F8FAFB] border-[#E2E8F0] text-[#94A3B8] hover:text-rose-500'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-rose-500' : ''}`} />
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-[#64748B]">
          <CategoryTag category={job.businessCategory} lang={lang} />
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3 h-3 text-[#0D8A7E]" />
            {dist ? (lang === 'km' ? dist.nameKm : dist.nameEn) : job.districtId}
          </span>
          <span>{EMPLOYMENT_TYPE_LABELS[job.employmentType][lang]}</span>
        </div>
        <div className="flex items-center justify-between text-[11px] pt-2 border-t border-[#E6ECEF]">
          {alreadyApplied ? (
            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10.5px] font-semibold">
              {pickLang(lang, 'Applied', 'បានដាក់ពាក្យ', '已申请')}
            </span>
          ) : (
            <span className="text-xs font-bold text-[#0D8A7E] tabular-nums">
              {formatSalaryRange(job.salaryMin, job.salaryMax, job.salaryType, lang)}
            </span>
          )}
          <span className="font-semibold text-[#17365D] tabular-nums">
            {remaining} {remaining === 1 ? 'vacancy' : 'vacancies'}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-full bg-[#F3F5F8] pb-20 md:pb-8">
      {/* Sticky Top App Header */}
      <div className="bg-gradient-to-r from-[#0D8A7E] to-[#0A6F65] border-b-2 border-[#EAB85E] text-white px-4 py-3.5">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-semibold">
                {pickLang(lang, 'Phnom Penh Partner Jobs', 'ស្វែងរកការងារ ភ្នំពេញ', '金边协会招聘市场')}
              </h1>
              <DemoDataBadge lang={lang} />
            </div>
            <p className="text-[11px] text-white/80">
              {publishedJobs.length}{' '}
              {pickLang(
                lang,
                'verified active postings from registered association partners',
                'ដំណឹងការងារសកម្មពីដៃគូចុះឈ្មោះផ្លូវការ',
                '条来自认证协会商户的在招职位',
              )}
            </p>
          </div>
          {/* Desktop Tab Bar + Notifications */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowNotifDrawer(true)}
              aria-label="Notifications"
              className="relative h-8 w-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {statusNotifications.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#EAB85E] text-[#17365D] text-[10px] font-bold flex items-center justify-center">
                  {statusNotifications.length}
                </span>
              )}
            </button>
            <div className="hidden md:flex items-center gap-1 bg-white/10 p-1 rounded-xl">
              {(
                [
                  {id: 'discover', label: pickLang(lang, 'Discover', 'ស្វែងរក', '发现'), Icon: Compass},
                  {id: 'map', label: pickLang(lang, 'Map', 'ផែនទី', '地图'), Icon: MapIcon},
                  {id: 'skills', label: pickLang(lang, 'Skill Test', 'ប្រឡងជំនាញ', '技能测试'), Icon: Award},
                  {id: 'chats', label: pickLang(lang, 'Chats', 'សារ', '消息'), Icon: MessageSquare},
                  {id: 'me', label: pickLang(lang, 'Me', 'ខ្ញុំ', '我的'), Icon: User},
                ] as const
              ).map(({id, label, Icon}) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`h-8 px-2.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    tab === id ? 'bg-[#EAB85E] text-[#17365D] font-semibold' : 'text-white hover:bg-white/15'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {feedbackBanner && (
        <div className="max-w-5xl mx-auto px-4 pt-3">
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-md px-4 py-2.5 text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            {feedbackBanner}
          </div>
        </div>
      )}

      <div className="max-w-5xl mx-auto p-4 space-y-5">
        {tab === 'discover' && (
          <div className="space-y-5">
            {/* Search Hero */}
            <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 space-y-3">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={lang === 'km' ? 'ស្វែងរកការងារ ឬឈ្មោះហាង...' : 'Search barista, cashier, waiter, shop...'}
                    className="w-full h-10 pl-9 pr-3 text-xs bg-[#F3F5F8] border border-[#E2E8F0] rounded-md focus:bg-white focus:outline-none focus:border-[#17365D]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setTab('discover')}
                  className="h-10 px-4 rounded-xl bg-[#0D8A7E] hover:bg-[#0A6F65] text-white text-xs font-semibold cursor-pointer"
                >
                  {pickLang(lang, 'Search', 'ស្វែងរក', '搜索')}
                </button>
              </div>
              {/* Job Categories (Horizontal scrollable pills with hidden scrollbar) */}
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-0.5">
                {JOB_CATEGORIES.map((jc) => (
                  <button
                    key={jc.id}
                    type="button"
                    onClick={() => {
                      setJobCatFilter(jc.id);
                      setCatFilter('all');
                      setShowSavedOnly(false);
                    }}
                    className={`px-3 py-1.5 rounded-full border text-[11px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                      jobCatFilter === jc.id
                        ? 'bg-[#0D8A7E] text-white border-[#0D8A7E]'
                        : 'border-[#0D8A7E]/25 bg-[#0D8A7E]/5 hover:bg-[#0D8A7E] hover:text-white text-[#0D8A7E]'
                    }`}
                  >
                    {pickLang(lang, jc.nameEn, jc.nameKm, jc.nameZh)}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
                {BUSINESS_CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setCatFilter(catFilter === c.id ? 'all' : c.id);
                      setJobCatFilter('all');
                      setShowSavedOnly(false);
                    }}
                    className={`px-2.5 py-1 rounded-full border text-[11px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      catFilter === c.id
                        ? 'bg-[#17365D] text-white border-[#17365D]'
                        : 'border-[#E2E8F0] bg-[#F8FAFB] hover:border-[#0D8A7E] text-[#1F2937]'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full" style={{backgroundColor: c.color}} />
                    {lang === 'km' ? c.nameKm : c.nameEn}
                  </button>
                ))}
              </div>
            </div>

            {/* District Shortcuts */}
            <section className="space-y-2">
              <h2 className="text-sm font-semibold text-[#17365D]">Browse by Phnom Penh District</h2>
              <div className="flex flex-wrap gap-1.5">
                {PHNOM_PENH_DISTRICTS.slice(0, 8).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setDistrictFilter(districtFilter === d.id ? 'all' : d.id);
                    }}
                    className={`px-2.5 py-1 rounded-md border text-[11px] font-medium cursor-pointer transition-colors ${
                      districtFilter === d.id
                        ? 'bg-[#17365D] text-white border-[#17365D]'
                        : 'bg-white border-[#E2E8F0] hover:bg-[#17365D] hover:text-white text-[#17365D]'
                    }`}
                  >
                    {lang === 'km' ? d.nameKm : d.nameEn}
                  </button>
                ))}
              </div>
            </section>

            {/* Quick Filtered Jobs Bar inside Discover */}
            <section className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <h2 className="text-sm font-semibold text-[#17365D]">
                  {pickLang(lang, 'All Open Jobs', 'ការងារកំពុងជ្រើសរើស', '在招职位')} ({filteredJobs.length})
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={empFilter}
                    onChange={(e) => setEmpFilter(e.target.value as EmploymentType | 'all')}
                    className="h-8 px-2 rounded-xl bg-white border border-[#E2E8F0] text-xs"
                  >
                    <option value="all">{pickLang(lang, 'All Types', 'គ្រប់ប្រភេទ', '全部类型')}</option>
                    {(Object.keys(EMPLOYMENT_TYPE_LABELS) as EmploymentType[]).map((k) => (
                      <option key={k} value={k}>{EMPLOYMENT_TYPE_LABELS[k][lang]}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setShowSavedOnly((v) => !v)}
                    className={`h-8 px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 border cursor-pointer ${
                      showSavedOnly
                        ? 'bg-rose-500 text-white border-rose-500'
                        : 'bg-white text-[#475569] border-[#E2E8F0]'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${showSavedOnly ? 'fill-white' : ''}`} />
                    {pickLang(lang, 'Saved', 'បានរក្សាទុក', '已收藏')} ({effectiveSavedIds.length})
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredJobs.map(renderJobCard)}
              </div>
            </section>

            {/* Popular Job Positions */}
            {popularPositions.length > 0 && (
              <section className="space-y-2">
                <h2 className="text-sm font-semibold text-[#17365D]">Popular Job Positions</h2>
                <div className="flex flex-wrap gap-1.5">
                  {popularPositions.map(([pos, count]) => (
                    <button
                      key={pos}
                      type="button"
                      onClick={() => setSearch(pos)}
                      className="px-2.5 py-1 rounded-md bg-white border border-[#E2E8F0] hover:border-[#C6A15B] text-[11px] font-medium text-[#1F2937] cursor-pointer tabular-nums"
                    >
                      {pos} <span className="text-[#64748B]">({count})</span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Nearby Jobs (only sorted when local browser location is enabled) */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#17365D]">Nearby Jobs</h2>
                <button
                  type="button"
                  onClick={handleRequestLocation}
                  className="text-xs font-medium text-[#244B75] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Navigation className="w-3.5 h-3.5" /> Near Me (Private)
                </button>
              </div>
              {locationNotice && (
                <div className="text-[11px] text-blue-900 bg-blue-50 border border-blue-200 rounded px-3 py-1.5">
                  {locationNotice}
                </div>
              )}
              {nearbyJobs.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {nearbyJobs.map(({job, km}) => (
                    <div key={job.id} className="space-y-1">
                      {renderJobCard(job)}
                      <div className="text-[10.5px] text-[#64748B] pl-1 tabular-nums">
                        ~{km.toFixed(1)} km away (computed locally)
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Recommended Jobs */}
            <section className="space-y-2.5">
              <h2 className="text-sm font-semibold text-[#17365D]">Recommended for You</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {recommendedJobs.map(renderJobCard)}
              </div>
            </section>

            {/* Popular Hiring Partners */}
            {popularHiringPartners.length > 0 && (
              <section className="space-y-2.5">
                <h2 className="text-sm font-semibold text-[#17365D]">
                  {pickLang(lang, 'Popular Hiring Partners', 'ដៃគូកំពុងជ្រើសរើសពេញនិយម', '热门招聘商户')}
                </h2>
                <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-1">
                  {popularHiringPartners.map(({partner: p, openCount, vacancies}) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setSearch(p.businessNameEn);
                        setShowSavedOnly(false);
                      }}
                      className="min-w-[200px] text-left bg-white border border-[#E6ECEF] hover:border-[#0D8A7E] rounded-[18px] p-3.5 shadow-sm shrink-0 cursor-pointer space-y-1.5"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-[#17365D] truncate">
                          {lang === 'km' ? p.businessNameKm : p.businessNameEn}
                        </span>
                        <ShieldCheck className="w-3.5 h-3.5 text-[#0D8A7E] shrink-0" />
                      </div>
                      <div className="text-[11px] text-[#64748B]">
                        {openCount} posts · <strong className="text-[#0D8A7E]">{vacancies} open</strong>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Recently Posted Jobs */}
            <section className="space-y-2.5">
              <h2 className="text-sm font-semibold text-[#17365D]">
                {pickLang(lang, 'Recently Posted Jobs', 'ដំណឹងការងារថ្មីៗ', '最新发布职位')}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {recentJobs.map(renderJobCard)}
              </div>
            </section>
          </div>
        )}

        {tab === 'discover' && (
          <div className="space-y-4 mt-4">
            <div className="bg-white border border-[#E2E8F0] rounded-lg p-3.5 grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Keyword or shop..."
                  className="w-full h-9 pl-8 pr-2.5 bg-[#F3F5F8] border border-[#E2E8F0] rounded-md"
                />
              </div>
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value as BusinessCategoryId | 'all')}
                className="h-9 px-2 bg-white border border-[#E2E8F0] rounded-md"
              >
                <option value="all">{t.map.allCategories}</option>
                {BUSINESS_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{lang === 'km' ? c.nameKm : c.nameEn}</option>
                ))}
              </select>
              <select
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value)}
                className="h-9 px-2 bg-white border border-[#E2E8F0] rounded-md"
              >
                <option value="all">{t.map.allDistricts}</option>
                {PHNOM_PENH_DISTRICTS.map((d) => (
                  <option key={d.id} value={d.id}>{lang === 'km' ? d.nameKm : d.nameEn}</option>
                ))}
              </select>
              <select
                value={empFilter}
                onChange={(e) => setEmpFilter(e.target.value as EmploymentType | 'all')}
                className="h-9 px-2 bg-white border border-[#E2E8F0] rounded-md"
              >
                <option value="all">All Employment Types</option>
                {(Object.keys(EMPLOYMENT_TYPE_LABELS) as EmploymentType[]).map((k) => (
                  <option key={k} value={k}>{EMPLOYMENT_TYPE_LABELS[k][lang]}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#64748B] font-medium">
                {filteredJobs.length} matching published vacancies
              </span>
              <div className="flex items-center gap-2">
                <select
                  value={jobCatFilter}
                  onChange={(e) => setJobCatFilter(e.target.value as JobCategoryId | 'all')}
                  className="h-8 px-2.5 rounded-xl bg-white border border-[#E2E8F0] text-xs"
                >
                  <option value="all">{pickLang(lang, 'All Roles', 'តួនាទីទាំងអស់', '全部职能')}</option>
                  {JOB_CATEGORIES.map((jc) => (
                    <option key={jc.id} value={jc.id}>
                      {pickLang(lang, jc.nameEn, jc.nameKm, jc.nameZh)}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setShowSavedOnly((v) => !v)}
                  className={`h-8 px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 border cursor-pointer ${
                    showSavedOnly
                      ? 'bg-rose-500 text-white border-rose-500'
                      : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-rose-300'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${showSavedOnly ? 'fill-white' : ''}`} />
                  {pickLang(lang, 'Saved', 'បានរក្សាទុក', '已收藏')} ({effectiveSavedIds.length})
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredJobs.map(renderJobCard)}
            </div>
          </div>
        )}

        {tab === 'map' && (
          <JobLocationMapView
            members={members}
            jobs={publishedJobs}
            testCenters={testCenters}
            skillAssessments={skillAssessments}
            testSchedules={testSchedules}
            lang={lang}
            t={t}
            compact
            selectedDistrictId={districtFilter === 'all' ? null : districtFilter}
            onSelectDistrictId={(id) => setDistrictFilter(id ?? 'all')}
            onOpenJob={(job) => setActiveJob(job)}
            onBookTestAtCenter={(center) => {
              setBookCenterId(center.id);
              const firstSkill = center.supportedAssessmentIds[0] ?? '';
              setBookAssessmentId(firstSkill);
              setBookStep(firstSkill ? 3 : 1);
              setSkillsSubTab('book');
              setTab('skills');
            }}
            userLocation={userLocation}
            onRequestUserLocation={handleRequestLocation}
            locationNotice={locationNotice}
          />
        )}

        {/* CHATS TAB (Honest Simulated Messaging + Applications quick view) */}
        {tab === 'chats' && (
          <div className="space-y-4">
            <div className="mp-card p-4 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#0D8A7E]" />
                <h2 className="text-sm font-semibold text-[#17365D]">
                  {pickLang(lang, 'Employer Chats & Application Inquiries', 'សារជាមួយហាង និងពាក្យស្នើសុំ', '商户沟通与申请动态')}
                </h2>
                <DemoDataBadge lang={lang} />
              </div>
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px]">
                {pickLang(
                  lang,
                  'Simulated preview only — real-time messaging requires a live backend WebSocket server. No live messages are transmitted.',
                  'គ្រាន់តែជាទិដ្ឋភាពសាកល្បងប៉ុណ្ណោះ — ការផ្ញើសារផ្ទាល់ត្រូវការម៉ាស៊ីនបម្រើ backend។',
                  '仅为前端演示视图 — 实时聊天需后端 WebSocket 支持。',
                )}
              </div>
            </div>
            <div className="mp-card divide-y divide-[#E2E8F0] overflow-hidden">
              {myApps.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#64748B]">
                  {pickLang(lang, 'Apply to a job to start an inquiry thread with a verified partner.', 'ដាក់ពាក្យការងារដើម្បីមើលសារ។', '申请职位后可在此查看沟通记录。')}
                </div>
              ) : (
                myApps.map((app) => {
                  const shop = memberById[app.partnerId];
                  return (
                    <div key={app.id} className="p-4 flex items-center justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <div className="font-semibold text-[#17365D] flex items-center gap-1.5">
                          <span className="truncate">{shop ? (lang === 'km' ? shop.businessNameKm : shop.businessNameEn) : app.partnerId}</span>
                          <ShieldCheck className="w-3.5 h-3.5 text-[#0D8A7E] shrink-0" />
                        </div>
                        <div className="text-[#475569] truncate">{app.appliedPosition} · Applied {app.appliedDate}</div>
                        {app.interviewDate && (
                          <div className="text-[11px] text-[#0D8A7E] font-medium mt-0.5">
                            Interview: {app.interviewDate}{app.interviewLocation ? ` · ${app.interviewLocation}` : ''}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <ApplicationStatusBadge status={app.status} lang={lang} />
                        {app.status !== 'withdrawn' && app.status !== 'accepted' && (
                          <button
                            type="button"
                            onClick={() => onWithdrawApplication(app.id)}
                            className="text-[10.5px] font-medium text-rose-600 hover:underline cursor-pointer"
                          >
                            Withdraw
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* SKILL TEST TAB: 5-Step Booking + Digital QR Pass + Bookings & Certificates */}
        {tab === 'skills' && (
          <div className="space-y-4">
            <div className="mp-card p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Award className="w-4 h-4 text-[#EAB85E]" />
                  <h2 className="text-sm font-semibold text-[#17365D]">
                    {pickLang(lang, 'Skill Test Centers & Certification', 'មជ្ឈមណ្ឌលប្រឡងជំនាញ និងវិញ្ញាបនបត្រ', '技能考评中心与认证')}
                  </h2>
                  <DemoDataBadge lang={lang} />
                </div>
                <p className="text-[11px] text-[#64748B] mt-0.5">
                  {pickLang(
                    lang,
                    'Book practical exams at Phnom Penh test centers, receive a unique QR booking pass, and earn verified certificates.',
                    'កក់ការប្រឡងអនុវត្តនៅសាខាភ្នំពេញ ទទួលប័ណ្ណ QR និងវិញ្ញាបនបត្រផ្លូវការ។',
                    '预约金边线下实操考评，生成唯一二维码通行证，审核通过后获发认证证书。',
                  )}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5 bg-[#F8FAFB] p-1 rounded-xl border border-[#E2E8F0] text-xs">
                {(
                  [
                    {id: 'book', label: pickLang(lang, 'Book a Test', 'កក់ប្រឡង', '预约考评')},
                    {id: 'upcoming', label: `${pickLang(lang, 'Upcoming', 'ជិតមកដល់', '待参加')} (${upcomingBookings.length})`},
                    {id: 'history', label: `${pickLang(lang, 'History', 'ប្រវត្តិ', '历史')} (${historyBookings.length})`},
                    {id: 'results', label: `${pickLang(lang, 'Results', 'លទ្ធផល', '成绩')} (${myResults.length})`},
                    {id: 'certs', label: `${pickLang(lang, 'Certificates', 'វិញ្ញាបនបត្រ', '证书')} (${myActiveCertificates.length})`},
                  ] as const
                ).map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setSkillsSubTab(sub.id)}
                    className={`h-8 px-3 rounded-lg font-semibold cursor-pointer whitespace-nowrap ${
                      skillsSubTab === sub.id ? 'bg-[#0D8A7E] text-white' : 'text-[#475569] hover:bg-white'
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>
            </div>

            {skillsSubTab === 'book' && (
              <div className="mp-card p-5 space-y-4 text-xs">
                {/* 5-step progress */}
                <div className="grid grid-cols-5 gap-2">
                  {[
                    pickLang(lang, '1. Skill', '១. ជំនាញ', '1. 技能'),
                    pickLang(lang, '2. Center', '២. សាខា', '2. 中心'),
                    pickLang(lang, '3. Slot', '៣. ម៉ោង', '3. 时段'),
                    pickLang(lang, '4. Confirm', '៤. បញ្ជាក់', '4. 确认'),
                    pickLang(lang, '5. QR Pass', '៥. ប័ណ្ណ QR', '5. 二维码'),
                  ].map((label, idx) => {
                    const stepNum = idx + 1;
                    const active = bookStep === stepNum;
                    const done = bookStep > stepNum;
                    return (
                      <div key={label} className="space-y-1">
                        <div className={`h-1.5 rounded-full ${done || active ? 'bg-[#0D8A7E]' : 'bg-[#E2E8F0]'}`} />
                        <div className={`text-[10.5px] font-semibold truncate ${active ? 'text-[#0D8A7E]' : 'text-[#64748B]'}`}>{label}</div>
                      </div>
                    );
                  })}
                </div>

                {bookError && (
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800">{bookError}</div>
                )}

                {bookStep === 1 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-[#17365D]">
                      {pickLang(lang, 'Step 1 — Select Skill Assessment', 'ជំហានទី១ — ជ្រើសរើសវិញ្ញាសា', '第1步 — 选择技能测评')}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {skillAssessments.filter((a) => a.active).map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => {
                            setBookAssessmentId(a.id);
                            setBookCenterId('');
                            setBookScheduleId('');
                            setBookError('');
                            setBookStep(2);
                          }}
                          className={`text-left p-4 rounded-2xl border transition-all cursor-pointer space-y-1.5 ${
                            bookAssessmentId === a.id
                              ? 'border-[#0D8A7E] bg-[#0D8A7E]/5 ring-1 ring-[#0D8A7E]'
                              : 'border-[#E6ECEF] bg-[#F8FAFB] hover:border-[#0D8A7E]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-white border border-[#E2E8F0] text-[#0D8A7E]">{a.code}</span>
                            <span className="text-[11px] font-bold text-[#7A5D23]">${a.feeUsd} · {a.durationMin}m</span>
                          </div>
                          <div className="text-sm font-semibold text-[#17365D]">{pickLang(lang, a.nameEn, a.nameKm, a.nameZh)}</div>
                          <div className="text-[11px] text-[#64748B] line-clamp-2">{pickLang(lang, a.descriptionEn, a.descriptionKm, a.descriptionZh)}</div>
                          <div className="text-[10.5px] font-medium text-[#0D8A7E]">Pass ≥ {a.passingScore}%</div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {bookStep === 2 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-[#17365D]">
                        {pickLang(lang, 'Step 2 — Select Test Center Branch', 'ជំហានទី២ — ជ្រើសរើសមជ្ឈមណ្ឌល', '第2步 — 选择考评中心')}
                      </h3>
                      <button type="button" onClick={() => setBookStep(1)} className="text-[#0D8A7E] font-semibold cursor-pointer">← Back</button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {testCenters
                        .filter((c) => c.active && (!bookAssessmentId || c.supportedAssessmentIds.includes(bookAssessmentId)))
                        .map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              setBookCenterId(c.id);
                              setBookScheduleId('');
                              setBookStep(3);
                            }}
                            className="text-left p-4 rounded-2xl border border-[#E6ECEF] bg-[#F8FAFB] hover:border-[#0D8A7E] cursor-pointer space-y-1.5"
                          >
                            <div className="flex items-center gap-2">
                              <Award className="w-4 h-4 text-[#EAB85E]" />
                              <span className="font-mono text-[10.5px] font-bold text-[#7A5D23]">{c.branchCode}</span>
                            </div>
                            <div className="text-sm font-semibold text-[#17365D]">{pickLang(lang, c.nameEn, c.nameKm, c.nameZh)}</div>
                            <div className="text-[11px] text-[#475569]">{pickLang(lang, c.addressEn, c.addressKm, c.addressZh)}</div>
                            <div className="text-[10.5px] text-[#64748B]">{c.openingHours} · {c.phone}</div>
                          </button>
                        ))}
                    </div>
                  </div>
                )}

                {bookStep === 3 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-[#17365D]">
                        {pickLang(lang, 'Step 3 — Select Date & Available Time Slot', 'ជំហានទី៣ — ជ្រើសរើសថ្ងៃ និងម៉ោង', '第3步 — 选择日期与时段')}
                      </h3>
                      <button type="button" onClick={() => setBookStep(2)} className="text-[#0D8A7E] font-semibold cursor-pointer">← Back</button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {testSchedules
                        .filter((s) => (!bookCenterId || s.centerId === bookCenterId) && (!bookAssessmentId || s.assessmentId === bookAssessmentId))
                        .map((s) => {
                          const left = Math.max(0, s.capacity - s.bookedCount);
                          const isFull = left === 0;
                          const assess = skillAssessments.find((a) => a.id === s.assessmentId);
                          return (
                            <button
                              key={s.id}
                              type="button"
                              disabled={isFull}
                              onClick={() => {
                                setBookScheduleId(s.id);
                                setBookAssessmentId(s.assessmentId);
                                setBookCenterId(s.centerId);
                                setBookStep(4);
                              }}
                              className={`text-left p-3.5 rounded-2xl border space-y-1 ${
                                isFull
                                  ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                                  : 'bg-[#F8FAFB] border-[#E6ECEF] hover:border-[#0D8A7E] cursor-pointer'
                              }`}
                            >
                              <div className="font-mono font-bold text-[#17365D] flex items-center gap-1.5">
                                <CalendarCheck className="w-3.5 h-3.5 text-[#0D8A7E]" />
                                {s.date}
                              </div>
                              <div className="text-[11px] font-medium">{s.startTime}–{s.endTime}</div>
                              <div className="text-[10.5px] text-[#64748B] truncate">{assess?.nameEn}</div>
                              <div className={`text-[10.5px] font-semibold ${isFull ? 'text-rose-500' : 'text-[#0D8A7E]'}`}>
                                {isFull ? 'FULL' : `${left} seat${left === 1 ? '' : 's'} left`}
                              </div>
                            </button>
                          );
                        })}
                    </div>
                  </div>
                )}

                {bookStep === 4 && (() => {
                  const selAssess = skillAssessments.find((a) => a.id === bookAssessmentId);
                  const selCenter = testCenters.find((c) => c.id === bookCenterId);
                  const selSched = testSchedules.find((s) => s.id === bookScheduleId);
                  return (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold text-[#17365D]">
                          {pickLang(lang, 'Step 4 — Confirm Candidate Information', 'ជំហានទី៤ — បញ្ជាក់ព័ត៌មានបេក្ខជន', '第4步 — 确认预约信息')}
                        </h3>
                        <button type="button" onClick={() => setBookStep(3)} className="text-[#0D8A7E] font-semibold cursor-pointer">← Back</button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-[#F8FAFB] border border-[#E6ECEF]">
                        <div><span className="text-[#64748B]">Candidate:</span> <strong>{profile.fullNameEn}</strong></div>
                        <div><span className="text-[#64748B]">Phone:</span> <strong>{profile.phone}</strong></div>
                        <div><span className="text-[#64748B]">Skill Test:</span> <strong>{selAssess?.nameEn}</strong></div>
                        <div><span className="text-[#64748B]">Branch:</span> <strong>{selCenter?.nameEn}</strong></div>
                        <div><span className="text-[#64748B]">Date & Time:</span> <strong className="font-mono">{selSched?.date} · {selSched?.startTime}–{selSched?.endTime}</strong></div>
                        <div><span className="text-[#64748B]">Fee:</span> <strong className="text-[#0D8A7E]">${selAssess?.feeUsd}</strong></div>
                      </div>
                      <label className="block space-y-1">
                        <span className="font-medium text-[#475569]">Notes for Test Center (optional)</span>
                        <input value={bookNotes} onChange={(e) => setBookNotes(e.target.value)} className="w-full h-9 px-3 rounded-xl border border-[#E2E8F0]" placeholder="Accessibility or language preference..." />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          if (!onBookTest || !bookScheduleId) return;
                          const res = onBookTest({
                            scheduleId: bookScheduleId,
                            candidateId: profile.id,
                            candidateName: profile.fullNameEn,
                            candidatePhone: profile.phone,
                            candidateEmail: profile.email,
                            notes: bookNotes.trim() || undefined,
                          });
                          if (!res.ok) {
                            setBookError(res.message);
                            return;
                          }
                          setBookError('');
                          if (res.booking) setActivePassBooking(res.booking);
                          setBookStep(5);
                        }}
                        className="h-10 px-6 rounded-xl bg-[#0D8A7E] hover:bg-[#0A6F65] text-white font-semibold cursor-pointer"
                      >
                        Confirm Booking & Generate QR Pass
                      </button>
                    </div>
                  );
                })()}

                {bookStep === 5 && activePassBooking && (() => {
                  const selAssess = skillAssessments.find((a) => a.id === activePassBooking.assessmentId);
                  const selCenter = testCenters.find((c) => c.id === activePassBooking.centerId);
                  const qrToken = tokenById[activePassBooking.qrTokenId];
                  return (
                    <div className="space-y-4">
                      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-medium inline-flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        Booking created! Present your Digital QR Booking Pass at the center reception desk.
                      </div>
                      <div className="max-w-md mx-auto bg-white rounded-[22px] border-2 border-[#0D8A7E]/40 shadow-lg overflow-hidden">
                        <div className="px-4 py-3 bg-[#0D8A7E] border-b-4 border-[#EAB85E] text-white flex items-center justify-between">
                          <div>
                            <div className="text-[10px] uppercase tracking-wider text-white/80">Digital QR Booking Pass</div>
                            <div className="font-mono font-bold text-sm">{activePassBooking.id}</div>
                          </div>
                          <BookingStatusBadge status={activePassBooking.status} lang={lang} />
                        </div>
                        <div className="p-5 flex flex-col items-center text-center space-y-3">
                          <QrCodeSvg value={qrToken?.token ?? activePassBooking.id} size={156} />
                          <div className="font-mono text-[11px] font-bold text-[#0D8A7E] bg-[#0D8A7E]/10 px-2.5 py-1 rounded-lg">
                            {qrToken?.token}
                          </div>
                          <div className="w-full text-left text-xs space-y-1.5 border-t border-[#E2E8F0] pt-3">
                            <div><strong>Candidate:</strong> {activePassBooking.candidateName}</div>
                            <div><strong>Assessment:</strong> {selAssess?.nameEn}</div>
                            <div><strong>Center:</strong> {selCenter?.nameEn}</div>
                            <div><strong>Address:</strong> {selCenter?.addressEn}</div>
                            <div><strong>Schedule:</strong> <span className="font-mono">{activePassBooking.date} · {activePassBooking.timeSlot}</span></div>
                            <div>
                              <strong>What to bring:</strong>{' '}
                              {selAssess?.whatToBring.join(', ') ?? 'National ID, Digital QR Pass'}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex justify-center gap-2">
                        <button type="button" onClick={() => setBookStep(1)} className="h-9 px-4 rounded-xl border border-[#E2E8F0] bg-white cursor-pointer">
                          Book Another Test
                        </button>
                        <button type="button" onClick={() => setSkillsSubTab('upcoming')} className="h-9 px-4 rounded-xl bg-[#17365D] text-white font-semibold cursor-pointer">
                          View My Bookings
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {skillsSubTab === 'upcoming' && (
              <div className="space-y-3">
                {upcomingBookings.length === 0 ? (
                  <div className="mp-card p-8 text-center text-xs text-[#64748B]">No upcoming test bookings yet.</div>
                ) : (
                  upcomingBookings.map((b) => {
                    const a = skillAssessments.find((x) => x.id === b.assessmentId);
                    const c = testCenters.find((x) => x.id === b.centerId);
                    return (
                      <div key={b.id} className="mp-card p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-[#17365D]">{b.id}</span>
                            <BookingStatusBadge status={b.status} lang={lang} />
                          </div>
                          <div className="text-sm font-semibold text-[#17365D]">{a ? pickLang(lang, a.nameEn, a.nameKm, a.nameZh) : b.assessmentId}</div>
                          <div className="text-[11px] text-[#64748B]">{c?.nameEn} · {b.date} · {b.timeSlot}</div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setActivePassBooking(b)}
                            className="h-8 px-3 rounded-xl bg-[#0D8A7E] text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <QrCode className="w-3.5 h-3.5" /> QR Pass
                          </button>
                          {(b.status === 'pending' || b.status === 'confirmed') && onRequestReschedule && (
                            <button
                              type="button"
                              onClick={() => {
                                setReschedTarget(b);
                                setReschedReason('');
                              }}
                              className="h-8 px-3 rounded-xl border border-[#E2E8F0] bg-white cursor-pointer"
                            >
                              Reschedule
                            </button>
                          )}
                          {(b.status === 'pending' || b.status === 'confirmed') && onCancelTestBooking && (
                            <button
                              type="button"
                              onClick={() => onCancelTestBooking(b.id)}
                              className="h-8 px-3 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 cursor-pointer"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {skillsSubTab === 'history' && (
              <div className="mp-card divide-y divide-[#E2E8F0] text-xs overflow-hidden">
                {historyBookings.length === 0 ? (
                  <div className="p-8 text-center text-[#64748B]">No past bookings yet.</div>
                ) : (
                  historyBookings.map((b) => {
                    const a = skillAssessments.find((x) => x.id === b.assessmentId);
                    const c = testCenters.find((x) => x.id === b.centerId);
                    return (
                      <div key={b.id} className="p-4 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-semibold text-[#17365D]">{a?.nameEn ?? b.assessmentId} · <span className="font-mono text-[10.5px]">{b.id}</span></div>
                          <div className="text-[11px] text-[#64748B]">{c?.nameEn} · {b.date} · {b.timeSlot}</div>
                        </div>
                        <BookingStatusBadge status={b.status} lang={lang} />
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {skillsSubTab === 'results' && (
              <div className="mp-card divide-y divide-[#E2E8F0] text-xs overflow-hidden">
                {myResults.length === 0 ? (
                  <div className="p-8 text-center text-[#64748B]">No assessment results submitted yet.</div>
                ) : (
                  myResults.map((r) => {
                    const a = skillAssessments.find((x) => x.id === r.assessmentId);
                    return (
                      <div key={r.id} className="p-4 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="font-semibold text-[#17365D]">{a?.nameEn ?? r.assessmentId}</div>
                          <div className="text-[11px] text-[#64748B]">Assessor: {r.assessorName} · {r.submittedAt}</div>
                          <div className="text-[11px] text-[#475569] mt-0.5">{r.evaluatorNotes}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#0D8A7E] tabular-nums">{r.totalScore}/100</span>
                          <OutcomeBadge outcome={r.outcome} lang={lang} />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {skillsSubTab === 'certs' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myActiveCertificates.length === 0 ? (
                  <div className="mp-card p-8 text-center text-xs text-[#64748B] md:col-span-2">
                    No active certificates earned yet. Only admin-approved passing results issue certificates.
                  </div>
                ) : (
                  myActiveCertificates.map((cert) => (
                    <div key={cert.id} className="mp-card p-5 space-y-3 text-xs border-l-4 border-l-[#EAB85E]">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-mono text-[10.5px] text-[#0D8A7E] font-bold">{cert.verificationCode}</div>
                          <h3 className="text-sm font-bold text-[#17365D] mt-0.5">
                            {pickLang(lang, cert.titleEn, cert.titleKm, cert.titleZh)}
                          </h3>
                        </div>
                        <CertificateStatusBadge status={cert.status} lang={lang} />
                      </div>
                      <div className="text-[11px] text-[#64748B]">
                        {cert.centerName} · Issued {cert.issueDate} · Score <strong className="text-[#0D8A7E]">{cert.score}%</strong>
                      </div>
                      <button
                        type="button"
                        onClick={() => setViewingCert(cert)}
                        className="h-8 px-3.5 rounded-xl bg-[#0D8A7E] text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        View & Share Certificate
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {tab === 'me' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onUpdateProfile(profileDraft);
              setProfileSavedToast(true);
              window.setTimeout(() => setProfileSavedToast(false), 3000);
            }}
            className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-4 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
              <div className="flex items-center gap-3">
                {profileDraft.photoUrl ? (
                  <img
                    src={profileDraft.photoUrl}
                    alt={profileDraft.fullNameEn}
                    className="w-12 h-12 rounded-full object-cover border border-[#E2E8F0]"
                  />
                ) : (
                  <div
                    className="w-12 h-12 rounded-full text-white font-bold flex items-center justify-center"
                    style={{backgroundColor: profileDraft.avatarColor}}
                  >
                    {profileDraft.avatarInitials}
                  </div>
                )}
                <div>
                  <h2 className="text-sm font-semibold text-[#17365D]">My Job Seeker Profile</h2>
                  <label className="text-[11px] font-medium text-[#244B75] hover:underline cursor-pointer">
                    Change photo (local preview)
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setProfileDraft({...profileDraft, photoUrl: URL.createObjectURL(file)});
                      }}
                    />
                  </label>
                </div>
              </div>
              {/* Explicit Consent Visibility Toggle */}
              <label className="inline-flex items-center gap-2 cursor-pointer px-3 py-1.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC]">
                <input
                  type="checkbox"
                  checked={profileDraft.isProfilePublic}
                  onChange={(e) =>
                    setProfileDraft({...profileDraft, isProfilePublic: e.target.checked})
                  }
                />
                {profileDraft.isProfilePublic ? (
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Lock className="w-4 h-4 text-slate-500" />
                )}
                <span className="font-medium text-[#1F2937]">
                  {profileDraft.isProfilePublic ? 'Visible in Directory' : 'Private (Hidden)'}
                </span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Full Name (English)</span>
                <input
                  value={profileDraft.fullNameEn}
                  onChange={(e) => setProfileDraft({...profileDraft, fullNameEn: e.target.value})}
                  className="w-full h-9 px-2.5 border border-[#E2E8F0] rounded-md"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Full Name (Khmer)</span>
                <input
                  value={profileDraft.fullNameKm}
                  onChange={(e) => setProfileDraft({...profileDraft, fullNameKm: e.target.value})}
                  className="w-full h-9 px-2.5 border border-[#E2E8F0] rounded-md"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Phone Number</span>
                <input
                  value={profileDraft.phone}
                  onChange={(e) => setProfileDraft({...profileDraft, phone: e.target.value})}
                  className="w-full h-9 px-2.5 border border-[#E2E8F0] rounded-md"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Availability</span>
                <input
                  value={profileDraft.availabilityEn}
                  onChange={(e) =>
                    setProfileDraft({...profileDraft, availabilityEn: e.target.value})
                  }
                  className="w-full h-9 px-2.5 border border-[#E2E8F0] rounded-md"
                  placeholder="e.g. Immediate, 2 weeks notice"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Desired Position</span>
                <input
                  value={profileDraft.desiredPositionEn}
                  onChange={(e) =>
                    setProfileDraft({...profileDraft, desiredPositionEn: e.target.value})
                  }
                  className="w-full h-9 px-2.5 border border-[#E2E8F0] rounded-md"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Education</span>
                <input
                  value={profileDraft.education}
                  onChange={(e) => setProfileDraft({...profileDraft, education: e.target.value})}
                  className="w-full h-9 px-2.5 border border-[#E2E8F0] rounded-md"
                />
              </label>
              <label className="sm:col-span-2 space-y-1">
                <span className="font-medium text-[#475569]">Skills (comma separated)</span>
                <input
                  value={profileDraft.skills.join(', ')}
                  onChange={(e) =>
                    setProfileDraft({
                      ...profileDraft,
                      skills: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="w-full h-9 px-2.5 border border-[#E2E8F0] rounded-md"
                />
              </label>
              <div className="sm:col-span-2 space-y-1.5">
                <span className="font-medium text-[#475569]">Preferred Phnom Penh Districts</span>
                <div className="flex flex-wrap gap-1.5">
                  {PHNOM_PENH_DISTRICTS.map((d) => {
                    const active = profileDraft.preferredDistrictIds.includes(d.id);
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => {
                          setProfileDraft({
                            ...profileDraft,
                            preferredDistrictIds: active
                              ? profileDraft.preferredDistrictIds.filter((id) => id !== d.id)
                              : [...profileDraft.preferredDistrictIds, d.id],
                          });
                        }}
                        className={`px-2 py-1 rounded border text-[11px] font-medium cursor-pointer ${
                          active
                            ? 'bg-[#17365D] text-white border-[#17365D]'
                            : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#17365D]'
                        }`}
                      >
                        {lang === 'km' ? d.nameKm : d.nameEn}
                      </button>
                    );
                  })}
                </div>
              </div>
              <label className="sm:col-span-2 space-y-1">
                <span className="font-medium text-[#475569]">Work Experience</span>
                <textarea
                  rows={2}
                  value={profileDraft.workExperienceSummary}
                  onChange={(e) =>
                    setProfileDraft({...profileDraft, workExperienceSummary: e.target.value})
                  }
                  className="w-full p-2.5 border border-[#E2E8F0] rounded-md"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">CV / Resume File</span>
                <div className="flex gap-2">
                  <input
                    value={profileDraft.cvFileName ?? ''}
                    onChange={(e) =>
                      setProfileDraft({
                        ...profileDraft,
                        cvFileName: e.target.value,
                        cvStatus: e.target.value.trim() ? 'uploaded' : 'missing',
                      })
                    }
                    className="w-full h-9 px-2.5 border border-[#E2E8F0] rounded-md"
                  />
                  <label className="h-9 px-3 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-slate-200/60 inline-flex items-center cursor-pointer whitespace-nowrap font-medium text-[#17365D]">
                    Select
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setProfileDraft({
                          ...profileDraft,
                          cvFileName: file.name,
                          cvStatus: 'uploaded',
                        });
                      }}
                    />
                  </label>
                </div>
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Expected Salary (Min–Max USD)</span>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={profileDraft.expectedSalaryMin}
                    onChange={(e) =>
                      setProfileDraft({
                        ...profileDraft,
                        expectedSalaryMin: Number(e.target.value),
                      })
                    }
                    className="w-full h-9 px-2.5 border border-[#E2E8F0] rounded-md"
                  />
                  <input
                    type="number"
                    value={profileDraft.expectedSalaryMax}
                    onChange={(e) =>
                      setProfileDraft({
                        ...profileDraft,
                        expectedSalaryMax: Number(e.target.value),
                      })
                    }
                    className="w-full h-9 px-2.5 border border-[#E2E8F0] rounded-md"
                  />
                </div>
              </label>
              <div className="sm:col-span-2 p-4 rounded-2xl bg-[#0D8A7E]/5 border border-[#0D8A7E]/25 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-[#17365D] inline-flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-[#EAB85E]" />
                    Verified Skill Badges ({myActiveCertificates.length})
                  </span>
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0D8A7E] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(profileDraft.autoAttachVerifiedCertificates)}
                      onChange={(e) =>
                        setProfileDraft({
                          ...profileDraft,
                          autoAttachVerifiedCertificates: e.target.checked,
                        })
                      }
                    />
                    Auto-attach verified certificates to job applications
                  </label>
                </div>
                {myActiveCertificates.length === 0 ? (
                  <p className="text-[11px] text-[#64748B]">No active certificates yet. Book a skill test to earn verified badges.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {myActiveCertificates.map((cert) => (
                      <button
                        key={cert.id}
                        type="button"
                        onClick={() => setViewingCert(cert)}
                        className="cursor-pointer"
                      >
                        <VerifiedSkillBadge label={cert.titleEn} score={cert.score} />
                      </button>
                    ))}
                  </div>
                )}
                <label className="inline-flex items-center gap-1.5 text-[11px] text-[#475569] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={profileDraft.shareScoresConsent !== false}
                    onChange={(e) =>
                      setProfileDraft({
                        ...profileDraft,
                        shareScoresConsent: e.target.checked,
                      })
                    }
                  />
                  Allow employers to view my numeric assessment scores on shared certificates
                </label>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0]">
              {profileSavedToast ? (
                <span className="text-emerald-700 font-medium">Profile saved & visibility synced!</span>
              ) : (
                <span className="text-[#64748B]">Frontend demo state · not persisted to backend</span>
              )}
              <button
                type="submit"
                className="h-9 px-4 rounded-md bg-[#17365D] hover:bg-[#244B75] text-white text-xs font-medium cursor-pointer"
              >
                Save Profile
              </button>
            </div>
          </form>
        )}
      </div>

      {/* 5-Tab Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#E2E8F0] grid grid-cols-5 h-14">
        {(
          [
            {id: 'discover', label: pickLang(lang, 'Discover', 'ស្វែងរក', '发现'), Icon: Compass},
            {id: 'map', label: pickLang(lang, 'Map', 'ផែនទី', '地图'), Icon: MapIcon},
            {id: 'skills', label: pickLang(lang, 'Skill Test', 'ជំនាញ', '技能测试'), Icon: Award},
            {id: 'chats', label: pickLang(lang, 'Chats', 'សារ', '消息'), Icon: MessageSquare},
            {id: 'me', label: pickLang(lang, 'Me', 'ខ្ញុំ', '我的'), Icon: User},
          ] as const
        ).map(({id, label, Icon}) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium cursor-pointer ${
              tab === id ? 'text-[#0D8A7E] font-semibold' : 'text-[#64748B]'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span className="truncate">{label}</span>
          </button>
        ))}
      </nav>

      {/* Job Details Modal */}
      {activeJob && !showApplyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-xl bg-white rounded-lg shadow-2xl overflow-hidden border border-[#E2E8F0] flex flex-col max-h-[90vh]">
            <div className="px-5 py-3.5 bg-[#17365D] border-b-2 border-[#C6A15B] text-white flex items-start justify-between gap-2 shrink-0">
              <div>
                <div className="text-[11px] text-[#E5C98B] font-medium">
                  {memberById[activeJob.partnerId]?.businessNameEn ?? activeJob.partnerId}
                </div>
                <h3 className="text-base font-semibold">
                  {lang === 'km' ? activeJob.titleKm : activeJob.titleEn}
                </h3>
              </div>
              <button type="button" onClick={() => setActiveJob(null)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto gov-scroll space-y-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <CategoryTag category={activeJob.businessCategory} lang={lang} />
                <span className="font-bold text-emerald-700">
                  {formatSalaryRange(activeJob.salaryMin, activeJob.salaryMax, activeJob.salaryType, lang)}
                </span>
                <span className="text-[#64748B]">{EMPLOYMENT_TYPE_LABELS[activeJob.employmentType][lang]}</span>
              </div>
              <p className="text-[#334155] leading-relaxed">
                {lang === 'km' ? activeJob.descriptionKm : activeJob.descriptionEn}
              </p>
              <div className="grid grid-cols-2 gap-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded p-3">
                <div><span className="text-[#64748B]">Working Hours:</span> <strong>{activeJob.workingHours}</strong></div>
                <div><span className="text-[#64748B]">Deadline:</span> <strong className="font-mono">{activeJob.expiryDate}</strong></div>
                <div><span className="text-[#64748B]">Vacancies:</span> <strong>{Math.max(0, activeJob.staffRequired - activeJob.hiredCount)}</strong></div>
                <div><span className="text-[#64748B]">Experience:</span> <strong>{activeJob.experienceRequired}</strong></div>
                <div className="col-span-2"><span className="text-[#64748B]">Education:</span> <strong>{activeJob.educationRequired}</strong></div>
              </div>
              <div>
                <div className="font-semibold text-[#17365D] mb-1">Responsibilities</div>
                <ul className="list-disc pl-4 space-y-1 text-[#475569]">
                  {activeJob.responsibilities.map((r) => <li key={r}>{r}</li>)}
                </ul>
              </div>
              <div>
                <div className="font-semibold text-[#17365D] mb-1">Required Skills & Requirements</div>
                <div className="flex flex-wrap gap-1.5">
                  {activeJob.requiredSkills.map((sk) => (
                    <span key={sk} className="px-2 py-0.5 rounded bg-[#F3F5F8] text-[#334155] border border-[#E2E8F0] text-[11px]">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <div className="font-semibold text-[#17365D] mb-1">Benefits</div>
                <div className="flex flex-wrap gap-1.5">
                  {activeJob.benefits.map((b) => (
                    <span key={b} className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px]">
                      {b}
                    </span>
                  ))}
                </div>
              </div>
              <div className="text-[#475569] inline-flex items-center gap-1.5 pt-1">
                <MapPin className="w-3.5 h-3.5 text-[#C6A15B]" />
                {lang === 'km' ? activeJob.addressKm : activeJob.addressEn}
              </div>
            </div>
            <div className="px-5 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleSave(activeJob.id)}
                  className={`h-9 px-3 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                    effectiveSavedIds.includes(activeJob.id)
                      ? 'bg-rose-50 border-rose-200 text-rose-600'
                      : 'bg-white border-[#E2E8F0] text-[#475569]'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${effectiveSavedIds.includes(activeJob.id) ? 'fill-rose-500' : ''}`} />
                  {effectiveSavedIds.includes(activeJob.id) ? 'Saved' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowChatPreview(true)}
                  className="h-9 px-3 rounded-xl border border-[#0D8A7E]/40 bg-[#0D8A7E]/5 text-[#0D8A7E] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Chat
                </button>
              </div>
              {appliedJobIds.has(activeJob.id) ? (
                <span className="h-9 px-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Already Applied
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setCvName(profile.cvFileName ?? 'My_Resume.pdf');
                    setAttachCertIds(
                      profile.autoAttachVerifiedCertificates
                        ? myActiveCertificates.map((c) => c.id)
                        : [],
                    );
                    setShareScoresOnApply(profile.shareScoresConsent !== false);
                    setShowApplyModal(true);
                  }}
                  className="h-9 px-5 rounded-xl bg-[#0D8A7E] hover:bg-[#0A6F65] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Briefcase className="w-3.5 h-3.5" /> Apply Now
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Apply Modal */}
      {activeJob && showApplyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleConfirmApply}
            className="w-full max-w-md bg-white rounded-lg shadow-2xl overflow-hidden border border-[#E2E8F0]"
          >
            <div className="px-5 py-3.5 bg-[#17365D] border-b-2 border-[#C6A15B] text-white flex items-center justify-between">
              <h3 className="text-sm font-semibold">Apply · {activeJob.titleEn}</h3>
              <button type="button" onClick={() => setShowApplyModal(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded space-y-1">
                <div className="font-semibold text-[#17365D]">{profile.fullNameEn}</div>
                <div className="text-[#64748B]">{profile.phone} · {profile.email}</div>
              </div>
              <label className="block space-y-1">
                <span className="font-medium text-[#475569] inline-flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5" /> Attached CV / Resume
                </span>
                <input
                  required
                  value={cvName}
                  onChange={(e) => setCvName(e.target.value)}
                  className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-medium text-[#475569]">Short Cover Note</span>
                <textarea
                  rows={3}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  className="w-full p-2 border border-[#E2E8F0] rounded"
                  placeholder="Share your availability and relevant experience..."
                />
              </label>
              {myActiveCertificates.length > 0 && (
                <div className="p-3 rounded-xl bg-[#0D8A7E]/5 border border-[#0D8A7E]/25 space-y-2">
                  <div className="font-semibold text-[#0D8A7E] inline-flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-[#EAB85E]" />
                    Attach Verified Certificates (Optional)
                  </div>
                  {myActiveCertificates.map((cert) => {
                    const checked = attachCertIds.includes(cert.id);
                    return (
                      <label key={cert.id} className="flex items-center gap-2 cursor-pointer text-[11px]">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setAttachCertIds((prev) =>
                              e.target.checked ? [...prev, cert.id] : prev.filter((id) => id !== cert.id),
                            )
                          }
                        />
                        <span className="font-medium text-[#17365D]">{cert.titleEn}</span>
                        <span className="font-mono text-[#64748B]">({cert.score}%)</span>
                      </label>
                    );
                  })}
                  <label className="flex items-center gap-2 cursor-pointer text-[11px] text-[#475569] pt-1 border-t border-[#0D8A7E]/15">
                    <input
                      type="checkbox"
                      checked={shareScoresOnApply}
                      onChange={(e) => setShareScoresOnApply(e.target.checked)}
                    />
                    Share numeric assessment score with this employer
                  </label>
                </div>
              )}
            </div>
            <div className="px-5 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowApplyModal(false)}
                className="h-8 px-3 rounded border border-[#E2E8F0] bg-white text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-8 px-4 rounded bg-[#17365D] hover:bg-[#244B75] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" /> Submit Application
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Simulated Chat with Employer Modal */}
      {showChatPreview && activeJob && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-sm bg-white rounded-[22px] shadow-2xl border border-[#E2E8F0] overflow-hidden">
            <div className="px-4 py-3 bg-[#0D8A7E] text-white flex items-center justify-between">
              <span className="text-sm font-semibold">
                {memberById[activeJob.partnerId]?.businessNameEn ?? 'Employer'}
              </span>
              <button type="button" onClick={() => setShowChatPreview(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
                <strong>Simulated Preview:</strong> Direct messaging between candidates and shops requires a real backend service (WebSocket/API). No live message is sent.
              </div>
              <div className="text-[#475569]">
                For inquiries about <strong>{activeJob.titleEn}</strong>, listed demo contact: {activeJob.contactPhone}
              </div>
              <button
                type="button"
                onClick={() => setShowChatPreview(false)}
                className="w-full h-9 rounded-xl bg-[#0D8A7E] text-white font-semibold cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Application Status Notifications Drawer */}
      {showNotifDrawer && (
        <div className="fixed inset-0 z-[60] flex justify-end bg-slate-900/40">
          <div className="w-full max-w-sm bg-white h-full shadow-2xl flex flex-col">
            <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#17365D]">
                {pickLang(lang, 'Application Updates', 'ការជូនដំណឹងពាក្យ', '申请状态通知')}
              </h3>
              <button type="button" onClick={() => setShowNotifDrawer(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 divide-y divide-[#E2E8F0] text-xs">
              {statusNotifications.length === 0 ? (
                <p className="text-[#64748B] py-8 text-center">No status updates yet.</p>
              ) : (
                statusNotifications.map((n) => (
                  <div key={n.id} className="py-3 space-y-0.5">
                    <div className="font-semibold text-[#17365D] capitalize">{n.status}</div>
                    <div className="text-[#475569]">{n.position} · {n.shopName}</div>
                    <div className="text-[10.5px] font-mono text-[#64748B]">{n.date}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* QR Pass Preview Modal (from Upcoming tab) */}
      {activePassBooking && skillsSubTab !== 'book' && (() => {
        const selAssess = skillAssessments.find((a) => a.id === activePassBooking.assessmentId);
        const selCenter = testCenters.find((c) => c.id === activePassBooking.centerId);
        const qrToken = tokenById[activePassBooking.qrTokenId];
        return (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/55 p-4">
            <div className="w-full max-w-sm bg-white rounded-[22px] shadow-2xl border border-[#E2E8F0] overflow-hidden">
              <div className="px-4 py-3 bg-[#0D8A7E] border-b-4 border-[#EAB85E] text-white flex items-center justify-between">
                <span className="font-mono font-bold text-sm">{activePassBooking.id}</span>
                <button type="button" onClick={() => setActivePassBooking(null)} className="cursor-pointer"><X className="w-4 h-4" /></button>
              </div>
              <div className="p-5 flex flex-col items-center text-center space-y-2.5 text-xs">
                <QrCodeSvg value={qrToken?.token ?? activePassBooking.id} size={160} />
                <div className="font-mono text-[11px] font-bold text-[#0D8A7E]">{qrToken?.token}</div>
                <div className="font-semibold text-[#17365D]">{selAssess?.nameEn}</div>
                <div className="text-[#475569]">{selCenter?.nameEn}</div>
                <div className="font-mono text-[#64748B]">{activePassBooking.date} · {activePassBooking.timeSlot}</div>
                <BookingStatusBadge status={activePassBooking.status} lang={lang} />
              </div>
            </div>
          </div>
        );
      })()}

      {/* Reschedule Request Modal */}
      {reschedTarget && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-sm bg-white rounded-[22px] shadow-2xl border border-[#E2E8F0] p-5 space-y-3 text-xs">
            <h3 className="text-sm font-semibold text-[#17365D]">Request Reschedule · {reschedTarget.id}</h3>
            <input type="date" value={reschedDate} onChange={(e) => setReschedDate(e.target.value)} className="w-full h-9 px-2.5 rounded-xl border border-[#E2E8F0]" />
            <input value={reschedSlot} onChange={(e) => setReschedSlot(e.target.value)} className="w-full h-9 px-2.5 rounded-xl border border-[#E2E8F0]" placeholder="09:00–10:00" />
            <textarea rows={2} value={reschedReason} onChange={(e) => setReschedReason(e.target.value)} className="w-full p-2.5 rounded-xl border border-[#E2E8F0]" placeholder="Reason..." />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setReschedTarget(null)} className="h-8 px-3 rounded-xl border border-[#E2E8F0] cursor-pointer">Cancel</button>
              <button
                type="button"
                onClick={() => {
                  onRequestReschedule?.(reschedTarget.id, reschedDate, reschedSlot, reschedReason || 'Candidate requested new date');
                  setReschedTarget(null);
                  setFeedbackBanner('Reschedule request sent to the test center.');
                  window.setTimeout(() => setFeedbackBanner(null), 4000);
                }}
                className="h-8 px-4 rounded-xl bg-[#0D8A7E] text-white font-semibold cursor-pointer"
              >
                Send Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Earned Certificate Modal */}
      {viewingCert && (
        <CertificateCardModal
          certificate={viewingCert}
          lang={lang}
          showScore
          onClose={() => setViewingCert(null)}
        />
      )}
    </div>
  );
};
