import React, {useMemo, useState} from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Archive,
  ArchiveRestore,
  Briefcase,
  Building2,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  Edit3,
  Eye,
  FileText,
  Lock,
  PauseCircle,
  PlayCircle,
  Plus,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import {
  BUSINESS_CATEGORIES,
  CATEGORY_BY_ID,
  DISTRICT_BY_ID,
  PHNOM_PENH_DISTRICTS,
} from '../data/cambodiaLocations';
import type {Translations} from '../data/i18n';
import type {
  BusinessCategoryId,
  Language,
  NavPageId,
  PartnerMember,
} from '../types/apmp';
import type {
  ApplicationStatus,
  EmploymentType,
  JobApplication,
  JobCategoryId,
  JobPost,
  JobSeekerProfile,
  JobStatus,
  RecruitmentActivity,
  StaffRequest,
} from '../types/recruitment';
import {CategoryTag} from './CategoryBadge';
import {
  APPLICATION_STATUS_LABELS,
  ApplicationStatusBadge,
  DemoDataBadge,
  EMPLOYMENT_TYPE_LABELS,
  formatSalaryRange,
  JOB_CATEGORIES,
  JOB_CATEGORY_BY_ID,
  JOB_STATUS_LABELS,
  JobStatusBadge,
  pickLang,
  StaffRequestStatusBadge,
  UrgencyBadge,
} from './RecruitmentBadges';

function maskPhone(phone: string): string {
  const digits = phone.replace(/\s+/g, '');
  if (digits.length < 6) return '*** ***';
  return `${digits.slice(0, 3)} *** ${digits.slice(-2)}`;
}

function maskEmail(email: string): string {
  const [user, domain] = email.split('@');
  if (!domain) return '***';
  return `${user.slice(0, 2)}***@${domain}`;
}

function downloadCsv(filename: string, rows: string[][]) {
  const content = rows
    .map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([content], {type: 'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/* -------------------------------------------------------------------------- */
/*  1. Job Overview Dashboard                                                 */
/* -------------------------------------------------------------------------- */
export const JobOverviewView: React.FC<{
  members: PartnerMember[];
  jobs: JobPost[];
  staffRequests: StaffRequest[];
  applications: JobApplication[];
  activities: RecruitmentActivity[];
  lang: Language;
  onNavigate: (page: NavPageId) => void;
}> = ({members, jobs, staffRequests, applications, activities, lang, onNavigate}) => {
  const memberById = useMemo(
    () => Object.fromEntries(members.map((m) => [m.id, m])),
    [members],
  );

  const [filterDistrict, setFilterDistrict] = useState('all');
  const [filterCategory, setFilterCategory] = useState<BusinessCategoryId | 'all'>('all');

  const filteredJobs = useMemo(
    () =>
      jobs.filter((j) => {
        if (filterDistrict !== 'all' && j.districtId !== filterDistrict) return false;
        if (filterCategory !== 'all' && j.businessCategory !== filterCategory) return false;
        return true;
      }),
    [jobs, filterDistrict, filterCategory],
  );
  const filteredJobIds = useMemo(() => new Set(filteredJobs.map((j) => j.id)), [filteredJobs]);
  const filteredReqs = useMemo(
    () =>
      staffRequests.filter((r) => {
        if (filterDistrict !== 'all' && r.districtId !== filterDistrict) return false;
        if (filterCategory !== 'all' && r.businessCategory !== filterCategory) return false;
        return true;
      }),
    [staffRequests, filterDistrict, filterCategory],
  );
  const filteredApps = useMemo(
    () =>
      filterDistrict === 'all' && filterCategory === 'all'
        ? applications
        : applications.filter((a) => filteredJobIds.has(a.jobId)),
    [applications, filteredJobIds, filterDistrict, filterCategory],
  );

  const stats = useMemo(() => {
    const activeVacancies = filteredJobs
      .filter((j) => !j.archived && j.status === 'published')
      .reduce((sum, j) => sum + Math.max(0, j.staffRequired - j.hiredCount), 0);
    const pendingApprovals = filteredJobs.filter(
      (j) => !j.archived && j.status === 'pending_approval',
    ).length;
    const partnersHiring = new Set(
      filteredJobs.filter((j) => !j.archived && j.status === 'published').map((j) => j.partnerId),
    ).size;
    const totalRequested = filteredReqs.reduce((sum, r) => sum + r.staffRequired, 0);
    const interviews = filteredApps.filter((a) => a.status === 'interview_scheduled').length;
    const hired = filteredApps.filter((a) => a.status === 'accepted').length;

    const byBizCat = BUSINESS_CATEGORIES.map((c) => ({
      name: lang === 'km' ? c.nameKm : c.nameEn,
      count: filteredJobs.filter((j) => j.businessCategory === c.id).length,
      color: c.color,
    }));

    const byDistrict = PHNOM_PENH_DISTRICTS.map((d) => ({
      name: lang === 'km' ? d.nameKm : d.nameEn,
      count: filteredJobs.filter((j) => j.districtId === d.id).length,
    }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const statusColors: Record<ApplicationStatus, string> = {
      new: '#3277D5',
      reviewing: '#E68B2E',
      shortlisted: '#8753C5',
      interview_scheduled: '#17365D',
      accepted: '#279B68',
      rejected: '#DC4444',
      withdrawn: '#94A3B8',
    };

    const appStatusData = (Object.keys(APPLICATION_STATUS_LABELS) as ApplicationStatus[]).map(
      (s) => ({
        name: APPLICATION_STATUS_LABELS[s][lang],
        value: filteredApps.filter((a) => a.status === s).length,
        color: statusColors[s],
      }),
    );

    const posCounts: Record<string, number> = {};
    for (const r of filteredReqs) {
      const key = lang === 'km' ? r.positionKm : r.positionEn;
      posCounts[key] = (posCounts[key] ?? 0) + r.staffRequired;
    }
    const topPositions = Object.entries(posCounts)
      .map(([name, count]) => ({name, count}))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    return {
      totalJobs: filteredJobs.length,
      activeVacancies,
      pendingApprovals,
      partnersHiring,
      totalRequested,
      totalApplicants: filteredApps.length,
      interviews,
      hired,
      byBizCat,
      byDistrict,
      appStatusData,
      topPositions,
    };
  }, [filteredJobs, filteredReqs, filteredApps, lang]);

  const kpis = [
    {label: pickLang(lang, 'Total Job Posts', 'ការងារសរុប', '职位总数'), value: stats.totalJobs, Icon: Briefcase, color: '#17365D'},
    {label: pickLang(lang, 'Active Vacancies', 'មុខតំណែងទំនេរសកម្ម', '在招空缺'), value: stats.activeVacancies, Icon: CheckCircle2, color: '#0D8A7E'},
    {label: pickLang(lang, 'Partners Hiring', 'ដៃគូកំពុងជ្រើសរើស', '在招商户'), value: stats.partnersHiring, Icon: Building2, color: '#244B75'},
    {label: pickLang(lang, 'Pending Approvals', 'រង់ចាំអនុម័ត', '待审核职位'), value: stats.pendingApprovals, Icon: Clock, color: '#EAB85E'},
    {label: pickLang(lang, 'Staff Requested', 'បុគ្គលិកត្រូវការសរុប', '用人需求'), value: stats.totalRequested, Icon: ClipboardList, color: '#244B75'},
    {label: pickLang(lang, 'Total Applicants', 'អ្នកដាក់ពាក្យសរុប', '求职申请'), value: stats.totalApplicants, Icon: Users, color: '#3277D5'},
    {label: pickLang(lang, 'Interviews Scheduled', 'បានណាត់សម្ភាសន៍', '已安排面试'), value: stats.interviews, Icon: CalendarClock, color: '#8753C5'},
    {label: pickLang(lang, 'Successfully Hired', 'បានជ្រើសរើសជោគជ័យ', '成功录用'), value: stats.hired, Icon: UserCheck, color: '#279B68'},
  ];

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-[1600px] mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-semibold text-[#17365D]">
              {pickLang(
                lang,
                'Job & Staff Recruitment Overview',
                'ទិដ្ឋភាពទូទៅការជ្រើសរើសបុគ្គលិក',
                '招聘与人员需求概览',
              )}
            </h1>
            <DemoDataBadge lang={lang} />
          </div>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            {pickLang(
              lang,
              'Live recruitment analytics across registered Phnom Penh partner businesses.',
              'ស្ថិតិដំណឹងជ្រើសរើសបុគ្គលិក និងបណ្តាញដៃគូទូទាំងរាជធានីភ្នំពេញ',
              '覆盖金边注册商户的实时招聘统计分析。',
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filterDistrict}
            onChange={(e) => setFilterDistrict(e.target.value)}
            className="h-9 px-2.5 rounded-xl border border-[#E2E8F0] bg-white text-xs"
          >
            <option value="all">{pickLang(lang, 'All 14 Districts', 'ខណ្ឌទាំង ១៤', '全部14区')}</option>
            {PHNOM_PENH_DISTRICTS.map((d) => (
              <option key={d.id} value={d.id}>
                {lang === 'km' ? d.nameKm : d.nameEn}
              </option>
            ))}
          </select>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value as BusinessCategoryId | 'all')}
            className="h-9 px-2.5 rounded-xl border border-[#E2E8F0] bg-white text-xs"
          >
            <option value="all">{pickLang(lang, 'All Categories', 'ប្រភេទទាំងអស់', '全部分类')}</option>
            {BUSINESS_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {lang === 'km' ? c.nameKm : c.nameEn}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => onNavigate('job-posts')}
            className="h-9 px-3.5 rounded-xl border border-[#0D8A7E] text-[#0D8A7E] hover:bg-[#0D8A7E] hover:text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            {pickLang(lang, 'Manage Jobs', 'គ្រប់គ្រងការងារ', '管理职位')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('job-map')}
            className="h-9 px-3.5 rounded-xl bg-[#0D8A7E] hover:bg-[#0A6F65] text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            {pickLang(lang, 'Job Map', 'ផែនទីការងារ', '职位地图')}
          </button>
        </div>
      </div>

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        {kpis.map(({label, value, Icon, color}) => (
          <div key={label} className="bg-white border border-[#E2E8F0] rounded-[18px] p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#64748B] truncate">{label}</span>
              <span
                className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                style={{backgroundColor: `${color}15`}}
              >
                <Icon className="w-4 h-4" style={{color}} />
              </span>
            </div>
            <div className="mt-2.5 text-2xl font-bold text-[#1F2937] tabular-nums">
              {value.toLocaleString()}
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <section className="bg-white border border-[#E2E8F0] rounded-lg p-5">
          <h2 className="text-sm font-semibold text-[#17365D] mb-4">
            {lang === 'km' ? 'ដំណឹងការងារតាមប្រភេទអាជីវកម្ម' : 'Job Posts by Business Category'}
          </h2>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.byBizCat} margin={{top: 4, right: 12, left: -18, bottom: 16}}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{fontSize: 11, fill: '#475569'}} />
                <YAxis tick={{fontSize: 11, fill: '#64748B'}} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} barSize={28}>
                  {stats.byBizCat.map((e) => (
                    <Cell key={e.name} fill={e.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white border border-[#E2E8F0] rounded-lg p-5">
          <h2 className="text-sm font-semibold text-[#17365D] mb-4">
            {lang === 'km' ? 'ដំណឹងការងារតាមខណ្ឌ (Top 10)' : 'Job Posts by District (Top 10)'}
          </h2>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.byDistrict} layout="vertical" margin={{top: 0, right: 16, left: 8, bottom: 0}}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" tick={{fontSize: 10.5, fill: '#64748B'}} allowDecimals={false} />
                <YAxis type="category" dataKey="name" width={108} tick={{fontSize: 10.5, fill: '#1F2937'}} />
                <Tooltip />
                <Bar dataKey="count" fill="#244B75" radius={[0, 3, 3, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white border border-[#E2E8F0] rounded-lg p-5">
          <h2 className="text-sm font-semibold text-[#17365D] mb-4">
            {lang === 'km' ? 'ស្ថានភាពអ្នកដាក់ពាក្យ' : 'Applicant Status Distribution'}
          </h2>
          <div className="h-[175px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.appStatusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={44}
                  outerRadius={70}
                  paddingAngle={2}
                >
                  {stats.appStatusData.map((e) => (
                    <Cell key={e.name} fill={e.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 mt-2 text-[11px] tabular-nums">
            {stats.appStatusData.map((e) => (
              <div key={e.name} className="flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1.5 min-w-0">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{backgroundColor: e.color}} />
                  <span className="truncate text-[#475569]">{e.name}</span>
                </span>
                <span className="font-semibold text-[#17365D]">{e.value}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom 2x2 Grid: Most Requested Positions, Recent Jobs, Recent Applications, Activity Timeline */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <section className="bg-white border border-[#E2E8F0] rounded-lg p-5">
          <h2 className="text-sm font-semibold text-[#17365D] mb-3">
            {lang === 'km' ? 'តួនាទីដែលត្រូវការច្រើនជាងគេ' : 'Most Requested Positions'}
          </h2>
          <div className="space-y-2.5 text-xs">
            {stats.topPositions.map((pos) => {
              const max = Math.max(1, stats.topPositions[0]?.count ?? 1);
              return (
                <div key={pos.name} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-[#1F2937] truncate">{pos.name}</span>
                    <span className="font-bold text-[#17365D] tabular-nums">{pos.count}</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#E2E8F0] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#C6A15B]"
                      style={{width: `${Math.round((pos.count / max) * 100)}%`}}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#17365D]">
              {lang === 'km' ? 'ដំណឹងការងារថ្មីៗ' : 'Recent Job Posts'}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('job-posts')}
              className="text-xs font-medium text-[#244B75] hover:underline cursor-pointer"
            >
              {lang === 'km' ? 'មើលទាំងអស់' : 'View all'}
            </button>
          </div>
          <ul className="divide-y divide-[#E2E8F0]">
            {jobs.filter((j) => !j.archived).slice(0, 5).map((j) => {
              const partner = memberById[j.partnerId];
              return (
                <li key={j.id} className="px-5 py-3 flex items-start justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#17365D] truncate">
                      {lang === 'km' ? j.titleKm : j.titleEn}
                    </div>
                    <div className="text-[#64748B] truncate mt-0.5">
                      {partner
                        ? lang === 'km'
                          ? partner.businessNameKm
                          : partner.businessNameEn
                        : j.partnerId}
                    </div>
                  </div>
                  <JobStatusBadge status={j.status} lang={lang} />
                </li>
              );
            })}
          </ul>
        </section>

        <section className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#17365D]">
              {lang === 'km' ? 'ពាក្យស្នើសុំថ្មីៗ' : 'Recent Applications'}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('applicants')}
              className="text-xs font-medium text-[#244B75] hover:underline cursor-pointer"
            >
              {lang === 'km' ? 'មើលទាំងអស់' : 'View all'}
            </button>
          </div>
          <ul className="divide-y divide-[#E2E8F0]">
            {applications.slice(0, 5).map((app) => {
              const partner = memberById[app.partnerId];
              return (
                <li key={app.id} className="px-5 py-3 flex items-start justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#1F2937] truncate">
                      {app.applicantName}
                    </div>
                    <div className="text-[#64748B] truncate mt-0.5">
                      {app.appliedPosition} ·{' '}
                      {partner
                        ? lang === 'km'
                          ? partner.businessNameKm
                          : partner.businessNameEn
                        : app.partnerId}
                    </div>
                  </div>
                  <ApplicationStatusBadge status={app.status} lang={lang} />
                </li>
              );
            })}
          </ul>
        </section>

        <section className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E2E8F0]">
            <h2 className="text-sm font-semibold text-[#17365D]">
              {lang === 'km' ? 'សកម្មភាពជ្រើសរើសថ្មីៗ' : 'Recruitment Activity Timeline'}
            </h2>
          </div>
          <ul className="divide-y divide-[#E2E8F0]">
            {activities.slice(0, 5).map((act) => (
              <li key={act.id} className="px-5 py-3 text-xs">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold text-[#1F2937]">
                    {lang === 'km' ? act.actionKm : act.actionEn}
                  </span>
                  <span className="text-[10.5px] font-mono text-[#64748B] shrink-0">
                    {act.timestamp.slice(5)}
                  </span>
                </div>
                <p className="text-[#64748B] mt-0.5 truncate">
                  {act.targetName} · {act.actor}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  2. Job Posts Management                                                   */
/* -------------------------------------------------------------------------- */
export const JobPostsView: React.FC<{
  members: PartnerMember[];
  jobs: JobPost[];
  applications: JobApplication[];
  lang: Language;
  t: Translations;
  onUpdateJobStatus: (jobId: string, status: JobStatus, reason?: string) => void;
  onToggleArchiveJob?: (jobId: string) => void;
  onCreateJob?: (jobData: Omit<JobPost, 'id' | 'isDemoData'>) => void;
  onEditJob?: (jobId: string, patch: Partial<JobPost>) => void;
}> = ({
  members,
  jobs,
  applications,
  lang,
  t,
  onUpdateJobStatus,
  onToggleArchiveJob,
  onCreateJob,
  onEditJob,
}) => {
  const memberById = useMemo(
    () => Object.fromEntries(members.map((m) => [m.id, m])),
    [members],
  );
  const eligiblePartners = useMemo(
    () => members.filter((m) => m.status === 'active').slice(0, 80),
    [members],
  );
  const [search, setSearch] = useState('');
  const [jobCat, setJobCat] = useState<JobCategoryId | 'all'>('all');
  const [bizCat, setBizCat] = useState<BusinessCategoryId | 'all'>('all');
  const [districtId, setDistrictId] = useState('all');
  const [empType, setEmpType] = useState<EmploymentType | 'all'>('all');
  const [status, setStatus] = useState<JobStatus | 'all'>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [selectedJob, setSelectedJob] = useState<JobPost | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    description: string;
    onConfirm: () => void;
  } | null>(null);
  const [showAdminCreate, setShowAdminCreate] = useState(false);
  const [editingJob, setEditingJob] = useState<JobPost | null>(null);
  const [formPartnerId, setFormPartnerId] = useState(eligiblePartners[0]?.id ?? '');
  const [formTitle, setFormTitle] = useState('');
  const [formCat, setFormCat] = useState<JobCategoryId>('barista_beverage');
  const [formReq, setFormReq] = useState(1);
  const [formSalMin, setFormSalMin] = useState(250);
  const [formSalMax, setFormSalMax] = useState(400);
  const [formHours, setFormHours] = useState('08:00 - 17:00');
  const [formError, setFormError] = useState('');

  const archivedCount = useMemo(() => jobs.filter((j) => j.archived).length, [jobs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobs.filter((j) => {
      if (Boolean(j.archived) !== showArchived) return false;
      if (jobCat !== 'all' && j.jobCategory !== jobCat) return false;
      if (bizCat !== 'all' && j.businessCategory !== bizCat) return false;
      if (districtId !== 'all' && j.districtId !== districtId) return false;
      if (empType !== 'all' && j.employmentType !== empType) return false;
      if (status !== 'all' && j.status !== status) return false;
      if (dateFrom && j.postedDate < dateFrom) return false;
      if (dateTo && j.postedDate > dateTo) return false;
      if (q) {
        const shop = memberById[j.partnerId];
        const hit =
          j.id.toLowerCase().includes(q) ||
          j.titleEn.toLowerCase().includes(q) ||
          j.titleKm.toLowerCase().includes(q) ||
          j.positions.some((p) => p.toLowerCase().includes(q)) ||
          shop?.businessNameEn.toLowerCase().includes(q) ||
          shop?.businessNameKm.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [jobs, showArchived, jobCat, bizCat, districtId, empType, status, dateFrom, dateTo, search, memberById]);

  const appCountByJob = useMemo(() => {
    const c: Record<string, number> = {};
    for (const a of applications) c[a.jobId] = (c[a.jobId] ?? 0) + 1;
    return c;
  }, [applications]);

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-[1600px] mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold text-[#17365D]">
              {lang === 'km' ? 'គ្រប់គ្រងដំណឹងជ្រើសរើសបុគ្គលិក' : 'Job Posts Management'}
            </h1>
            <DemoDataBadge lang={lang} />
          </div>
          <p className="text-xs text-[#64748B] mt-1">
            {filtered.length.toLocaleString()} / {jobs.length.toLocaleString()}{' '}
            {lang === 'km' ? 'ដំណឹងការងារ' : 'job posts'}
            {showArchived ? (lang === 'km' ? ' (កំពុងមើលប័ណ្ណសារ)' : ' (viewing archived)') : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {onCreateJob && (
            <button
              type="button"
              onClick={() => {
                setEditingJob(null);
                setFormPartnerId(eligiblePartners[0]?.id ?? '');
                setFormTitle('');
                setFormCat('barista_beverage');
                setFormReq(1);
                setFormSalMin(250);
                setFormSalMax(400);
                setFormHours('08:00 - 17:00');
                setFormError('');
                setShowAdminCreate(true);
              }}
              className="h-8 px-3 rounded-xl bg-[#0D8A7E] hover:bg-[#0A6F65] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {pickLang(lang, 'Create Job Post', 'បង្កើតដំណឹងការងារ', '代发职位')}
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowArchived((v) => !v)}
            className={`h-8 px-3 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
              showArchived
                ? 'bg-[#17365D] text-white border-[#17365D]'
                : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#17365D]'
            }`}
          >
            <Archive className="w-3.5 h-3.5" />
            {pickLang(lang, `Archived (${archivedCount})`, `ប័ណ្ណសារ (${archivedCount})`, `已归档 (${archivedCount})`)}
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-2.5 text-xs">
        <div className="relative xl:col-span-2">
          <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={lang === 'km' ? 'ស្វែងរកតួនាទី ឬឈ្មោះហាង...' : 'Search title, shop, ID...'}
            className="w-full h-8 pl-8 pr-2.5 bg-[#F3F5F8] border border-[#E2E8F0] rounded-md focus:outline-none focus:bg-white focus:border-[#17365D]"
          />
        </div>
        <select
          value={jobCat}
          onChange={(e) => setJobCat(e.target.value as JobCategoryId | 'all')}
          className="h-8 px-2 bg-white border border-[#E2E8F0] rounded-md"
        >
          <option value="all">{lang === 'km' ? 'ប្រភេទការងារទាំងអស់' : 'All Job Categories'}</option>
          {JOB_CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {lang === 'km' ? c.nameKm : c.nameEn}
            </option>
          ))}
        </select>
        <select
          value={bizCat}
          onChange={(e) => setBizCat(e.target.value as BusinessCategoryId | 'all')}
          className="h-8 px-2 bg-white border border-[#E2E8F0] rounded-md"
        >
          <option value="all">{t.map.allCategories}</option>
          {BUSINESS_CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {lang === 'km' ? c.nameKm : c.nameEn}
            </option>
          ))}
        </select>
        <select
          value={districtId}
          onChange={(e) => setDistrictId(e.target.value)}
          className="h-8 px-2 bg-white border border-[#E2E8F0] rounded-md"
        >
          <option value="all">{t.map.allDistricts}</option>
          {PHNOM_PENH_DISTRICTS.map((d) => (
            <option key={d.id} value={d.id}>
              {lang === 'km' ? d.nameKm : d.nameEn}
            </option>
          ))}
        </select>
        <select
          value={empType}
          onChange={(e) => setEmpType(e.target.value as EmploymentType | 'all')}
          className="h-8 px-2 bg-white border border-[#E2E8F0] rounded-md"
        >
          <option value="all">{lang === 'km' ? 'ប្រភេទម៉ោងទាំងអស់' : 'All Types'}</option>
          {(Object.keys(EMPLOYMENT_TYPE_LABELS) as EmploymentType[]).map((k) => (
            <option key={k} value={k}>
              {lang === 'km' ? EMPLOYMENT_TYPE_LABELS[k].km : EMPLOYMENT_TYPE_LABELS[k].en}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as JobStatus | 'all')}
          className="h-8 px-2 bg-white border border-[#E2E8F0] rounded-md"
        >
          <option value="all">{t.map.allStatuses}</option>
          {(Object.keys(JOB_STATUS_LABELS) as JobStatus[]).map((k) => (
            <option key={k} value={k}>
              {lang === 'km' ? JOB_STATUS_LABELS[k].km : JOB_STATUS_LABELS[k].en}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          className="h-8 px-2 bg-white border border-[#E2E8F0] rounded-md text-[#475569]"
          aria-label="Posted from date"
          title="From date"
        />
        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          className="h-8 px-2 bg-white border border-[#E2E8F0] rounded-md text-[#475569]"
          aria-label="Posted to date"
          title="To date"
        />
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[10.5px] font-semibold text-[#64748B] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-3.5 whitespace-nowrap">{lang === 'km' ? 'ចំណងជើងការងារ' : 'Job Title'}</th>
                <th className="py-3 px-3 whitespace-nowrap">{lang === 'km' ? 'ហាង / ដៃគូ' : 'Shop / Partner'}</th>
                <th className="py-3 px-3 whitespace-nowrap">{lang === 'km' ? 'ប្រភេទ' : 'Category'}</th>
                <th className="py-3 px-3 whitespace-nowrap">{lang === 'km' ? 'ខណ្ឌ' : 'District'}</th>
                <th className="py-3 px-3 whitespace-nowrap">{lang === 'km' ? 'តួនាទី' : 'Positions'}</th>
                <th className="py-3 px-3 text-center whitespace-nowrap">{lang === 'km' ? 'ត្រូវការ' : 'Req.'}</th>
                <th className="py-3 px-3 text-center whitespace-nowrap">{lang === 'km' ? 'ដាក់ពាក្យ' : 'Apps'}</th>
                <th className="py-3 px-3 whitespace-nowrap">{lang === 'km' ? 'ប្រាក់ខែ' : 'Salary'}</th>
                <th className="py-3 px-3 whitespace-nowrap">{lang === 'km' ? 'ប្រភេទម៉ោង' : 'Type'}</th>
                <th className="py-3 px-3 whitespace-nowrap">{lang === 'km' ? 'ថ្ងៃផុស / ផុត' : 'Posted / Expiry'}</th>
                <th className="py-3 px-3 whitespace-nowrap">{lang === 'km' ? 'ស្ថានភាព' : 'Status'}</th>
                <th className="py-3 px-3.5 text-right whitespace-nowrap">{lang === 'km' ? 'សកម្មភាព' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={12} className="py-10 text-center text-xs text-[#64748B]">
                    {lang === 'km' ? 'មិនមានដំណឹងការងារត្រូវនឹងលក្ខខណ្ឌស្វែងរកទេ។' : 'No job posts match the current filters.'}
                  </td>
                </tr>
              )}
              {filtered.map((job) => {
                const shop = memberById[job.partnerId];
                const dist = DISTRICT_BY_ID[job.districtId];
                return (
                  <tr key={job.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-2.5 px-3.5">
                      <div className="font-semibold text-[#17365D] whitespace-nowrap">
                        {lang === 'km' ? job.titleKm : job.titleEn}
                      </div>
                      <div className="text-[10.5px] font-mono text-[#64748B]">{job.id}</div>
                    </td>
                    <td className="py-2.5 px-3 text-[#1F2937] max-w-[180px] truncate">
                      {shop ? (lang === 'km' ? shop.businessNameKm : shop.businessNameEn) : job.partnerId}
                    </td>
                    <td className="py-2.5 px-3">
                      <CategoryTag category={job.businessCategory} lang={lang} />
                    </td>
                    <td className="py-2.5 px-3 text-[#475569] whitespace-nowrap">
                      {dist ? (lang === 'km' ? dist.nameKm : dist.nameEn) : job.districtId}
                    </td>
                    <td className="py-2.5 px-3 text-[#334155] max-w-[140px] truncate">
                      {job.positions.join(', ')}
                    </td>
                    <td className="py-2.5 px-3 text-center font-semibold tabular-nums">
                      {job.staffRequired}
                    </td>
                    <td className="py-2.5 px-3 text-center tabular-nums text-[#244B75] font-semibold">
                      {appCountByJob[job.id] ?? 0}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap font-medium tabular-nums text-emerald-700">
                      {formatSalaryRange(job.salaryMin, job.salaryMax, job.salaryType, lang)}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-[#475569]">
                      {lang === 'km'
                        ? EMPLOYMENT_TYPE_LABELS[job.employmentType].km
                        : EMPLOYMENT_TYPE_LABELS[job.employmentType].en}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap font-mono text-[11px] text-[#64748B]">
                      <div>{job.postedDate}</div>
                      <div className="text-[10px]">→ {job.expiryDate}</div>
                    </td>
                    <td className="py-2.5 px-3">
                      <JobStatusBadge status={job.status} lang={lang} />
                    </td>
                    <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setSelectedJob(job)}
                          title="View details"
                          className="p-1.5 rounded hover:bg-slate-200/70 text-[#17365D] cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        {onEditJob && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingJob(job);
                              setFormPartnerId(job.partnerId);
                              setFormTitle(job.titleEn);
                              setFormCat(job.jobCategory);
                              setFormReq(job.staffRequired);
                              setFormSalMin(job.salaryMin);
                              setFormSalMax(job.salaryMax);
                              setFormHours(job.workingHours);
                              setFormError('');
                              setShowAdminCreate(true);
                            }}
                            title="Edit job"
                            className="p-1.5 rounded hover:bg-slate-200/70 text-[#244B75] cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {(job.status === 'pending_approval' || job.status === 'draft') && (
                          <button
                            type="button"
                            onClick={() => onUpdateJobStatus(job.id, 'published')}
                            title="Approve & Publish"
                            className="p-1.5 rounded hover:bg-emerald-100 text-emerald-700 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {job.status === 'pending_approval' && (
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({
                                title: pickLang(lang, 'Reject Job Post?', 'បដិសេធដំណឹងការងារនេះ?', '确认驳回此职位？'),
                                description: `${job.id} — ${job.titleEn}`,
                                onConfirm: () =>
                                  onUpdateJobStatus(
                                    job.id,
                                    'rejected',
                                    'Needs complete shift & salary details.',
                                  ),
                              })
                            }
                            title="Reject"
                            className="p-1.5 rounded hover:bg-red-100 text-red-700 cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {job.status === 'published' && (
                          <button
                            type="button"
                            onClick={() => onUpdateJobStatus(job.id, 'paused')}
                            title="Pause"
                            className="p-1.5 rounded hover:bg-blue-100 text-blue-700 cursor-pointer"
                          >
                            <PauseCircle className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {job.status === 'paused' && (
                          <button
                            type="button"
                            onClick={() => onUpdateJobStatus(job.id, 'published')}
                            title="Resume"
                            className="p-1.5 rounded hover:bg-emerald-100 text-emerald-700 cursor-pointer"
                          >
                            <PlayCircle className="w-3.5 h-3.5" />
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
                                  title: pickLang(lang, 'Archive Job Post?', 'រក្សាទុកក្នុងប័ណ្ណសារ?', '确认归档此职位？'),
                                  description: `${job.id} — ${job.titleEn}`,
                                  onConfirm: () => onToggleArchiveJob(job.id),
                                });
                              }
                            }}
                            title={job.archived ? 'Restore from archive' : 'Archive'}
                            className="p-1.5 rounded hover:bg-slate-200/70 text-[#64748B] cursor-pointer"
                          >
                            {job.archived ? (
                              <ArchiveRestore className="w-3.5 h-3.5" />
                            ) : (
                              <Archive className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Job Details Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-xl bg-white rounded-lg shadow-2xl overflow-hidden border border-[#E2E8F0]">
            <div className="px-5 py-3.5 bg-[#17365D] border-b-2 border-[#C6A15B] text-white flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono text-[#E5C98B]">{selectedJob.id}</div>
                <h3 className="text-base font-semibold">
                  {lang === 'km' ? selectedJob.titleKm : selectedJob.titleEn}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedJob(null)}
                className="p-1 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs max-h-[70vh] overflow-y-auto gov-scroll">
              <div className="flex flex-wrap items-center gap-2">
                <JobStatusBadge status={selectedJob.status} lang={lang} />
                <CategoryTag category={selectedJob.businessCategory} lang={lang} />
                <span className="text-[#64748B]">
                  {lang === 'km'
                    ? JOB_CATEGORY_BY_ID[selectedJob.jobCategory]?.nameKm
                    : JOB_CATEGORY_BY_ID[selectedJob.jobCategory]?.nameEn}
                </span>
              </div>
              <p className="text-[#334155] leading-relaxed">
                {lang === 'km' ? selectedJob.descriptionKm : selectedJob.descriptionEn}
              </p>
              <div className="grid grid-cols-2 gap-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md p-3">
                <div>
                  <span className="text-[#64748B]">Shop:</span>{' '}
                  <strong>{memberById[selectedJob.partnerId]?.businessNameEn ?? selectedJob.partnerId}</strong>
                </div>
                <div>
                  <span className="text-[#64748B]">District:</span>{' '}
                  <strong>{DISTRICT_BY_ID[selectedJob.districtId]?.nameEn ?? selectedJob.districtId}</strong>
                </div>
                <div>
                  <span className="text-[#64748B]">Salary:</span>{' '}
                  <strong className="text-emerald-700">
                    {formatSalaryRange(selectedJob.salaryMin, selectedJob.salaryMax, selectedJob.salaryType, lang)}
                  </strong>
                </div>
                <div>
                  <span className="text-[#64748B]">Vacancies:</span>{' '}
                  <strong>
                    {selectedJob.staffRequired} (Hired: {selectedJob.hiredCount})
                  </strong>
                </div>
                <div>
                  <span className="text-[#64748B]">Working Hours:</span>{' '}
                  <strong>{selectedJob.workingHours}</strong>
                </div>
                <div>
                  <span className="text-[#64748B]">Deadline:</span>{' '}
                  <strong className="font-mono">{selectedJob.expiryDate}</strong>
                </div>
                <div>
                  <span className="text-[#64748B]">Contact:</span>{' '}
                  <strong>{selectedJob.contactPhone}</strong>
                </div>
                <div>
                  <span className="text-[#64748B]">Positions:</span>{' '}
                  <strong>{selectedJob.positions.join(', ')}</strong>
                </div>
              </div>
              {selectedJob.rejectionReason && (
                <div className="p-2.5 rounded bg-red-50 border border-red-200 text-red-800">
                  <strong>Rejection Reason:</strong> {selectedJob.rejectionReason}
                </div>
              )}
              <div>
                <div className="font-semibold text-[#17365D] mb-1">Required Skills</div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedJob.requiredSkills.map((s) => (
                    <span key={s} className="px-2 py-0.5 rounded bg-[#F3F5F8] border border-[#E2E8F0] text-[#334155]">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              {/* Job Performance Summary */}
              {(() => {
                const jobApps = applications.filter((a) => a.jobId === selectedJob.id);
                const shortlisted = jobApps.filter((a) => a.status === 'shortlisted').length;
                const interviews = jobApps.filter((a) => a.status === 'interview_scheduled').length;
                return (
                  <div className="p-3 rounded-xl bg-[#0D8A7E]/5 border border-[#0D8A7E]/20">
                    <div className="text-[11px] font-semibold text-[#0D8A7E] mb-2">
                      {pickLang(lang, 'Job Performance', 'ប្រសិទ្ធភាពដំណឹងការងារ', '职位数据表现')}
                    </div>
                    <div className="grid grid-cols-4 gap-2 text-center tabular-nums">
                      <div>
                        <div className="text-base font-bold text-[#17365D]">{jobApps.length}</div>
                        <div className="text-[10px] text-[#64748B]">Applicants</div>
                      </div>
                      <div>
                        <div className="text-base font-bold text-indigo-700">{shortlisted}</div>
                        <div className="text-[10px] text-[#64748B]">Shortlisted</div>
                      </div>
                      <div>
                        <div className="text-base font-bold text-purple-700">{interviews}</div>
                        <div className="text-[10px] text-[#64748B]">Interviews</div>
                      </div>
                      <div>
                        <div className="text-base font-bold text-emerald-700">{selectedJob.hiredCount}</div>
                        <div className="text-[10px] text-[#64748B]">Hired</div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
            <div className="px-5 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] flex flex-wrap justify-end gap-2">
              {selectedJob.status !== 'published' && (
                <button
                  type="button"
                  onClick={() => {
                    onUpdateJobStatus(selectedJob.id, 'published');
                    setSelectedJob(null);
                  }}
                  className="h-8 px-3 rounded bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium cursor-pointer"
                >
                  Approve & Publish
                </button>
              )}
              {selectedJob.status === 'pending_approval' && (
                <button
                  type="button"
                  onClick={() => {
                    onUpdateJobStatus(selectedJob.id, 'rejected', 'Needs complete shift & salary details.');
                    setSelectedJob(null);
                  }}
                  className="h-8 px-3 rounded bg-red-50 border border-red-200 text-red-700 hover:bg-red-100 text-xs font-medium cursor-pointer"
                >
                  Reject
                </button>
              )}
              {selectedJob.status === 'published' && (
                <button
                  type="button"
                  onClick={() => {
                    onUpdateJobStatus(selectedJob.id, 'paused');
                    setSelectedJob(null);
                  }}
                  className="h-8 px-3 rounded bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium cursor-pointer"
                >
                  Pause Listing
                </button>
              )}
              {onToggleArchiveJob && (
                <button
                  type="button"
                  onClick={() => {
                    onToggleArchiveJob(selectedJob.id);
                    setSelectedJob(null);
                  }}
                  className="h-8 px-3 rounded border border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F3F5F8] text-xs font-medium cursor-pointer"
                >
                  {selectedJob.archived ? 'Restore' : 'Archive'}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onUpdateJobStatus(selectedJob.id, 'filled');
                  setSelectedJob(null);
                }}
                className="h-8 px-3 rounded border border-[#17365D] text-[#17365D] hover:bg-[#17365D] hover:text-white text-xs font-medium cursor-pointer"
              >
                Mark Filled
              </button>
              <button
                type="button"
                onClick={() => setSelectedJob(null)}
                className="h-8 px-3 rounded border border-[#E2E8F0] bg-white text-xs cursor-pointer"
              >
                {t.common.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Create / Edit Job Modal */}
      {showAdminCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!formTitle.trim()) {
                setFormError('Job title is required.');
                return;
              }
              if (formSalMax < formSalMin) {
                setFormError('Max salary must be greater than or equal to min salary.');
                return;
              }
              if (editingJob && onEditJob) {
                onEditJob(editingJob.id, {
                  titleEn: formTitle.trim(),
                  titleKm: formTitle.trim(),
                  jobCategory: formCat,
                  staffRequired: formReq,
                  salaryMin: formSalMin,
                  salaryMax: formSalMax,
                  workingHours: formHours,
                });
              } else if (onCreateJob) {
                const partner = memberById[formPartnerId] ?? eligiblePartners[0];
                if (!partner) return;
                const today = new Date().toISOString().slice(0, 10);
                onCreateJob({
                  partnerId: partner.id,
                  businessCategory: partner.category,
                  jobCategory: formCat,
                  titleEn: formTitle.trim(),
                  titleKm: formTitle.trim(),
                  positions: [formTitle.trim()],
                  staffRequired: formReq,
                  hiredCount: 0,
                  salaryMin: formSalMin,
                  salaryMax: formSalMax,
                  salaryType: 'monthly',
                  currency: 'USD',
                  employmentType: 'full_time',
                  workingHours: formHours,
                  descriptionEn: `Admin-created listing on behalf of ${partner.businessNameEn}.`,
                  descriptionKm: `ដំណឹងការងារបង្កើតដោយរដ្ឋបាលសម្រាប់ ${partner.businessNameKm}`,
                  responsibilities: ['Daily operations & customer service'],
                  requiredSkills: ['Teamwork', 'Customer Care'],
                  experienceRequired: '1+ year preferred',
                  educationRequired: 'High school or equivalent',
                  benefits: ['Meals', 'Day off'],
                  contactName: partner.ownerNameEn,
                  contactPhone: partner.phone,
                  contactEmail: partner.email,
                  districtId: partner.districtId,
                  communeId: partner.communeId,
                  addressEn: partner.addressEn,
                  addressKm: partner.addressKm,
                  lat: partner.lat,
                  lng: partner.lng,
                  postedDate: today,
                  expiryDate: '2027-02-28',
                  status: 'published',
                });
              }
              setShowAdminCreate(false);
              setEditingJob(null);
            }}
            className="w-full max-w-md bg-white rounded-[20px] shadow-2xl overflow-hidden border border-[#E2E8F0]"
          >
            <div className="px-5 py-3.5 bg-[#0D8A7E] text-white flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                {editingJob
                  ? pickLang(lang, 'Edit Job Post', 'កែប្រែដំណឹងការងារ', '编辑职位')
                  : pickLang(lang, 'Create Job Post (Admin)', 'បង្កើតដំណឹងការងារ', '代发职位（管理员）')}
              </h3>
              <button type="button" onClick={() => setShowAdminCreate(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              {!editingJob && (
                <label className="block space-y-1">
                  <span className="font-medium text-[#475569]">Partner Shop</span>
                  <select
                    value={formPartnerId}
                    onChange={(e) => setFormPartnerId(e.target.value)}
                    className="w-full h-9 px-2.5 border border-[#E2E8F0] rounded-lg bg-white"
                  >
                    {eligiblePartners.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.businessNameEn} ({p.id})
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label className="block space-y-1">
                <span className="font-medium text-[#475569]">Job Title *</span>
                <input
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full h-9 px-3 border border-[#E2E8F0] rounded-lg"
                  placeholder="e.g. Senior Barista"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-medium text-[#475569]">Job Category</span>
                <select
                  value={formCat}
                  onChange={(e) => setFormCat(e.target.value as JobCategoryId)}
                  className="w-full h-9 px-2.5 border border-[#E2E8F0] rounded-lg bg-white"
                >
                  {JOB_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {pickLang(lang, c.nameEn, c.nameKm, c.nameZh)}
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid grid-cols-3 gap-2">
                <label className="block space-y-1">
                  <span className="font-medium text-[#475569]">Headcount</span>
                  <input
                    type="number"
                    min={1}
                    value={formReq}
                    onChange={(e) => setFormReq(Math.max(1, Number(e.target.value)))}
                    className="w-full h-9 px-2.5 border border-[#E2E8F0] rounded-lg"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-medium text-[#475569]">Min ($)</span>
                  <input
                    type="number"
                    min={0}
                    value={formSalMin}
                    onChange={(e) => setFormSalMin(Number(e.target.value))}
                    className="w-full h-9 px-2.5 border border-[#E2E8F0] rounded-lg"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-medium text-[#475569]">Max ($)</span>
                  <input
                    type="number"
                    min={0}
                    value={formSalMax}
                    onChange={(e) => setFormSalMax(Number(e.target.value))}
                    className="w-full h-9 px-2.5 border border-[#E2E8F0] rounded-lg"
                  />
                </label>
              </div>
              <label className="block space-y-1">
                <span className="font-medium text-[#475569]">Working Hours</span>
                <input
                  value={formHours}
                  onChange={(e) => setFormHours(e.target.value)}
                  className="w-full h-9 px-3 border border-[#E2E8F0] rounded-lg"
                />
              </label>
              {formError && <p className="text-red-600 text-[11px]">{formError}</p>}
            </div>
            <div className="px-5 py-3 bg-[#F8FAFB] border-t border-[#E2E8F0] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAdminCreate(false)}
                className="h-8 px-3 rounded-lg border border-[#E2E8F0] bg-white text-xs cursor-pointer"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                className="h-8 px-4 rounded-lg bg-[#0D8A7E] text-white text-xs font-semibold cursor-pointer"
              >
                {editingJob ? t.common.save : 'Publish'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Confirmation Dialog */}
      {confirmAction && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-sm bg-white rounded-[20px] shadow-2xl border border-[#E2E8F0] p-5 space-y-3 text-xs">
            <h3 className="text-sm font-semibold text-[#17365D]">{confirmAction.title}</h3>
            <p className="text-[#475569]">{confirmAction.description}</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="h-8 px-3 rounded-lg border border-[#E2E8F0] bg-white cursor-pointer"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  confirmAction.onConfirm();
                  setConfirmAction(null);
                }}
                className="h-8 px-3.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold cursor-pointer"
              >
                {pickLang(lang, 'Confirm', 'បញ្ជាក់', '确认')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  3. Staff Requests Management                                              */
/* -------------------------------------------------------------------------- */
export const StaffRequestsView: React.FC<{
  members: PartnerMember[];
  staffRequests: StaffRequest[];
  applications: JobApplication[];
  lang: Language;
  onUpdateStaffRequest?: (reqId: string, patch: Partial<StaffRequest>) => void;
}> = ({members, staffRequests, applications, lang, onUpdateStaffRequest}) => {
  const memberById = useMemo(
    () => Object.fromEntries(members.map((m) => [m.id, m])),
    [members],
  );
  const [districtFilter, setDistrictFilter] = useState('all');

  const rows = useMemo(
    () =>
      staffRequests.filter(
        (r) => districtFilter === 'all' || r.districtId === districtFilter,
      ),
    [staffRequests, districtFilter],
  );

  const totals = useMemo(() => {
    const required = rows.reduce((s, r) => s + r.staffRequired, 0);
    const hired = rows.reduce((s, r) => s + r.hiredCount, 0);
    return {required, hired, remaining: Math.max(0, required - hired)};
  }, [rows]);

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-[1600px] mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold text-[#17365D]">
              {lang === 'km' ? 'សំណើត្រូវការបុគ្គលិកពីហាងដៃគូ' : 'Staff Requests Management'}
            </h1>
            <DemoDataBadge lang={lang} />
          </div>
          <p className="text-xs text-[#64748B] mt-1">
            {lang === 'km'
              ? 'តាមដានតម្រូវការបុគ្គលិកដាច់ដោយឡែកពីពាក្យស្នើសុំបេក្ខជន (Required − Hired = Remaining)'
              : 'Headcount demand requested by registered partner shops (distinct from individual job applications).'}
          </p>
        </div>
        <select
          value={districtFilter}
          onChange={(e) => setDistrictFilter(e.target.value)}
          className="h-9 px-3 text-xs bg-white border border-[#E2E8F0] rounded-md"
        >
          <option value="all">{lang === 'km' ? 'ខណ្ឌទាំង ១៤' : 'All 14 Districts'}</option>
          {PHNOM_PENH_DISTRICTS.map((d) => (
            <option key={d.id} value={d.id}>
              {lang === 'km' ? d.nameKm : d.nameEn}
            </option>
          ))}
        </select>
      </div>

      {/* Headcount Balance Cards */}
      <div className="grid grid-cols-3 gap-4 max-w-2xl">
        <div className="bg-white border border-[#E2E8F0] rounded-lg p-4">
          <div className="text-xs text-[#64748B]">Required</div>
          <div className="text-2xl font-bold text-[#17365D] tabular-nums mt-1">{totals.required}</div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-lg p-4">
          <div className="text-xs text-[#64748B]">Hired</div>
          <div className="text-2xl font-bold text-[#279B68] tabular-nums mt-1">{totals.hired}</div>
        </div>
        <div className="bg-white border border-[#C6A15B] rounded-lg p-4">
          <div className="text-xs text-[#7A5D23] font-medium">Remaining</div>
          <div className="text-2xl font-bold text-[#17365D] tabular-nums mt-1">{totals.remaining}</div>
        </div>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[10.5px] font-semibold text-[#64748B] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Shop Name</th>
                <th className="py-3 px-3">Requested Position</th>
                <th className="py-3 px-3 text-center">Required</th>
                <th className="py-3 px-3 text-center">Applicants</th>
                <th className="py-3 px-3 text-center">Hired</th>
                <th className="py-3 px-3 text-center">Remaining</th>
                <th className="py-3 px-3">District</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Urgency</th>
                <th className="py-3 px-3">Status</th>
                {onUpdateStaffRequest && <th className="py-3 px-4 text-right">Admin Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] tabular-nums">
              {rows.map((req) => {
                const shop = memberById[req.partnerId];
                const dist = DISTRICT_BY_ID[req.districtId];
                const remaining = Math.max(0, req.staffRequired - req.hiredCount);
                const appCount = req.linkedJobId
                  ? applications.filter((a) => a.jobId === req.linkedJobId).length
                  : applications.filter((a) => a.partnerId === req.partnerId).length;

                return (
                  <tr key={req.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-2.5 px-4 font-medium text-[#1F2937]">
                      <div>{shop ? (lang === 'km' ? shop.businessNameKm : shop.businessNameEn) : req.partnerId}</div>
                      <div className="text-[10.5px] font-mono text-[#64748B]">{req.id}</div>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-[#17365D]">
                        {lang === 'km' ? req.positionKm : req.positionEn}
                      </div>
                      {(req.workSchedule || req.salaryMin || req.requestedStartDate) && (
                        <div className="text-[10.5px] text-[#64748B] mt-0.5">
                          {req.salaryMin ? `$${req.salaryMin}–$${req.salaryMax ?? req.salaryMin}` : ''}
                          {req.workSchedule ? ` · ${req.workSchedule}` : ''}
                          {req.requestedStartDate ? ` · Start ${req.requestedStartDate}` : ''}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-center font-semibold">{req.staffRequired}</td>
                    <td className="py-2.5 px-3 text-center text-[#3277D5] font-semibold">{appCount}</td>
                    <td className="py-2.5 px-3 text-center text-[#279B68] font-semibold">{req.hiredCount}</td>
                    <td className="py-2.5 px-3 text-center">
                      <span
                        className={`inline-block min-w-[28px] px-1.5 py-0.5 rounded font-bold ${
                          remaining > 0 ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {remaining}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-[#475569] whitespace-nowrap">
                      {dist ? (lang === 'km' ? dist.nameKm : dist.nameEn) : req.districtId}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-[#64748B] whitespace-nowrap">
                      {req.requestDate}
                    </td>
                    <td className="py-2.5 px-3">
                      <UrgencyBadge urgency={req.urgency} lang={lang} />
                    </td>
                    <td className="py-2.5 px-3">
                      <StaffRequestStatusBadge status={req.status} lang={lang} />
                      {req.assignedOfficer && (
                        <div className="text-[10px] text-[#64748B] mt-0.5">
                          {req.assignedOfficer}
                        </div>
                      )}
                    </td>
                    {onUpdateStaffRequest && (
                      <td className="py-2.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          {req.status === 'open' && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateStaffRequest(req.id, {
                                  status: 'partially_filled',
                                  assignedOfficer: 'Sokunthea Meas',
                                })
                              }
                              className="h-6 px-2 rounded bg-[#0D8A7E]/10 text-[#0D8A7E] text-[10.5px] font-semibold cursor-pointer hover:bg-[#0D8A7E]/20"
                            >
                              Assign
                            </button>
                          )}
                          {(req.status === 'open' || req.status === 'partially_filled') && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateStaffRequest(req.id, {
                                    status: 'fulfilled',
                                    hiredCount: req.staffRequired,
                                  })
                                }
                                className="h-6 px-2 rounded bg-emerald-50 text-emerald-700 text-[10.5px] font-semibold cursor-pointer hover:bg-emerald-100"
                              >
                                Fulfill
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateStaffRequest(req.id, {status: 'cancelled'})
                                }
                                className="h-6 px-2 rounded bg-red-50 text-red-700 text-[10.5px] font-semibold cursor-pointer hover:bg-red-100"
                              >
                                Reject
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  4. Applicants Pipeline                                                    */
/* -------------------------------------------------------------------------- */
export const ApplicantsView: React.FC<{
  members: PartnerMember[];
  applications: JobApplication[];
  lang: Language;
  onUpdateApplicationStatus: (
    appId: string,
    status: ApplicationStatus,
    note?: string,
    interviewDate?: string,
    interviewLocation?: string,
  ) => void;
}> = ({members, applications, lang, onUpdateApplicationStatus}) => {
  const memberById = useMemo(
    () => Object.fromEntries(members.map((m) => [m.id, m])),
    [members],
  );
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'all'>('all');
  const [search, setSearch] = useState('');
  const [selectedApp, setSelectedApp] = useState<JobApplication | null>(null);
  const [schedDate, setSchedDate] = useState('2026-12-24 14:00');
  const [schedLoc, setSchedLoc] = useState('Partner Shop — Phnom Penh');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (q) {
        const hit =
          a.applicantName.toLowerCase().includes(q) ||
          a.appliedPosition.toLowerCase().includes(q) ||
          a.id.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [applications, statusFilter, search]);

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-[1600px] mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold text-[#17365D]">
              {lang === 'km' ? 'បញ្ជីអ្នកដាក់ពាក្យការងារ' : 'Applicants Pipeline'}
            </h1>
            <DemoDataBadge lang={lang} />
          </div>
          <p className="text-xs text-[#64748B] mt-1">
            {filtered.length} / {applications.length} applications
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search candidate or role..."
              className="h-9 pl-8 pr-3 text-xs bg-white border border-[#E2E8F0] rounded-md"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ApplicationStatus | 'all')}
            className="h-9 px-3 text-xs bg-white border border-[#E2E8F0] rounded-md"
          >
            <option value="all">All Statuses</option>
            {(Object.keys(APPLICATION_STATUS_LABELS) as ApplicationStatus[]).map((s) => (
              <option key={s} value={s}>
                {lang === 'km' ? APPLICATION_STATUS_LABELS[s].km : APPLICATION_STATUS_LABELS[s].en}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[10.5px] font-semibold text-[#64748B] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Applicant Name</th>
                <th className="py-3 px-3">Applied Position</th>
                <th className="py-3 px-3">Shop Name</th>
                <th className="py-3 px-3">Applied Date</th>
                <th className="py-3 px-3">Contact</th>
                <th className="py-3 px-3 text-center">Exp.</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-4 text-right">Review</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filtered.map((app) => {
                const shop = memberById[app.partnerId];
                return (
                  <tr key={app.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-2.5 px-4 font-semibold text-[#1F2937]">
                      <div>{app.applicantName}</div>
                      <div className="text-[10.5px] font-mono text-[#64748B]">{app.id}</div>
                    </td>
                    <td className="py-2.5 px-3 text-[#17365D] font-medium">{app.appliedPosition}</td>
                    <td className="py-2.5 px-3 text-[#475569] max-w-[180px] truncate">
                      {shop ? (lang === 'km' ? shop.businessNameKm : shop.businessNameEn) : app.partnerId}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-[#64748B]">
                      {app.appliedDate}
                    </td>
                    <td className="py-2.5 px-3 text-[#475569]">
                      <div>{app.applicantPhone}</div>
                      <div className="text-[10.5px] text-[#64748B]">{app.applicantEmail}</div>
                    </td>
                    <td className="py-2.5 px-3 text-center tabular-nums">{app.experienceYears}y</td>
                    <td className="py-2.5 px-3">
                      <ApplicationStatusBadge status={app.status} lang={lang} />
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedApp(app)}
                        className="h-7 px-2.5 rounded border border-[#17365D] text-[#17365D] hover:bg-[#17365D] hover:text-white text-[11px] font-medium cursor-pointer"
                      >
                        Review CV
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Applicant CV & Status Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg bg-white rounded-lg shadow-2xl overflow-hidden border border-[#E2E8F0]">
            <div className="px-5 py-3.5 bg-[#17365D] border-b-2 border-[#C6A15B] text-white flex items-start justify-between">
              <div>
                <div className="text-[11px] font-mono text-[#E5C98B]">{selectedApp.id}</div>
                <h3 className="text-base font-semibold">{selectedApp.applicantName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="p-1 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#17365D]">{selectedApp.appliedPosition}</span>
                <ApplicationStatusBadge status={selectedApp.status} lang={lang} />
              </div>
              <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md space-y-1">
                <div className="inline-flex items-center gap-1.5 font-semibold text-[#17365D]">
                  <FileText className="w-3.5 h-3.5 text-[#C6A15B]" />
                  {selectedApp.cvFileName}
                </div>
                <p className="text-[#475569] leading-relaxed">{selectedApp.coverNote}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <label className="block space-y-1">
                  <span className="font-medium text-[#475569]">Interview Date / Time</span>
                  <input
                    value={schedDate}
                    onChange={(e) => setSchedDate(e.target.value)}
                    className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded-lg"
                    placeholder="2026-12-24 14:00"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-medium text-[#475569]">Interview Location</span>
                  <input
                    value={schedLoc}
                    onChange={(e) => setSchedLoc(e.target.value)}
                    className="w-full h-8 px-2.5 border border-[#E2E8F0] rounded-lg"
                    placeholder="Partner Shop"
                  />
                </label>
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-[#17365D]">Update Pipeline Status</div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(['reviewing', 'shortlisted', 'interview_scheduled', 'accepted', 'rejected'] as ApplicationStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        onUpdateApplicationStatus(
                          selectedApp.id,
                          st,
                          `Updated by Admin to ${st}`,
                          st === 'interview_scheduled' ? schedDate : undefined,
                          st === 'interview_scheduled' ? schedLoc : undefined,
                        );
                        setSelectedApp({
                          ...selectedApp,
                          status: st,
                          interviewDate: st === 'interview_scheduled' ? schedDate : selectedApp.interviewDate,
                          interviewLocation: st === 'interview_scheduled' ? schedLoc : selectedApp.interviewLocation,
                        });
                      }}
                      className={`h-7 px-2.5 rounded border text-[11px] font-medium cursor-pointer ${
                        selectedApp.status === st
                          ? 'bg-[#0D8A7E] text-white border-[#0D8A7E]'
                          : 'bg-white text-[#1F2937] border-[#E2E8F0] hover:bg-[#F3F5F8]'
                      }`}
                    >
                      {APPLICATION_STATUS_LABELS[st][lang]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  5. Job Seeker Directory (Consent-Gated)                                   */
/* -------------------------------------------------------------------------- */
export const JobSeekerDirectoryView: React.FC<{
  seekers: JobSeekerProfile[];
  lang: Language;
  isAuthorizedForContacts?: boolean;
}> = ({seekers, lang, isAuthorizedForContacts = false}) => {
  const [search, setSearch] = useState('');
  const [districtFilter, setDistrictFilter] = useState('all');

  // Strict privacy gate: only show profiles with explicit user visibility consent
  const publicSeekers = useMemo(
    () => seekers.filter((s) => s.isProfilePublic),
    [seekers],
  );
  const hiddenPrivateCount = seekers.length - publicSeekers.length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return publicSeekers.filter((s) => {
      if (districtFilter !== 'all' && !s.preferredDistrictIds.includes(districtFilter)) {
        return false;
      }
      if (q) {
        const hit =
          s.fullNameEn.toLowerCase().includes(q) ||
          s.desiredPositionEn.toLowerCase().includes(q) ||
          s.skills.some((sk) => sk.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });
  }, [publicSeekers, districtFilter, search]);

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-[1600px] mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold text-[#17365D]">
              {lang === 'km' ? 'បញ្ជីអ្នកស្វែងរកការងារ (មានការយល់ព្រម)' : 'Job Seeker Directory'}
            </h1>
            <DemoDataBadge lang={lang} />
          </div>
          <p className="text-xs text-[#64748B] mt-1 inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
            {lang === 'km'
              ? `បង្ហាញតែប្រវត្តិរូបដែលបានយល់ព្រមជាសាធារណៈ (${hiddenPrivateCount} ប្រវត្តិរូបឯកជនត្រូវបានលាក់)`
              : `Consent-verified profiles only · ${hiddenPrivateCount} private profile(s) excluded · Contact info masked`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search skills or position..."
              className="h-9 pl-8 pr-3 text-xs bg-white border border-[#E2E8F0] rounded-md"
            />
          </div>
          <select
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            className="h-9 px-3 text-xs bg-white border border-[#E2E8F0] rounded-md"
          >
            <option value="all">All Preferred Districts</option>
            {PHNOM_PENH_DISTRICTS.map((d) => (
              <option key={d.id} value={d.id}>
                {lang === 'km' ? d.nameKm : d.nameEn}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((s) => (
          <div key={s.id} className="bg-white border border-[#E2E8F0] rounded-lg p-4 space-y-3">
            <div className="flex items-start gap-3">
              {s.photoUrl ? (
                <img
                  src={s.photoUrl}
                  alt={lang === 'km' ? s.fullNameKm : s.fullNameEn}
                  className="w-11 h-11 rounded-full object-cover border border-[#E2E8F0] shrink-0"
                />
              ) : (
                <div
                  className="w-11 h-11 rounded-full text-white font-bold text-sm flex items-center justify-center shrink-0"
                  style={{backgroundColor: s.avatarColor}}
                >
                  {s.avatarInitials}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-[#17365D] truncate">
                  {lang === 'km' ? s.fullNameKm : s.fullNameEn}
                </div>
                <div className="text-xs text-[#475569] truncate">
                  {lang === 'km' ? s.desiredPositionKm : s.desiredPositionEn}
                </div>
                <div className="text-[11px] text-[#64748B] mt-0.5">
                  {s.experienceYears} yrs exp · {lang === 'km' ? s.availabilityKm : s.availabilityEn}
                </div>
              </div>
              <span
                className={`px-2 py-0.5 rounded text-[10.5px] font-medium border whitespace-nowrap ${
                  s.cvStatus === 'uploaded'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                CV: {s.cvStatus}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {s.skills.map((sk) => (
                <span key={sk} className="px-2 py-0.5 rounded bg-[#F3F5F8] text-[#334155] text-[10.5px] border border-[#E2E8F0]">
                  {sk}
                </span>
              ))}
            </div>

            <div className="pt-2 border-t border-[#E2E8F0] text-[11px] text-[#64748B] space-y-1">
              <div>
                Preferred:{' '}
                <span className="text-[#1F2937] font-medium">
                  {s.preferredDistrictIds
                    .map((id) => DISTRICT_BY_ID[id]?.[lang === 'km' ? 'nameKm' : 'nameEn'] ?? id)
                    .join(', ')}
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5">
                <Lock className="w-3 h-3 text-[#C6A15B]" />
                {isAuthorizedForContacts
                  ? `${s.phone} · ${s.email}`
                  : `${maskPhone(s.phone)} · ${maskEmail(s.email)}`}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  6. Recruitment Reports                                                    */
/* -------------------------------------------------------------------------- */
export const RecruitmentReportsView: React.FC<{
  jobs: JobPost[];
  staffRequests: StaffRequest[];
  applications: JobApplication[];
  lang: Language;
}> = ({jobs, staffRequests, applications, lang}) => {
  const [period, setPeriod] = useState<'monthly' | 'yearly'>('yearly');

  const summary = useMemo(() => {
    const totalReq = staffRequests.reduce((s, r) => s + r.staffRequired, 0);
    const totalHiredReq = staffRequests.reduce((s, r) => s + r.hiredCount, 0);
    const totalApps = applications.length;
    const hiredApps = applications.filter((a) => a.status === 'accepted').length;
    const hiringRate = totalApps > 0 ? Math.round((hiredApps / totalApps) * 100) : 0;
    const fulfillmentRate = totalReq > 0 ? Math.round((totalHiredReq / totalReq) * 100) : 0;
    const activePartnersHiring = new Set(
      jobs.filter((j) => !j.archived && j.status === 'published').map((j) => j.partnerId),
    ).size;

    const byJobCategory = JOB_CATEGORIES.map((c) => {
      const catJobs = jobs.filter((j) => j.jobCategory === c.id);
      const apps = applications.filter((a) => catJobs.some((j) => j.id === a.jobId)).length;
      return {
        category: pickLang(lang, c.nameEn, c.nameKm, c.nameZh),
        jobs: catJobs.length,
        vacancies: catJobs.reduce((s, j) => s + Math.max(0, j.staffRequired - j.hiredCount), 0),
        apps,
      };
    });

    const partnerMap: Record<string, {partnerId: string; jobs: number; hired: number; apps: number}> = {};
    for (const j of jobs) {
      if (!partnerMap[j.partnerId]) {
        partnerMap[j.partnerId] = {partnerId: j.partnerId, jobs: 0, hired: 0, apps: 0};
      }
      partnerMap[j.partnerId].jobs += 1;
      partnerMap[j.partnerId].hired += j.hiredCount;
    }
    for (const a of applications) {
      if (!partnerMap[a.partnerId]) {
        partnerMap[a.partnerId] = {partnerId: a.partnerId, jobs: 0, hired: 0, apps: 0};
      }
      partnerMap[a.partnerId].apps += 1;
    }
    const topPartners = Object.values(partnerMap)
      .sort((a, b) => b.apps - a.apps || b.jobs - a.jobs)
      .slice(0, 8);

    return {
      hiringRate,
      fulfillmentRate,
      activePartnersHiring,
      totalReq,
      totalHiredReq,
      byJobCategory,
      topPartners,
    };
  }, [jobs, staffRequests, applications, lang]);

  const districtRows = useMemo(() => {
    return PHNOM_PENH_DISTRICTS.map((d) => {
      const distJobs = jobs.filter((j) => j.districtId === d.id);
      const published = distJobs.filter((j) => j.status === 'published').length;
      const reqs = staffRequests.filter((r) => r.districtId === d.id);
      const required = reqs.reduce((s, r) => s + r.staffRequired, 0);
      const hired = reqs.reduce((s, r) => s + r.hiredCount, 0);
      const apps = applications.filter((a) =>
        distJobs.some((j) => j.id === a.jobId),
      ).length;
      return {
        district: lang === 'km' ? d.nameKm : d.nameEn,
        totalJobs: distJobs.length,
        published,
        required,
        hired,
        remaining: Math.max(0, required - hired),
        apps,
      };
    });
  }, [jobs, staffRequests, applications, lang]);

  const handleExport = () => {
    downloadCsv(`apmp-recruitment-report-${period}.csv`, [
      ['District', 'Total Jobs', 'Published', 'Staff Required', 'Hired', 'Remaining', 'Applicants'],
      ...districtRows.map((r) => [
        r.district,
        String(r.totalJobs),
        String(r.published),
        String(r.required),
        String(r.hired),
        String(r.remaining),
        String(r.apps),
      ]),
    ]);
  };

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-[1600px] mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold text-[#17365D]">
              {pickLang(lang, 'Recruitment Reports & Analytics', 'របាយការណ៍ការជ្រើសរើសបុគ្គលិក', '招聘统计报表与分析')}
            </h1>
            <DemoDataBadge lang={lang} />
          </div>
          <p className="text-xs text-[#64748B] mt-1">
            {pickLang(
              lang,
              'Vacancy, staff demand, hiring success rate, and fulfillment breakdown across Phnom Penh.',
              'របាយការណ៍តម្រូវការបុគ្គលិក និងអត្រាជោគជ័យទូទាំងរាជធានីភ្នំពេញ។',
              '金边市14区岗位空缺、用人需求、录用率与完成度分析。',
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-[#E2E8F0] bg-white p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setPeriod('monthly')}
              className={`px-3 py-1 rounded-lg font-medium cursor-pointer ${
                period === 'monthly' ? 'bg-[#0D8A7E] text-white' : 'text-[#475569]'
              }`}
            >
              {pickLang(lang, 'Monthly', 'ប្រចាំខែ', '月度')}
            </button>
            <button
              type="button"
              onClick={() => setPeriod('yearly')}
              className={`px-3 py-1 rounded-lg font-medium cursor-pointer ${
                period === 'yearly' ? 'bg-[#0D8A7E] text-white' : 'text-[#475569]'
              }`}
            >
              {pickLang(lang, 'Yearly', 'ប្រចាំឆ្នាំ', '年度')}
            </button>
          </div>
          <button
            type="button"
            onClick={handleExport}
            className="h-9 px-3.5 rounded-xl bg-[#0D8A7E] hover:bg-[#0A6F65] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-[18px] p-4 shadow-sm">
          <div className="text-xs text-[#64748B]">
            {pickLang(lang, 'Hiring Success Rate', 'អត្រាជោគជ័យជ្រើសរើស', '招聘录用率')}
          </div>
          <div className="text-2xl font-bold text-[#0D8A7E] tabular-nums mt-1">
            {summary.hiringRate}%
          </div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-[18px] p-4 shadow-sm">
          <div className="text-xs text-[#64748B]">
            {pickLang(lang, 'Staff Request Fulfillment', 'អត្រាបំពេញសំណើបុគ្គលិក', '用人申请完成率')}
          </div>
          <div className="text-2xl font-bold text-[#17365D] tabular-nums mt-1">
            {summary.fulfillmentRate}% ({summary.totalHiredReq}/{summary.totalReq})
          </div>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-[18px] p-4 shadow-sm">
          <div className="text-xs text-[#64748B]">
            {pickLang(lang, 'Active Hiring Partners', 'ដៃគូកំពុងជ្រើសរើសសកម្ម', '活跃招聘商户')}
          </div>
          <div className="text-2xl font-bold text-[#1F2937] tabular-nums mt-1">
            {summary.activePartnersHiring}
          </div>
        </div>
      </div>

      {/* By Job Category & Top Partners */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="bg-white border border-[#E2E8F0] rounded-[18px] overflow-hidden shadow-sm">
          <div className="px-4 py-3 border-b border-[#E2E8F0] text-sm font-semibold text-[#17365D]">
            {pickLang(lang, 'Jobs by Category', 'ដំណឹងការងារតាមប្រភេទ', '按职位分类统计')}
          </div>
          <table className="w-full text-left text-xs tabular-nums">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[10.5px] uppercase text-[#64748B]">
              <tr>
                <th className="py-2.5 px-4">Category</th>
                <th className="py-2.5 px-3 text-right">Jobs</th>
                <th className="py-2.5 px-3 text-right">Vacancies</th>
                <th className="py-2.5 px-4 text-right">Apps</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {summary.byJobCategory.map((c) => (
                <tr key={c.category}>
                  <td className="py-2 px-4 font-medium text-[#1F2937]">{c.category}</td>
                  <td className="py-2 px-3 text-right">{c.jobs}</td>
                  <td className="py-2 px-3 text-right text-[#0D8A7E] font-semibold">{c.vacancies}</td>
                  <td className="py-2 px-4 text-right text-[#3277D5]">{c.apps}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-[18px] overflow-hidden shadow-sm">
          <div className="px-4 py-3 border-b border-[#E2E8F0] text-sm font-semibold text-[#17365D]">
            {pickLang(lang, 'Partner Recruitment Performance', 'ប្រសិទ្ធភាពជ្រើសរើសតាមដៃគូ', '商户招聘表现')}
          </div>
          <table className="w-full text-left text-xs tabular-nums">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[10.5px] uppercase text-[#64748B]">
              <tr>
                <th className="py-2.5 px-4">Partner ID</th>
                <th className="py-2.5 px-3 text-right">Jobs</th>
                <th className="py-2.5 px-3 text-right">Apps</th>
                <th className="py-2.5 px-4 text-right">Hired</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {summary.topPartners.map((p) => (
                <tr key={p.partnerId}>
                  <td className="py-2 px-4 font-mono font-semibold text-[#17365D]">{p.partnerId}</td>
                  <td className="py-2 px-3 text-right">{p.jobs}</td>
                  <td className="py-2 px-3 text-right text-[#3277D5]">{p.apps}</td>
                  <td className="py-2 px-4 text-right text-emerald-700 font-semibold">{p.hired}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* District Breakdown Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-[18px] overflow-hidden shadow-sm">
        <div className="px-4 py-3 border-b border-[#E2E8F0] text-sm font-semibold text-[#17365D]">
          {pickLang(lang, 'District Recruitment Breakdown (14 Khans)', 'របាយការណ៍តាមខណ្ឌទាំង ១៤', '金边14区招聘明细')}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs tabular-nums">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[10.5px] font-semibold text-[#64748B] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">District</th>
                <th className="py-3 px-3 text-right">Total Jobs</th>
                <th className="py-3 px-3 text-right">Published</th>
                <th className="py-3 px-3 text-right">Staff Required</th>
                <th className="py-3 px-3 text-right">Hired</th>
                <th className="py-3 px-3 text-right">Remaining</th>
                <th className="py-3 px-4 text-right">Applicants</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {districtRows.map((r) => (
                <tr key={r.district} className="hover:bg-[#F8FAFC]">
                  <td className="py-2.5 px-4 font-medium text-[#1F2937]">{r.district}</td>
                  <td className="py-2.5 px-3 text-right">{r.totalJobs}</td>
                  <td className="py-2.5 px-3 text-right text-emerald-700 font-semibold">{r.published}</td>
                  <td className="py-2.5 px-3 text-right">{r.required}</td>
                  <td className="py-2.5 px-3 text-right text-emerald-700">{r.hired}</td>
                  <td className="py-2.5 px-3 text-right font-semibold text-[#17365D]">{r.remaining}</td>
                  <td className="py-2.5 px-4 text-right text-[#3277D5] font-semibold">{r.apps}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="text-[11px] text-[#64748B]">
        All category totals include:{' '}
        {BUSINESS_CATEGORIES.map((c) => CATEGORY_BY_ID[c.id]?.nameEn).join(', ')}. ({period} snapshot)
      </div>
    </div>
  );
};
