import React, {useMemo, useState} from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  Award,
  Building2,
  Calendar,
  CalendarCheck,
  Camera,
  Check,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Copy,
  Edit3,
  Eye,
  FileText,
  History,
  MapPin,
  Plus,
  Power,
  QrCode,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import {DISTRICT_BY_ID, PHNOM_PENH_DISTRICTS} from '../data/cambodiaLocations';
import {TODAY_ISO} from '../data/mockSkillTests';
import type {Language, NavPageId} from '../types/apmp';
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
} from '../types/skillTest';
import {pickLang} from './RecruitmentBadges';
import {QrCodeSvg} from './QrCodeSvg';
import {
  APPROVAL_LABELS,
  BOOKING_STATUS_LABELS,
  BookingStatusBadge,
  CERT_STATUS_LABELS,
  CertificateCardModal,
  CertificateStatusBadge,
  OutcomeBadge,
} from './SkillTestBadges';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/* ───────────────────────────────────────────────────────────────────────────
 * A. TEST CENTER DASHBOARD
 * ─────────────────────────────────────────────────────────────────────────── */
export const SkillTestDashboardView: React.FC<{
  centers: TestCenter[];
  assessments: SkillAssessment[];
  bookings: TestBooking[];
  results: AssessmentResult[];
  certificates: Certificate[];
  lang: Language;
  onNavigate: (page: NavPageId) => void;
  onOpenApprovalQueue?: () => void;
}> = ({
  centers,
  assessments,
  bookings,
  results,
  certificates,
  lang,
  onNavigate,
  onOpenApprovalQueue,
}) => {
  const [dateFilter, setDateFilter] = useState('');
  const [centerFilter, setCenterFilter] = useState('all');
  const [skillFilter, setSkillFilter] = useState('all');
  const [resultFilter, setResultFilter] = useState<AssessmentOutcome | 'all'>('all');

  const filteredBookings = useMemo(
    () =>
      bookings.filter((b) => {
        if (dateFilter && b.date !== dateFilter) return false;
        if (centerFilter !== 'all' && b.centerId !== centerFilter) return false;
        if (skillFilter !== 'all' && b.assessmentId !== skillFilter) return false;
        return true;
      }),
    [bookings, dateFilter, centerFilter, skillFilter],
  );

  const filteredResults = useMemo(
    () =>
      results.filter((r) => {
        if (centerFilter !== 'all' && r.centerId !== centerFilter) return false;
        if (skillFilter !== 'all' && r.assessmentId !== skillFilter) return false;
        if (resultFilter !== 'all' && r.outcome !== resultFilter) return false;
        return true;
      }),
    [results, centerFilter, skillFilter, resultFilter],
  );

  const filteredCerts = useMemo(
    () =>
      certificates.filter((c) => {
        if (centerFilter !== 'all' && c.centerId !== centerFilter) return false;
        if (skillFilter !== 'all' && c.assessmentId !== skillFilter) return false;
        return true;
      }),
    [certificates, centerFilter, skillFilter],
  );

  const todayTestsCount = bookings.filter((b) => b.date === TODAY_ISO && b.status !== 'cancelled').length;
  const pendingResultCount = results.filter((r) => r.approvalStatus === 'pending_approval').length;
  const pendingBookingCount = bookings.filter((b) => b.status === 'pending').length;
  const checkedInActiveCount = filteredBookings.filter((b) => b.status === 'checked_in' || b.status === 'in_progress').length;
  const certsIssuedCount = filteredCerts.filter((c) => c.status === 'active').length;

  const secondaryMetrics = [
    {label: pickLang(lang, 'Total Centers', 'មជ្ឈមណ្ឌលសរុប', '中心总数'), value: centers.length, cls: 'text-[#134052]'},
    {label: pickLang(lang, 'Active Branches', 'សាខាសកម្ម', '活跃分中心'), value: centers.filter((c) => c.active).length, cls: 'text-[#0D8A7E]'},
    {label: pickLang(lang, 'Total Bookings', 'ការកក់សរុប', '总预约数'), value: filteredBookings.length, cls: 'text-[#134052]'},
    {label: pickLang(lang, 'Confirmed', 'បានបញ្ជាក់', '已确认'), value: filteredBookings.filter((b) => b.status === 'confirmed').length, cls: 'text-[#0D8A7E]'},
    {label: pickLang(lang, 'Completed', 'បានបញ្ចប់', '已完成'), value: filteredBookings.filter((b) => b.status === 'completed').length, cls: 'text-[#134052]'},
    {label: pickLang(lang, 'Passed', 'ជាប់', '通过'), value: filteredResults.filter((r) => r.outcome === 'passed').length, cls: 'text-[#0D8A7E]'},
    {label: pickLang(lang, 'Failed', 'ធ្លាក់', '未通过'), value: filteredResults.filter((r) => r.outcome === 'failed').length, cls: 'text-[#DC2626]'},
  ];

  const chartData = useMemo(
    () =>
      centers.map((c) => {
        const branchResults = results.filter((r) => r.centerId === c.id);
        const passedCount = branchResults.filter((r) => r.outcome === 'passed').length;
        const passRate = branchResults.length > 0 ? Math.round((passedCount / branchResults.length) * 100) : null;
        return {
          name: c.branchCode,
          fullName: pickLang(lang, c.nameEn, c.nameKm, c.nameZh),
          bookings: bookings.filter((b) => b.centerId === c.id).length,
          certs: certificates.filter((cert) => cert.centerId === c.id && cert.status === 'active').length,
          passRate,
          evaluated: branchResults.length,
        };
      }),
    [centers, bookings, certificates, results, lang],
  );

  return (
    <div className="px-4 sm:px-6 py-6 space-y-5 max-w-[1380px] mx-auto">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#134052]">
            {pickLang(lang, 'Skill Test & Certification Dashboard', 'ផ្ទាំងគ្រប់គ្រងមជ្ឈមណ្ឌលប្រឡង និងវិញ្ញាបនបត្រ', '技能考评中心与证书总览')}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
            {pickLang(
              lang,
              'Unified Phnom Penh physical test center operations, bookings, practical results, and certificate issuance.',
              'ប្រតិបត្តិការមជ្ឈមណ្ឌលប្រឡង ការកក់ លទ្ធផល និងវិញ្ញាបនបត្ររាជធានីភ្នំពេញ។',
              '统一管理金边线下考评中心、预约、实操成绩及证书签发。',
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigate('qr-checkin')}
            className="h-9 px-3.5 rounded-xl bg-[#0D8A7E] hover:bg-[#0B6E65] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <QrCode className="w-3.5 h-3.5" />
            {pickLang(lang, 'Open QR Check-in', 'បើកស្កេន QR', '打开扫码签到')}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('certificates')}
            className="h-9 px-3.5 rounded-xl border border-[#EAB85E] bg-[#FEF6E6] text-[#B45309] hover:bg-[#EAB85E]/25 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Award className="w-3.5 h-3.5" />
            {pickLang(lang, 'Certificate Registry', 'បញ្ជីវិញ្ញាបនបត្រ', '证书注册库')}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="mp-card p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
        <label className="space-y-1">
          <span className="text-[11px] font-semibold text-[#64748B]">{pickLang(lang, 'Date', 'កាលបរិច្ឆេទ', '日期')}</span>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="w-full h-9 px-2.5 rounded-xl border border-[#E6EBF0] bg-[#F8FAFB] focus:outline-none focus:border-[#0D8A7E]"
          />
        </label>
        <label className="space-y-1">
          <span className="text-[11px] font-semibold text-[#64748B]">{pickLang(lang, 'Test Center', 'មជ្ឈមណ្ឌល', '考评中心')}</span>
          <select
            value={centerFilter}
            onChange={(e) => setCenterFilter(e.target.value)}
            className="w-full h-9 px-2.5 rounded-xl border border-[#E6EBF0] bg-[#F8FAFB] focus:outline-none focus:border-[#0D8A7E]"
          >
            <option value="all">{pickLang(lang, 'All Centers', 'មជ្ឈមណ្ឌលទាំងអស់', '全部中心')}</option>
            {centers.map((c) => (
              <option key={c.id} value={c.id}>{c.branchCode} · {pickLang(lang, c.nameEn, c.nameKm, c.nameZh)}</option>
            ))}
          </select>
        </label>
        <label className="space-y-1">
          <span className="text-[11px] font-semibold text-[#64748B]">{pickLang(lang, 'Skill Category', 'ប្រភេទជំនាញ', '技能类别')}</span>
          <select
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
            className="w-full h-9 px-2.5 rounded-xl border border-[#E6EBF0] bg-[#F8FAFB] focus:outline-none focus:border-[#0D8A7E]"
          >
            <option value="all">{pickLang(lang, 'All Skills', 'ជំនាញទាំងអស់', '全部技能')}</option>
            {assessments.map((a) => (
              <option key={a.id} value={a.id}>{pickLang(lang, a.nameEn, a.nameKm, a.nameZh)}</option>
            ))}
          </select>
        </label>
        <label className="space-y-1">
          <span className="text-[11px] font-semibold text-[#64748B]">{pickLang(lang, 'Result Filter', 'តម្រងលទ្ធផល', '成绩筛选')}</span>
          <select
            value={resultFilter}
            onChange={(e) => setResultFilter(e.target.value as AssessmentOutcome | 'all')}
            className="w-full h-9 px-2.5 rounded-xl border border-[#E6EBF0] bg-[#F8FAFB] focus:outline-none focus:border-[#0D8A7E]"
          >
            <option value="all">{pickLang(lang, 'All Results', 'លទ្ធផលទាំងអស់', '全部结果')}</option>
            <option value="passed">{pickLang(lang, 'Passed', 'ជាប់', '通过')}</option>
            <option value="failed">{pickLang(lang, 'Failed', 'ធ្លាក់', '未通过')}</option>
            <option value="pending_review">{pickLang(lang, 'Pending Review', 'រង់ចាំពិនិត្យ', '待复核')}</option>
          </select>
        </label>
      </div>

      {/* Tier 1: 4 Primary Operational Hero KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Today's Tests */}
        <div className="mp-card border-t-4 border-t-[#134052] p-5 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-xs font-semibold text-[#64748B]">
                {pickLang(lang, "Today's Tests", 'ការប្រឡងថ្ងៃនេះ', '今日考评')}
              </span>
              <div className="mt-1 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#EAF7F5] text-[#0D8A7E] text-[10px] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0D8A7E] animate-pulse" />
                {pickLang(lang, 'LIVE', 'ផ្ទាល់', '实时')}
              </div>
            </div>
            <span className="w-10 h-10 rounded-xl bg-[#F1F5F9] text-[#134052] flex items-center justify-center shrink-0">
              <CalendarCheck className="w-5 h-5" />
            </span>
          </div>
          <div>
            <div className="text-3xl font-bold text-[#0F172A] tabular-nums">{todayTestsCount}</div>
            <div className="text-[11px] text-[#64748B] mt-1 font-mono">{TODAY_ISO}</div>
          </div>
        </div>

        {/* 2. Pending Approvals (Amber + Clickable to Approval Queue) */}
        <button
          type="button"
          onClick={() => (onOpenApprovalQueue ? onOpenApprovalQueue() : onNavigate('assessment-results'))}
          className="mp-card border-t-4 border-t-[#EAB85E] hover:border-[#EAB85E] hover:shadow-md transition-all p-5 flex flex-col justify-between gap-3 text-left cursor-pointer group"
        >
          <div className="flex items-start justify-between gap-2 w-full">
            <span className="text-xs font-semibold text-[#B45309]">
              {pickLang(lang, 'Pending Approvals', 'រង់ចាំអនុម័ត', '待审批')}
            </span>
            <span className="w-10 h-10 rounded-xl bg-[#FEF6E6] text-[#B45309] flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </span>
          </div>
          <div className="w-full">
            <div className="text-3xl font-bold text-[#0F172A] tabular-nums">{pendingResultCount}</div>
            <div className="mt-1 flex items-center justify-between gap-2 text-[11px]">
              <span className="text-[#64748B] tabular-nums">
                +{pendingBookingCount} {pickLang(lang, 'pending bookings', 'ការកក់រង់ចាំ', '待审预约')}
              </span>
              <span className="font-semibold text-[#B45309] group-hover:underline whitespace-nowrap">
                {pickLang(lang, 'Open Queue →', 'បើកបញ្ជី →', '去审批 →')}
              </span>
            </div>
          </div>
        </button>

        {/* 3. Checked In / In Progress */}
        <div className="mp-card border-t-4 border-t-[#0D8A7E]/70 p-5 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-semibold text-[#64748B]">
              {pickLang(lang, 'Checked In / In Progress', 'បានចុះឈ្មោះ / កំពុងប្រឡង', '已签到 / 考评中')}
            </span>
            <span className="w-10 h-10 rounded-xl bg-[#EAF7F5] text-[#0D8A7E] flex items-center justify-center shrink-0">
              <UserCheck className="w-5 h-5" />
            </span>
          </div>
          <div>
            <div className="text-3xl font-bold text-[#0F172A] tabular-nums">{checkedInActiveCount}</div>
            <div className="text-[11px] text-[#64748B] mt-1 tabular-nums">
              {filteredBookings.filter((b) => b.status === 'checked_in').length} {pickLang(lang, 'waiting', 'រង់ចាំ', '待评')} · {filteredBookings.filter((b) => b.status === 'in_progress').length} {pickLang(lang, 'active', 'កំពុងប្រឡង', '进行中')}
            </div>
          </div>
        </div>

        {/* 4. Certificates Issued */}
        <div className="mp-card border-t-4 border-t-[#0D8A7E] p-5 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-semibold text-[#0D8A7E]">
              {pickLang(lang, 'Certificates Issued', 'វិញ្ញាបនបត្របានចេញ', '已签发证书')}
            </span>
            <span className="w-10 h-10 rounded-xl bg-[#EAF7F5] text-[#0D8A7E] flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </span>
          </div>
          <div>
            <div className="text-3xl font-bold text-[#0D8A7E] tabular-nums">{certsIssuedCount}</div>
            <div className="text-[11px] text-[#64748B] mt-1">
              {pickLang(lang, 'Active & publicly verifiable', 'មានសុពលភាព និងផ្ទៀងផ្ទាត់បាន', '有效可公开验真')}
            </div>
          </div>
        </div>
      </div>

      {/* Tier 2: Compact Secondary Metrics Strip (7 Metrics in 1 clean card) */}
      <div className="mp-card overflow-hidden">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 divide-y sm:divide-y-0 lg:divide-x divide-[#E6EBF0]">
          {secondaryMetrics.map((m) => (
            <div key={m.label} className="px-4 py-3.5 text-center">
              <div className="text-[11px] font-medium text-[#64748B] truncate">{m.label}</div>
              <div className={`text-xl font-bold tabular-nums mt-0.5 ${m.cls}`}>{m.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Chart + Quick Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="mp-card p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#134052]">
              {pickLang(lang, 'Bookings & Issued Certificates by Branch', 'ការកក់ និងវិញ្ញាបនបត្រតាមសាខា', '各分中心预约与发证量')}
            </h2>
            <div className="inline-flex items-center gap-3 text-[11px] font-semibold text-[#475569]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0D8A7E]" />
                {pickLang(lang, 'Bookings', 'ការកក់', '预约量')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#EAB85E]" />
                {pickLang(lang, 'Issued Certificates', 'វិញ្ញាបនបត្របានចេញ', '已发证书')}
              </span>
            </div>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6EBF0" />
                <XAxis dataKey="name" tick={{fontSize: 11, fill: '#475569'}} />
                <YAxis allowDecimals={false} tick={{fontSize: 11, fill: '#475569'}} />
                <Tooltip
                  content={({active, payload}) => {
                    if (!active || !payload?.length) return null;
                    const row = payload[0]?.payload as (typeof chartData)[number];
                    return (
                      <div className="rounded-xl bg-white border border-[#E6EBF0] shadow-lg px-3.5 py-2.5 text-xs space-y-1">
                        <div className="font-bold text-[#134052]">{row.name} · {row.fullName}</div>
                        <div className="flex items-center justify-between gap-4 tabular-nums">
                          <span className="inline-flex items-center gap-1.5 text-[#475569]">
                            <span className="w-2 h-2 rounded-full bg-[#0D8A7E]" /> Bookings
                          </span>
                          <strong className="text-[#0F172A]">{row.bookings}</strong>
                        </div>
                        <div className="flex items-center justify-between gap-4 tabular-nums">
                          <span className="inline-flex items-center gap-1.5 text-[#475569]">
                            <span className="w-2 h-2 rounded-full bg-[#EAB85E]" /> Issued Certificates
                          </span>
                          <strong className="text-[#0F172A]">{row.certs}</strong>
                        </div>
                        <div className="pt-1 border-t border-[#E6EBF0] flex items-center justify-between gap-4 tabular-nums">
                          <span className="text-[#64748B]">Pass Rate</span>
                          <strong className="text-[#0D8A7E]">
                            {row.passRate !== null ? `${row.passRate}% (${row.evaluated} graded)` : 'No results yet'}
                          </strong>
                        </div>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="bookings" name="Bookings" fill="#0D8A7E" radius={[6, 6, 0, 0]} />
                <Bar dataKey="certs" name="Issued Certificates" fill="#EAB85E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="mp-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#134052]">
              {pickLang(lang, "Today's Scheduled Tests", 'ការប្រឡងថ្ងៃនេះ', '今日预约考评')} ({TODAY_ISO})
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('test-bookings')}
              className="text-xs font-semibold text-[#0D8A7E] hover:underline cursor-pointer"
            >
              {pickLang(lang, 'Manage all', 'គ្រប់គ្រងទាំងអស់', '管理全部')}
            </button>
          </div>
          <div className="divide-y divide-[#E6EBF0] text-xs">
            {bookings.filter((b) => b.date === TODAY_ISO).slice(0, 6).map((b) => {
              const a = assessments.find((x) => x.id === b.assessmentId);
              const c = centers.find((x) => x.id === b.centerId);
              return (
                <div key={b.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#134052] truncate">
                      {b.candidateName} · <span className="font-mono text-[10.5px] text-[#64748B]">{b.id}</span>
                    </div>
                    <div className="text-[11px] text-[#64748B] truncate">
                      {a ? pickLang(lang, a.nameEn, a.nameKm, a.nameZh) : b.assessmentId} · {c?.branchCode} · {b.timeSlot}
                    </div>
                  </div>
                  <BookingStatusBadge status={b.status} lang={lang} />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ───────────────────────────────────────────────────────────────────────────
 * B. TEST CENTER MANAGEMENT (CRUD)
 * ─────────────────────────────────────────────────────────────────────────── */
export const TestCentersAdminView: React.FC<{
  centers: TestCenter[];
  staff?: TestCenterStaff[];
  assessments: SkillAssessment[];
  schedules?: TestSchedule[];
  bookings: TestBooking[];
  lang: Language;
  onSaveCenter: (center: Omit<TestCenter, 'id'>, existingId?: string) => void;
  onToggleCenterActive: (centerId: string) => void;
  onSaveStaffMember?: (data: Omit<TestCenterStaff, 'id'>, existingId?: string) => void;
  onToggleStaffActive?: (staffId: string) => void;
  onSaveScheduleSlot?: (data: Omit<TestSchedule, 'id' | 'bookedCount'>, existingId?: string) => void;
  onToggleScheduleStatus?: (scheduleId: string) => void;
  onOpenOnMap: () => void;
}> = ({
  centers,
  staff = [],
  assessments,
  schedules = [],
  bookings,
  lang,
  onSaveCenter,
  onToggleCenterActive,
  onSaveStaffMember,
  onToggleStaffActive,
  onSaveScheduleSlot,
  onToggleScheduleStatus,
  onOpenOnMap,
}) => {
  const [subTab, setSubTab] = useState<'branches' | 'assessors' | 'schedules'>('branches');
  const [editing, setEditing] = useState<TestCenter | null>(null);
  const [creating, setCreating] = useState(false);

  // Assessor modal state
  const [staffModalOpen, setStaffModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<TestCenterStaff | null>(null);
  const [staffForm, setStaffForm] = useState({
    name: '',
    centerId: centers[0]?.id ?? 'TC-PP-01',
    role: 'assessor' as TestCenterStaff['role'],
    phone: '',
    authorizedAssessmentIds: [] as string[],
    active: true,
  });

  // Schedule slot modal state
  const [schedModalOpen, setSchedModalOpen] = useState(false);
  const [editingSched, setEditingSched] = useState<TestSchedule | null>(null);
  const [schedFilterCenter, setSchedFilterCenter] = useState('all');
  const [schedForm, setSchedForm] = useState({
    centerId: centers[0]?.id ?? 'TC-PP-01',
    assessmentId: assessments[0]?.id ?? 'SA-BARISTA',
    date: TODAY_ISO,
    startTime: '09:00',
    endTime: '10:00',
    capacity: 6,
    status: 'open' as TestSchedule['status'],
  });

  // Branch-scoped drawers (quick Assessors & Schedules actions on each branch card)
  const [drawerCenter, setDrawerCenter] = useState<{center: TestCenter; kind: 'assessors' | 'schedules'} | null>(null);

  const openCreateStaff = (defaultCenterId?: string) => {
    setEditingStaff(null);
    setStaffForm({
      name: '',
      centerId: defaultCenterId ?? centers[0]?.id ?? 'TC-PP-01',
      role: 'assessor',
      phone: '',
      authorizedAssessmentIds: assessments.slice(0, 2).map((a) => a.id),
      active: true,
    });
    setStaffModalOpen(true);
  };
  const openEditStaff = (s: TestCenterStaff) => {
    setEditingStaff(s);
    setStaffForm({
      name: s.name,
      centerId: s.centerId,
      role: s.role,
      phone: s.phone,
      authorizedAssessmentIds: [...s.authorizedAssessmentIds],
      active: s.active,
    });
    setStaffModalOpen(true);
  };

  const openCreateSched = (defaultCenterId?: string) => {
    setEditingSched(null);
    setSchedForm({
      centerId: defaultCenterId ?? centers[0]?.id ?? 'TC-PP-01',
      assessmentId: assessments[0]?.id ?? 'SA-BARISTA',
      date: TODAY_ISO,
      startTime: '09:00',
      endTime: '10:00',
      capacity: 6,
      status: 'open',
    });
    setSchedModalOpen(true);
  };
  const openEditSched = (s: TestSchedule) => {
    setEditingSched(s);
    setSchedForm({
      centerId: s.centerId,
      assessmentId: s.assessmentId,
      date: s.date,
      startTime: s.startTime,
      endTime: s.endTime,
      capacity: s.capacity,
      status: s.status,
    });
    setSchedModalOpen(true);
  };

  const blankForm = {
    branchCode: '',
    nameEn: '',
    nameKm: '',
    nameZh: '',
    addressEn: '',
    addressKm: '',
    addressZh: '',
    districtId: 'boeng-keng-kang',
    lat: 11.5564,
    lng: 104.9282,
    phone: '+855 23 900 199',
    openingHours: '08:00–17:30',
    availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    maxDailyCapacity: 20,
    facilitiesText: 'Espresso Station, POS Desk',
    supportedAssessmentIds: ['SA-BARISTA', 'SA-POS'] as string[],
    managerName: '',
    photoUrl: '',
    active: true,
  };
  const [form, setForm] = useState(blankForm);

  const openCreate = () => {
    setEditing(null);
    setForm(blankForm);
    setCreating(true);
  };
  const openEdit = (c: TestCenter) => {
    setEditing(c);
    setForm({
      branchCode: c.branchCode,
      nameEn: c.nameEn,
      nameKm: c.nameKm,
      nameZh: c.nameZh,
      addressEn: c.addressEn,
      addressKm: c.addressKm,
      addressZh: c.addressZh,
      districtId: c.districtId,
      lat: c.lat,
      lng: c.lng,
      phone: c.phone,
      openingHours: c.openingHours,
      availableDays: [...c.availableDays],
      maxDailyCapacity: c.maxDailyCapacity,
      facilitiesText: c.facilities.join(', '),
      supportedAssessmentIds: [...c.supportedAssessmentIds],
      managerName: c.managerName,
      photoUrl: c.photoUrl ?? '',
      active: c.active,
    });
    setCreating(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nameEn.trim() || !form.branchCode.trim()) return;
    onSaveCenter(
      {
        branchCode: form.branchCode.trim().toUpperCase(),
        nameEn: form.nameEn.trim(),
        nameKm: form.nameKm.trim() || form.nameEn.trim(),
        nameZh: form.nameZh.trim() || form.nameEn.trim(),
        addressEn: form.addressEn.trim(),
        addressKm: form.addressKm.trim() || form.addressEn.trim(),
        addressZh: form.addressZh.trim() || form.addressEn.trim(),
        districtId: form.districtId,
        lat: Number(form.lat) || 11.5564,
        lng: Number(form.lng) || 104.9282,
        phone: form.phone.trim(),
        openingHours: form.openingHours.trim(),
        availableDays: form.availableDays,
        maxDailyCapacity: Math.max(1, Number(form.maxDailyCapacity) || 10),
        facilities: form.facilitiesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        supportedAssessmentIds: form.supportedAssessmentIds,
        managerName: form.managerName.trim() || 'Branch Manager',
        photoUrl: form.photoUrl || undefined,
        active: form.active,
      },
      editing?.id,
    );
    setCreating(false);
    setEditing(null);
  };

  const filteredSchedules = schedules.filter(
    (s) => schedFilterCenter === 'all' || s.centerId === schedFilterCenter,
  );

  return (
    <div className="px-4 sm:px-6 py-6 space-y-5 max-w-[1380px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#134052]">
            {pickLang(lang, 'Test Center Management', 'គ្រប់គ្រងមជ្ឈមណ្ឌលប្រឡង', '考评中心管理')}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B]">
            {pickLang(lang, 'Manage branch locations, authorized assessors & grading scopes, and live test schedule slots.', 'គ្រប់គ្រងសាខា អ្នកវាយតម្លៃ និងកាលវិភាគប្រឡង។', '统一管理分中心、考官授权范围以及实时考评排期时段。')}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onOpenOnMap}
            className="h-9 px-3.5 rounded-xl border border-[#0D8A7E] text-[#0D8A7E] hover:bg-[#EAF7F5] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5" />
            {pickLang(lang, 'View on Map', 'មើលលើផែនទី', '在地图查看')}
          </button>
          {subTab === 'branches' && (
            <button
              type="button"
              onClick={openCreate}
              className="h-9 px-4 rounded-xl bg-[#0D8A7E] hover:bg-[#0B6E65] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              {pickLang(lang, 'Add Test Center', 'បន្ថែមមជ្ឈមណ្ឌល', '新增考评中心')}
            </button>
          )}
          {subTab === 'assessors' && onSaveStaffMember && (
            <button
              type="button"
              onClick={() => openCreateStaff()}
              className="h-9 px-4 rounded-xl bg-[#0D8A7E] hover:bg-[#0B6E65] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              {pickLang(lang, 'Assign Staff / Assessor', 'បន្ថែមអ្នកវាយតម្លៃ', '指派考官/工作人员')}
            </button>
          )}
          {subTab === 'schedules' && onSaveScheduleSlot && (
            <button
              type="button"
              onClick={() => openCreateSched()}
              className="h-9 px-4 rounded-xl bg-[#0D8A7E] hover:bg-[#0B6E65] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              {pickLang(lang, 'Add Schedule Slot', 'បន្ថែមវេនប្រឡង', '新增排期时段')}
            </button>
          )}
        </div>
      </div>

      {/* Sub-Tabs: Branches | Assessors | Test Schedules */}
      <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F1F5F9] border border-[#E6EBF0] text-xs">
        {(
          [
            {id: 'branches', label: pickLang(lang, 'Branches', 'សាខា', '分中心'), count: centers.length, Icon: Building2},
            {id: 'assessors', label: pickLang(lang, 'Assessors & Staff', 'អ្នកវាយតម្លៃ និងបុគ្គលិក', '考官与授权范围'), count: staff.length, Icon: Users},
            {id: 'schedules', label: pickLang(lang, 'Test Schedules', 'កាលវិភាគប្រឡង', '考评排期时段'), count: schedules.length, Icon: Calendar},
          ] as const
        ).map(({id, label, count, Icon}) => (
          <button
            key={id}
            type="button"
            onClick={() => setSubTab(id)}
            className={`px-3.5 py-2 rounded-lg font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap ${
              subTab === id
                ? 'bg-white text-[#0D8A7E] shadow-sm'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
            <span className="font-mono text-[10.5px] opacity-75">({count})</span>
          </button>
        ))}
      </div>

      {subTab === 'assessors' && (
        <div className="mp-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#F8FAFB] border-b border-[#E6EBF0] text-[10.5px] font-semibold text-[#64748B] uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">{pickLang(lang, 'Staff Member', 'បុគ្គលិក', '姓名')}</th>
                  <th className="py-3 px-3">{pickLang(lang, 'Role', 'តួនាទី', '角色')}</th>
                  <th className="py-3 px-3">{pickLang(lang, 'Branch', 'សាខា', '所属中心')}</th>
                  <th className="py-3 px-3">{pickLang(lang, 'Authorized Skills (Grading Scope)', 'ជំនាញអនុញ្ញាតឱ្យវាយតម្លៃ', '授权评分技能范围')}</th>
                  <th className="py-3 px-3">{pickLang(lang, 'Status', 'ស្ថានភាព', '状态')}</th>
                  <th className="py-3 px-4 text-right">{pickLang(lang, 'Actions', 'សកម្មភាព', '操作')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6EBF0]">
                {staff.map((st) => {
                  const center = centers.find((c) => c.id === st.centerId);
                  return (
                    <tr key={st.id} className="hover:bg-[#F8FAFB]">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#0F172A]">{st.name}</div>
                        <div className="text-[11px] text-[#64748B] font-mono">{st.id} · {st.phone}</div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#F1F5F9] text-[#475569] capitalize">
                          {st.role.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-medium text-[#134052]">{center?.branchCode ?? st.centerId}</td>
                      <td className="py-3 px-3">
                        {st.role === 'manager' ? (
                          <span className="text-[11px] font-semibold text-[#0D8A7E]">
                            {pickLang(lang, 'All assessments (Manager override)', 'ជំនាញទាំងអស់ (អ្នកគ្រប់គ្រង)', '全部技能（负责人权限）')}
                          </span>
                        ) : st.authorizedAssessmentIds.length === 0 ? (
                          <span className="text-[11px] text-[#64748B]">—</span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {st.authorizedAssessmentIds.map((aid) => {
                              const a = assessments.find((x) => x.id === aid);
                              return (
                                <span key={aid} className="px-2 py-0.5 rounded-full bg-[#EAF7F5] text-[#0D8A7E] text-[10.5px] font-semibold border border-[#0D8A7E]/25">
                                  {a?.code ?? aid}
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold border ${st.active ? 'bg-[#EAF7F5] text-[#0D8A7E] border-[#0D8A7E]/25' : 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]'}`}>
                          {st.active ? pickLang(lang, 'Active', 'សកម្ម', '启用') : pickLang(lang, 'Inactive', 'អសកម្ម', '停用')}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex justify-end gap-1.5">
                          {onSaveStaffMember && (
                            <button type="button" onClick={() => openEditStaff(st)} className="h-7 px-2.5 rounded-lg border border-[#E6EBF0] bg-white hover:bg-[#F8FAFB] text-[11px] font-medium cursor-pointer inline-flex items-center gap-1">
                              <Edit3 className="w-3 h-3" /> {pickLang(lang, 'Edit', 'កែ', '编辑')}
                            </button>
                          )}
                          {onToggleStaffActive && (
                            <button type="button" onClick={() => onToggleStaffActive(st.id)} className={`h-7 px-2.5 rounded-lg text-[11px] font-semibold cursor-pointer border ${st.active ? 'bg-[#FEF2F2] text-[#DC2626] border-[#DC2626]/25' : 'bg-[#EAF7F5] text-[#0D8A7E] border-[#0D8A7E]/25'}`}>
                              {st.active ? pickLang(lang, 'Disable', 'បិទ', '停用') : pickLang(lang, 'Enable', 'បើក', '启用')}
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
      )}

      {subTab === 'schedules' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <select
              value={schedFilterCenter}
              onChange={(e) => setSchedFilterCenter(e.target.value)}
              className="h-9 px-3 rounded-xl border border-[#E6EBF0] bg-white"
            >
              <option value="all">{pickLang(lang, 'All Branches', 'គ្រប់សាខា', '全部分中心')}</option>
              {centers.map((c) => (
                <option key={c.id} value={c.id}>{c.branchCode} · {pickLang(lang, c.nameEn, c.nameKm, c.nameZh)}</option>
              ))}
            </select>
            <span className="text-[#64748B]">
              {pickLang(lang, 'Synced live with Job Seeker booking wizard & Admin capacity checks.', 'ភ្ជាប់ផ្ទាល់ជាមួយការកក់របស់អ្នកស្វែងរកការងារ។', '与求职端预约向导及容量校验实时同步。')}
            </span>
          </div>
          <div className="mp-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-[#F8FAFB] border-b border-[#E6EBF0] text-[10.5px] font-semibold text-[#64748B] uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Slot ID</th>
                    <th className="py-3 px-3">{pickLang(lang, 'Branch', 'សាខា', '分中心')}</th>
                    <th className="py-3 px-3">{pickLang(lang, 'Skill Assessment', 'ជំនាញ', '测评项目')}</th>
                    <th className="py-3 px-3">{pickLang(lang, 'Date & Time', 'កាលបរិច្ឆេទ / ម៉ោង', '日期与时段')}</th>
                    <th className="py-3 px-3 text-center">{pickLang(lang, 'Booked / Cap', 'ចំនួនកក់ / សមត្ថភាព', '已约 / 容量')}</th>
                    <th className="py-3 px-3">{pickLang(lang, 'Status', 'ស្ថានភាព', '状态')}</th>
                    <th className="py-3 px-4 text-right">{pickLang(lang, 'Actions', 'សកម្មភាព', '操作')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6EBF0] tabular-nums">
                  {filteredSchedules.map((sch) => {
                    const center = centers.find((c) => c.id === sch.centerId);
                    const skill = assessments.find((a) => a.id === sch.assessmentId);
                    const pct = Math.min(100, Math.round((sch.bookedCount / Math.max(1, sch.capacity)) * 100));
                    return (
                      <tr key={sch.id} className="hover:bg-[#F8FAFB]">
                        <td className="py-3 px-4 font-mono font-semibold text-[#134052]">{sch.id}</td>
                        <td className="py-3 px-3 font-medium">{center?.branchCode ?? sch.centerId}</td>
                        <td className="py-3 px-3">{skill ? pickLang(lang, skill.nameEn, skill.nameKm, skill.nameZh) : sch.assessmentId}</td>
                        <td className="py-3 px-3 font-mono">{sch.date} · {sch.startTime}–{sch.endTime}</td>
                        <td className="py-3 px-3">
                          <div className="flex flex-col items-center gap-1">
                            <span className="font-semibold text-[#0F172A]">{sch.bookedCount} / {sch.capacity}</span>
                            <div className="w-20 h-1.5 rounded-full bg-[#E6EBF0] overflow-hidden">
                              <div className={`h-full ${pct >= 100 ? 'bg-[#DC2626]' : 'bg-[#0D8A7E]'}`} style={{width: `${pct}%`}} />
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold border capitalize ${
                            sch.status === 'open'
                              ? 'bg-[#EAF7F5] text-[#0D8A7E] border-[#0D8A7E]/25'
                              : sch.status === 'full'
                                ? 'bg-[#FEF6E6] text-[#B45309] border-[#EAB85E]/50'
                                : 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]'
                          }`}>
                            {sch.status}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex justify-end gap-1.5">
                            {onSaveScheduleSlot && (
                              <button type="button" onClick={() => openEditSched(sch)} className="h-7 px-2.5 rounded-lg border border-[#E6EBF0] bg-white hover:bg-[#F8FAFB] text-[11px] font-medium cursor-pointer inline-flex items-center gap-1">
                                <Edit3 className="w-3 h-3" /> {pickLang(lang, 'Edit', 'កែ', '编辑')}
                              </button>
                            )}
                            {onToggleScheduleStatus && (
                              <button type="button" onClick={() => onToggleScheduleStatus(sch.id)} className={`h-7 px-2.5 rounded-lg text-[11px] font-semibold cursor-pointer border ${sch.status === 'closed' ? 'bg-[#EAF7F5] text-[#0D8A7E] border-[#0D8A7E]/25' : 'bg-[#FEF2F2] text-[#DC2626] border-[#DC2626]/25'}`}>
                                {sch.status === 'closed' ? pickLang(lang, 'Open', 'បើក', '开启') : pickLang(lang, 'Disable', 'បិទ', '关闭')}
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
        </div>
      )}

      {subTab === 'branches' && <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {centers.map((c) => {
          const dist = DISTRICT_BY_ID[c.districtId];
          const todayCount = bookings.filter((b) => b.centerId === c.id && b.date === TODAY_ISO && b.status !== 'cancelled').length;
          const capPct = Math.min(100, Math.round((todayCount / Math.max(1, c.maxDailyCapacity)) * 100));
          const capBarColor =
            capPct > 90 ? 'bg-[#DC2626]' : capPct >= 75 ? 'bg-[#EAB85E]' : 'bg-[#0D8A7E]';
          const branchStaffCount = staff.filter((s) => s.centerId === c.id).length;
          const branchSlotCount = schedules.filter((s) => s.centerId === c.id).length;
          return (
            <div key={c.id} className="mp-card overflow-hidden flex flex-col">
              {c.photoUrl && (
                <img src={c.photoUrl} alt={c.nameEn} className="w-full h-36 object-cover border-b border-[#E6EBF0]" />
              )}
              <div className="p-5 space-y-3 flex-1 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10.5px] font-bold px-2 py-0.5 rounded bg-[#FEF6E6] text-[#B45309] border border-[#EAB85E]/40">
                        {c.branchCode}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold border ${c.active ? 'bg-[#EAF7F5] text-[#0D8A7E] border-[#0D8A7E]/25' : 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]'}`}>
                        {c.active ? pickLang(lang, 'Active', 'សកម្ម', '启用') : pickLang(lang, 'Inactive', 'អសកម្ម', '停用')}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-[#134052] mt-1.5">
                      {pickLang(lang, c.nameEn, c.nameKm, c.nameZh)}
                    </h3>
                  </div>
                </div>
                <p className="text-[#475569]">{pickLang(lang, c.addressEn, c.addressKm, c.addressZh)}</p>
                <div className="grid grid-cols-2 gap-2 text-[11px] text-[#64748B] bg-[#F8FAFB] rounded-xl p-3 border border-[#E6EBF0]">
                  <div><strong>District:</strong> {dist ? pickLang(lang, dist.nameEn, dist.nameKm) : c.districtId}</div>
                  <div><strong>Hours:</strong> {c.openingHours}</div>
                  <div className="col-span-2 flex items-center gap-2.5">
                    <span className="shrink-0">
                      <strong>Capacity:</strong>{' '}
                      <span className="font-semibold text-[#0F172A] tabular-nums">
                        {todayCount}/{c.maxDailyCapacity}
                      </span>{' '}
                      today
                    </span>
                    <div className="flex-1 h-2 rounded-full bg-[#E6EBF0] overflow-hidden min-w-[80px]">
                      <div
                        className={`h-full rounded-full transition-all ${capBarColor}`}
                        style={{width: `${capPct}%`}}
                      />
                    </div>
                    <span className={`font-mono text-[10px] font-bold shrink-0 ${capPct > 90 ? 'text-[#DC2626]' : capPct >= 75 ? 'text-[#B45309]' : 'text-[#0D8A7E]'}`}>
                      {capPct}%
                    </span>
                  </div>
                  <div><strong>Manager:</strong> {c.managerName}</div>
                  <div><strong>Phone:</strong> {c.phone}</div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {c.availableDays.map((d) => (
                    <span key={d} className="px-2 py-0.5 rounded bg-[#F1F5F9] text-[#475569] text-[10px] font-medium">{d}</span>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {c.supportedAssessmentIds.map((aid) => {
                    const a = assessments.find((x) => x.id === aid);
                    return (
                      <span key={aid} className="px-2 py-0.5 rounded-full bg-[#EAF7F5] text-[#0D8A7E] border border-[#0D8A7E]/25 text-[10.5px] font-semibold">
                        {a?.code ?? aid}
                      </span>
                    );
                  })}
                </div>
              </div>
              <div className="px-5 py-3 bg-[#F8FAFB] border-t border-[#E6EBF0] flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDrawerCenter({center: c, kind: 'assessors'})}
                    className="h-8 px-2.5 rounded-xl border border-[#0D8A7E]/30 bg-white hover:bg-[#EAF7F5] text-[#0D8A7E] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5" />
                    {pickLang(lang, 'Assessors', 'អ្នកវាយតម្លៃ', '考官')}
                    <span className="font-mono text-[10px] opacity-80">({branchStaffCount})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawerCenter({center: c, kind: 'schedules'})}
                    className="h-8 px-2.5 rounded-xl border border-[#EAB85E]/50 bg-white hover:bg-[#FEF6E6] text-[#B45309] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    {pickLang(lang, 'Schedules', 'កាលវិភាគ', '排期')}
                    <span className="font-mono text-[10px] opacity-80">({branchSlotCount})</span>
                  </button>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(c)}
                    className="h-8 px-2.5 rounded-xl border border-[#E6EBF0] bg-white hover:bg-[#F1F5F9] text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> {pickLang(lang, 'Edit', 'កែប្រែ', '编辑')}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleCenterActive(c.id)}
                    className={`h-8 px-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 cursor-pointer border ${
                      c.active
                        ? 'bg-[#FEF2F2] text-[#DC2626] border-[#DC2626]/25 hover:bg-[#FEE2E2]'
                        : 'bg-[#EAF7F5] text-[#0D8A7E] border-[#0D8A7E]/25 hover:bg-[#D1F0EC]'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                    {c.active ? pickLang(lang, 'Deactivate', 'បិទ', '停用') : pickLang(lang, 'Activate', 'បើក', '启用')}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>}

      {/* Branch-scoped Quick Drawer for Assessors & Schedules */}
      {drawerCenter && (
        <div
          className="fixed inset-0 z-40 flex justify-end bg-slate-900/40"
          onClick={() => setDrawerCenter(null)}
        >
          <aside
            className="w-full max-w-lg bg-white h-full shadow-2xl border-l border-[#E6EBF0] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 apmp-teal-gradient border-b-2 border-[#EAB85E] text-white flex items-center justify-between shrink-0">
              <div>
                <div className="text-[10.5px] font-mono text-[#EAB85E]">{drawerCenter.center.branchCode}</div>
                <h2 className="text-sm font-semibold">
                  {drawerCenter.kind === 'assessors'
                    ? pickLang(lang, 'Branch Assessors & Grading Scope', 'អ្នកវាយតម្លៃតាមសាខា', '分中心考官与评分范围')
                    : pickLang(lang, 'Branch Test Schedule Slots', 'កាលវិភាគប្រឡងតាមសាខា', '分中心考评排期')}
                </h2>
                <p className="text-[11px] text-white/80">
                  {pickLang(lang, drawerCenter.center.nameEn, drawerCenter.center.nameKm, drawerCenter.center.nameZh)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerCenter(null)}
                className="w-7 h-7 rounded-lg hover:bg-white/15 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-3 bg-[#F8FAFB] border-b border-[#E6EBF0] flex items-center justify-between gap-2 shrink-0 text-xs">
              <div className="inline-flex rounded-lg bg-[#F1F5F9] p-0.5 border border-[#E6EBF0]">
                <button
                  type="button"
                  onClick={() => setDrawerCenter({...drawerCenter, kind: 'assessors'})}
                  className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${drawerCenter.kind === 'assessors' ? 'bg-white text-[#0D8A7E] shadow-sm' : 'text-[#475569]'}`}
                >
                  Assessors
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerCenter({...drawerCenter, kind: 'schedules'})}
                  className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${drawerCenter.kind === 'schedules' ? 'bg-white text-[#0D8A7E] shadow-sm' : 'text-[#475569]'}`}
                >
                  Schedules
                </button>
              </div>
              {drawerCenter.kind === 'assessors' && onSaveStaffMember && (
                <button
                  type="button"
                  onClick={() => openCreateStaff(drawerCenter.center.id)}
                  className="h-8 px-3 rounded-lg bg-[#0D8A7E] hover:bg-[#0B6E65] text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Assign Assessor
                </button>
              )}
              {drawerCenter.kind === 'schedules' && onSaveScheduleSlot && (
                <button
                  type="button"
                  onClick={() => openCreateSched(drawerCenter.center.id)}
                  className="h-8 px-3 rounded-lg bg-[#0D8A7E] hover:bg-[#0B6E65] text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Slot
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto gov-scroll p-5 space-y-3 text-xs">
              {drawerCenter.kind === 'assessors' ? (
                staff.filter((s) => s.centerId === drawerCenter.center.id).length === 0 ? (
                  <p className="text-[#64748B] py-6 text-center">No staff assigned to this branch yet.</p>
                ) : (
                  staff
                    .filter((s) => s.centerId === drawerCenter.center.id)
                    .map((st) => (
                      <div key={st.id} className="p-3.5 rounded-xl border border-[#E6EBF0] bg-[#F8FAFB] space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-semibold text-[#0F172A]">{st.name}</div>
                            <div className="text-[11px] text-[#64748B] font-mono capitalize">{st.role.replace('_', ' ')} · {st.phone}</div>
                          </div>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${st.active ? 'bg-[#EAF7F5] text-[#0D8A7E] border-[#0D8A7E]/25' : 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]'}`}>
                            {st.active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {st.role === 'manager' ? (
                            <span className="text-[11px] font-semibold text-[#0D8A7E]">All assessments (Manager override)</span>
                          ) : (
                            assessments.map((a) => {
                              const enabled = st.authorizedAssessmentIds.includes(a.id);
                              return (
                                <button
                                  key={a.id}
                                  type="button"
                                  onClick={() => {
                                    if (!onSaveStaffMember) return;
                                    const nextIds = enabled
                                      ? st.authorizedAssessmentIds.filter((x) => x !== a.id)
                                      : [...st.authorizedAssessmentIds, a.id];
                                    onSaveStaffMember(
                                      {
                                        name: st.name,
                                        centerId: st.centerId,
                                        role: st.role,
                                        phone: st.phone,
                                        authorizedAssessmentIds: nextIds,
                                        active: st.active,
                                      },
                                      st.id,
                                    );
                                  }}
                                  className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold border cursor-pointer ${
                                    enabled
                                      ? 'bg-[#0D8A7E] text-white border-[#0D8A7E]'
                                      : 'bg-white text-[#64748B] border-[#E6EBF0] hover:border-[#0D8A7E]'
                                  }`}
                                >
                                  {enabled ? '✓ ' : '+ '}{a.code}
                                </button>
                              );
                            })
                          )}
                        </div>
                        <div className="flex justify-end gap-1.5 pt-1 border-t border-[#E6EBF0]">
                          {onSaveStaffMember && (
                            <button type="button" onClick={() => openEditStaff(st)} className="h-7 px-2.5 rounded-lg border border-[#E6EBF0] bg-white text-[11px] font-medium cursor-pointer">
                              Edit
                            </button>
                          )}
                          {onToggleStaffActive && (
                            <button type="button" onClick={() => onToggleStaffActive(st.id)} className={`h-7 px-2.5 rounded-lg text-[11px] font-semibold cursor-pointer border ${st.active ? 'bg-[#FEF2F2] text-[#DC2626] border-[#DC2626]/25' : 'bg-[#EAF7F5] text-[#0D8A7E] border-[#0D8A7E]/25'}`}>
                              {st.active ? 'Remove / Disable' : 'Re-enable'}
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                )
              ) : schedules.filter((s) => s.centerId === drawerCenter.center.id).length === 0 ? (
                <p className="text-[#64748B] py-6 text-center">No test slots scheduled for this branch yet.</p>
              ) : (
                schedules
                  .filter((s) => s.centerId === drawerCenter.center.id)
                  .map((sch) => {
                    const skill = assessments.find((a) => a.id === sch.assessmentId);
                    const pct = Math.min(100, Math.round((sch.bookedCount / Math.max(1, sch.capacity)) * 100));
                    return (
                      <div key={sch.id} className="p-3.5 rounded-xl border border-[#E6EBF0] bg-[#F8FAFB] space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-semibold text-[#134052]">{skill ? pickLang(lang, skill.nameEn, skill.nameKm, skill.nameZh) : sch.assessmentId}</div>
                            <div className="text-[11px] font-mono text-[#64748B]">{sch.date} · {sch.startTime}–{sch.endTime}</div>
                          </div>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border capitalize ${
                            sch.status === 'open'
                              ? 'bg-[#EAF7F5] text-[#0D8A7E] border-[#0D8A7E]/25'
                              : sch.status === 'full'
                                ? 'bg-[#FEF6E6] text-[#B45309] border-[#EAB85E]/50'
                                : 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]'
                          }`}>
                            {sch.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 tabular-nums">
                          <span className="text-[11px] font-semibold text-[#0F172A]">{sch.bookedCount}/{sch.capacity} booked</span>
                          <div className="flex-1 h-1.5 rounded-full bg-[#E6EBF0] overflow-hidden">
                            <div className={`h-full ${pct > 90 ? 'bg-[#DC2626]' : pct >= 75 ? 'bg-[#EAB85E]' : 'bg-[#0D8A7E]'}`} style={{width: `${pct}%`}} />
                          </div>
                        </div>
                        <div className="flex justify-end gap-1.5 pt-1 border-t border-[#E6EBF0]">
                          {onSaveScheduleSlot && (
                            <button type="button" onClick={() => openEditSched(sch)} className="h-7 px-2.5 rounded-lg border border-[#E6EBF0] bg-white text-[11px] font-medium cursor-pointer">
                              Edit Slot
                            </button>
                          )}
                          {onToggleScheduleStatus && (
                            <button type="button" onClick={() => onToggleScheduleStatus(sch.id)} className={`h-7 px-2.5 rounded-lg text-[11px] font-semibold cursor-pointer border ${sch.status === 'closed' ? 'bg-[#EAF7F5] text-[#0D8A7E] border-[#0D8A7E]/25' : 'bg-[#FEF2F2] text-[#DC2626] border-[#DC2626]/25'}`}>
                              {sch.status === 'closed' ? 'Enable' : 'Disable'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
              )}
            </div>
          </aside>
        </div>
      )}

      {staffModalOpen && onSaveStaffMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!staffForm.name.trim()) return;
              onSaveStaffMember(staffForm, editingStaff?.id);
              setStaffModalOpen(false);
            }}
            className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-[#E6EBF0] overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="px-5 py-3.5 apmp-teal-gradient border-b-2 border-[#EAB85E] text-white flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                {editingStaff ? `Edit Staff · ${editingStaff.id}` : 'Assign Test Center Staff / Assessor'}
              </h3>
              <button type="button" onClick={() => setStaffModalOpen(false)} className="cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 overflow-y-auto gov-scroll space-y-3 text-xs">
              <label className="block space-y-1">
                <span className="font-semibold text-[#475569]">Full Name *</span>
                <input required value={staffForm.name} onChange={(e) => setStaffForm({...staffForm, name: e.target.value})} className="w-full h-9 px-3 rounded-xl border border-[#E6EBF0]" />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="font-semibold text-[#475569]">Branch</span>
                  <select value={staffForm.centerId} onChange={(e) => setStaffForm({...staffForm, centerId: e.target.value})} className="w-full h-9 px-2.5 rounded-xl border border-[#E6EBF0] bg-white">
                    {centers.map((c) => <option key={c.id} value={c.id}>{c.branchCode} · {c.nameEn}</option>)}
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="font-semibold text-[#475569]">Role</span>
                  <select value={staffForm.role} onChange={(e) => setStaffForm({...staffForm, role: e.target.value as TestCenterStaff['role']})} className="w-full h-9 px-2.5 rounded-xl border border-[#E6EBF0] bg-white">
                    <option value="assessor">Assessor</option>
                    <option value="manager">Branch Manager</option>
                    <option value="checkin_officer">Check-in Officer</option>
                  </select>
                </label>
              </div>
              <label className="block space-y-1">
                <span className="font-semibold text-[#475569]">Phone</span>
                <input value={staffForm.phone} onChange={(e) => setStaffForm({...staffForm, phone: e.target.value})} className="w-full h-9 px-3 rounded-xl border border-[#E6EBF0]" placeholder="012 800 199" />
              </label>
              {staffForm.role !== 'checkin_officer' && (
                <div className="space-y-1.5">
                  <span className="font-semibold text-[#475569]">Authorized Skill Assessments (Grading Scope)</span>
                  <div className="flex flex-wrap gap-1.5">
                    {assessments.map((a) => {
                      const active = staffForm.authorizedAssessmentIds.includes(a.id);
                      return (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() =>
                            setStaffForm({
                              ...staffForm,
                              authorizedAssessmentIds: active
                                ? staffForm.authorizedAssessmentIds.filter((id) => id !== a.id)
                                : [...staffForm.authorizedAssessmentIds, a.id],
                            })
                          }
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                            active ? 'bg-[#0D8A7E] text-white border-[#0D8A7E]' : 'bg-white text-[#475569] border-[#E6EBF0]'
                          }`}
                        >
                          {a.code} · {a.nameEn}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
            <div className="px-5 py-3 bg-[#F8FAFB] border-t border-[#E6EBF0] flex justify-end gap-2">
              <button type="button" onClick={() => setStaffModalOpen(false)} className="h-9 px-3 rounded-xl border border-[#E6EBF0] bg-white text-xs cursor-pointer">Cancel</button>
              <button type="submit" className="h-9 px-4 rounded-xl bg-[#0D8A7E] text-white text-xs font-semibold cursor-pointer">
                {editingStaff ? 'Save Staff' : 'Assign Staff'}
              </button>
            </div>
          </form>
        </div>
      )}

      {schedModalOpen && onSaveScheduleSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSaveScheduleSlot(schedForm, editingSched?.id);
              setSchedModalOpen(false);
            }}
            className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[#E6EBF0] overflow-hidden"
          >
            <div className="px-5 py-3.5 apmp-teal-gradient border-b-2 border-[#EAB85E] text-white flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                {editingSched ? `Edit Slot · ${editingSched.id}` : 'Create Test Schedule Slot'}
              </h3>
              <button type="button" onClick={() => setSchedModalOpen(false)} className="cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <label className="block space-y-1">
                <span className="font-semibold text-[#475569]">Branch</span>
                <select value={schedForm.centerId} onChange={(e) => setSchedForm({...schedForm, centerId: e.target.value})} className="w-full h-9 px-2.5 rounded-xl border border-[#E6EBF0] bg-white">
                  {centers.map((c) => <option key={c.id} value={c.id}>{c.branchCode} · {c.nameEn}</option>)}
                </select>
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-[#475569]">Skill Assessment</span>
                <select value={schedForm.assessmentId} onChange={(e) => setSchedForm({...schedForm, assessmentId: e.target.value})} className="w-full h-9 px-2.5 rounded-xl border border-[#E6EBF0] bg-white">
                  {assessments.map((a) => <option key={a.id} value={a.id}>{a.code} · {a.nameEn}</option>)}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="font-semibold text-[#475569]">Date</span>
                  <input type="date" required value={schedForm.date} onChange={(e) => setSchedForm({...schedForm, date: e.target.value})} className="w-full h-9 px-2.5 rounded-xl border border-[#E6EBF0]" />
                </label>
                <label className="block space-y-1">
                  <span className="font-semibold text-[#475569]">Max Capacity</span>
                  <input type="number" min={1} max={100} required value={schedForm.capacity} onChange={(e) => setSchedForm({...schedForm, capacity: Number(e.target.value) || 1})} className="w-full h-9 px-2.5 rounded-xl border border-[#E6EBF0]" />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="font-semibold text-[#475569]">Start Time</span>
                  <input type="time" required value={schedForm.startTime} onChange={(e) => setSchedForm({...schedForm, startTime: e.target.value})} className="w-full h-9 px-2.5 rounded-xl border border-[#E6EBF0]" />
                </label>
                <label className="block space-y-1">
                  <span className="font-semibold text-[#475569]">End Time</span>
                  <input type="time" required value={schedForm.endTime} onChange={(e) => setSchedForm({...schedForm, endTime: e.target.value})} className="w-full h-9 px-2.5 rounded-xl border border-[#E6EBF0]" />
                </label>
              </div>
            </div>
            <div className="px-5 py-3 bg-[#F8FAFB] border-t border-[#E6EBF0] flex justify-end gap-2">
              <button type="button" onClick={() => setSchedModalOpen(false)} className="h-9 px-3 rounded-xl border border-[#E6EBF0] bg-white text-xs cursor-pointer">Cancel</button>
              <button type="submit" className="h-9 px-4 rounded-xl bg-[#0D8A7E] text-white text-xs font-semibold cursor-pointer">
                {editingSched ? 'Save Slot' : 'Create Slot'}
              </button>
            </div>
          </form>
        </div>
      )}

      {creating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form onSubmit={handleSubmit} className="w-full max-w-2xl bg-white rounded-[22px] shadow-2xl border border-[#E2E8F0] overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-5 py-3.5 bg-[#17365D] border-b-2 border-[#EAB85E] text-white flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                {editing ? `Edit Branch · ${editing.branchCode}` : 'Create Test Center Branch'}
              </h3>
              <button type="button" onClick={() => setCreating(false)} className="cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 overflow-y-auto gov-scroll grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Branch Code *</span>
                <input required value={form.branchCode} onChange={(e) => setForm({...form, branchCode: e.target.value})} className="w-full h-9 px-2.5 rounded-xl border border-[#E2E8F0]" placeholder="e.g. CM-05" />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Branch Manager *</span>
                <input required value={form.managerName} onChange={(e) => setForm({...form, managerName: e.target.value})} className="w-full h-9 px-2.5 rounded-xl border border-[#E2E8F0]" />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-medium text-[#475569]">Center Name (English) *</span>
                <input required value={form.nameEn} onChange={(e) => setForm({...form, nameEn: e.target.value})} className="w-full h-9 px-2.5 rounded-xl border border-[#E2E8F0]" />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Center Name (Khmer)</span>
                <input value={form.nameKm} onChange={(e) => setForm({...form, nameKm: e.target.value})} className="w-full h-9 px-2.5 rounded-xl border border-[#E2E8F0]" />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Center Name (Chinese)</span>
                <input value={form.nameZh} onChange={(e) => setForm({...form, nameZh: e.target.value})} className="w-full h-9 px-2.5 rounded-xl border border-[#E2E8F0]" />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-medium text-[#475569]">Address (English) *</span>
                <input required value={form.addressEn} onChange={(e) => setForm({...form, addressEn: e.target.value})} className="w-full h-9 px-2.5 rounded-xl border border-[#E2E8F0]" />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">District</span>
                <select value={form.districtId} onChange={(e) => setForm({...form, districtId: e.target.value})} className="w-full h-9 px-2 rounded-xl border border-[#E2E8F0] bg-white">
                  {PHNOM_PENH_DISTRICTS.map((d) => <option key={d.id} value={d.id}>{d.nameEn}</option>)}
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Contact Phone</span>
                <input value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} className="w-full h-9 px-2.5 rounded-xl border border-[#E2E8F0]" />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">GPS Latitude</span>
                <input type="number" step="0.0001" value={form.lat} onChange={(e) => setForm({...form, lat: Number(e.target.value)})} className="w-full h-9 px-2.5 rounded-xl border border-[#E2E8F0] font-mono" />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">GPS Longitude</span>
                <input type="number" step="0.0001" value={form.lng} onChange={(e) => setForm({...form, lng: Number(e.target.value)})} className="w-full h-9 px-2.5 rounded-xl border border-[#E2E8F0] font-mono" />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Opening Hours</span>
                <input value={form.openingHours} onChange={(e) => setForm({...form, openingHours: e.target.value})} className="w-full h-9 px-2.5 rounded-xl border border-[#E2E8F0]" />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Max Daily Capacity</span>
                <input type="number" min={1} value={form.maxDailyCapacity} onChange={(e) => setForm({...form, maxDailyCapacity: Number(e.target.value)})} className="w-full h-9 px-2.5 rounded-xl border border-[#E2E8F0]" />
              </label>
              <div className="sm:col-span-2 space-y-1.5">
                <span className="font-medium text-[#475569]">Available Testing Days</span>
                <div className="flex flex-wrap gap-1.5">
                  {WEEKDAYS.map((day) => {
                    const active = form.availableDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            availableDays: active
                              ? form.availableDays.filter((d) => d !== day)
                              : [...form.availableDays, day],
                          })
                        }
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${active ? 'bg-[#0D8A7E] text-white border-[#0D8A7E]' : 'bg-white text-[#475569] border-[#E2E8F0]'}`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>
              <label className="sm:col-span-2 space-y-1">
                <span className="font-medium text-[#475569]">Testing Facilities (comma separated)</span>
                <input value={form.facilitiesText} onChange={(e) => setForm({...form, facilitiesText: e.target.value})} className="w-full h-9 px-2.5 rounded-xl border border-[#E2E8F0]" />
              </label>
              <div className="sm:col-span-2 space-y-1.5">
                <span className="font-medium text-[#475569]">Supported Skill Assessments</span>
                <div className="flex flex-wrap gap-1.5">
                  {assessments.map((a) => {
                    const active = form.supportedAssessmentIds.includes(a.id);
                    return (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            supportedAssessmentIds: active
                              ? form.supportedAssessmentIds.filter((id) => id !== a.id)
                              : [...form.supportedAssessmentIds, a.id],
                          })
                        }
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border cursor-pointer ${active ? 'bg-[#17365D] text-white border-[#17365D]' : 'bg-white text-[#475569] border-[#E2E8F0]'}`}
                      >
                        {a.code} · {a.nameEn}
                      </button>
                    );
                  })}
                </div>
              </div>
              <label className="sm:col-span-2 space-y-1">
                <span className="font-medium text-[#475569]">Center Photo (local preview)</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) setForm({...form, photoUrl: URL.createObjectURL(file)});
                  }}
                  className="text-[11px]"
                />
              </label>
            </div>
            <div className="px-5 py-3 bg-[#F8FAFB] border-t border-[#E2E8F0] flex justify-end gap-2">
              <button type="button" onClick={() => setCreating(false)} className="h-9 px-3 rounded-xl border border-[#E2E8F0] bg-white text-xs cursor-pointer">Cancel</button>
              <button type="submit" className="h-9 px-4 rounded-xl bg-[#0D8A7E] text-white text-xs font-semibold cursor-pointer">
                {editing ? 'Save Branch' : 'Create Branch'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* ───────────────────────────────────────────────────────────────────────────
 * C. SKILL ASSESSMENT MANAGEMENT (CRUD + Criteria/Rubric)
 * ─────────────────────────────────────────────────────────────────────────── */
export const SkillAssessmentsAdminView: React.FC<{
  assessments: SkillAssessment[];
  criteria: AssessmentCriterion[];
  centers: TestCenter[];
  lang: Language;
  onSaveAssessment: (
    data: Omit<SkillAssessment, 'id'>,
    newCriteria: Array<{labelEn: string; maxPoints: number}>,
    existingId?: string,
  ) => void;
}> = ({assessments, criteria, centers, lang, onSaveAssessment}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SkillAssessment | null>(null);
  const [form, setForm] = useState({
    code: '',
    categoryKey: 'barista' as SkillAssessment['categoryKey'],
    nameEn: '',
    nameKm: '',
    nameZh: '',
    descriptionEn: '',
    requiredEquipment: 'Espresso Machine, Grinder',
    durationMin: 45,
    feeUsd: 15,
    passingScore: 75,
    rubricNotes: '',
    certificateTitleEn: '',
    validityMonths: 24,
    supportedCenterIds: centers.map((c) => c.id),
    active: true,
  });
  const [criteriaRows, setCriteriaRows] = useState<Array<{labelEn: string; maxPoints: number}>>([
    {labelEn: 'Technical Accuracy', maxPoints: 50},
    {labelEn: 'Safety & Hygiene', maxPoints: 50},
  ]);

  const openEdit = (a: SkillAssessment) => {
    setEditing(a);
    setForm({
      code: a.code,
      categoryKey: a.categoryKey,
      nameEn: a.nameEn,
      nameKm: a.nameKm,
      nameZh: a.nameZh,
      descriptionEn: a.descriptionEn,
      requiredEquipment: a.requiredEquipment.join(', '),
      durationMin: a.durationMin,
      feeUsd: a.feeUsd,
      passingScore: a.passingScore,
      rubricNotes: a.rubricNotes,
      certificateTitleEn: a.certificateTitleEn,
      validityMonths: a.validityMonths ?? 0,
      supportedCenterIds: [...a.supportedCenterIds],
      active: a.active,
    });
    const existing = criteria.filter((c) => c.assessmentId === a.id);
    setCriteriaRows(
      existing.length > 0
        ? existing.map((c) => ({labelEn: c.labelEn, maxPoints: c.maxPoints}))
        : [{labelEn: 'Practical Performance', maxPoints: 100}],
    );
    setModalOpen(true);
  };

  const openCreate = () => {
    setEditing(null);
    setForm({
      code: `SK-${assessments.length + 101}`,
      categoryKey: 'retail_sales',
      nameEn: '',
      nameKm: '',
      nameZh: '',
      descriptionEn: '',
      requiredEquipment: 'Workstation, Checklist',
      durationMin: 40,
      feeUsd: 12,
      passingScore: 75,
      rubricNotes: '',
      certificateTitleEn: '',
      validityMonths: 24,
      supportedCenterIds: centers.filter((c) => c.active).map((c) => c.id),
      active: true,
    });
    setCriteriaRows([
      {labelEn: 'Core Competency', maxPoints: 60},
      {labelEn: 'Hygiene & Etiquette', maxPoints: 40},
    ]);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nameEn.trim()) return;
    onSaveAssessment(
      {
        code: form.code.trim().toUpperCase(),
        categoryKey: form.categoryKey,
        nameEn: form.nameEn.trim(),
        nameKm: form.nameKm.trim() || form.nameEn.trim(),
        nameZh: form.nameZh.trim() || form.nameEn.trim(),
        descriptionEn: form.descriptionEn.trim(),
        descriptionKm: form.descriptionEn.trim(),
        descriptionZh: form.descriptionEn.trim(),
        requiredEquipment: form.requiredEquipment.split(',').map((s) => s.trim()).filter(Boolean),
        durationMin: Math.max(15, Number(form.durationMin) || 30),
        feeUsd: Math.max(0, Number(form.feeUsd) || 0),
        passingScore: Math.min(100, Math.max(40, Number(form.passingScore) || 75)),
        rubricNotes: form.rubricNotes.trim(),
        certificateTitleEn: form.certificateTitleEn.trim() || `Certified ${form.nameEn.trim()}`,
        certificateTitleKm: form.certificateTitleEn.trim() || form.nameKm.trim() || form.nameEn.trim(),
        certificateTitleZh: form.certificateTitleEn.trim() || form.nameZh.trim() || form.nameEn.trim(),
        validityMonths: Number(form.validityMonths) > 0 ? Number(form.validityMonths) : null,
        supportedCenterIds: form.supportedCenterIds,
        whatToBring: ['National ID or Passport', 'Digital QR Booking Pass'],
        active: form.active,
        skillKeywords: form.nameEn.toLowerCase().split(/\s+/).filter((w) => w.length > 2),
      },
      criteriaRows.filter((r) => r.labelEn.trim()),
      editing?.id,
    );
    setModalOpen(false);
  };

  return (
    <div className="px-4 sm:px-6 py-6 space-y-5 max-w-[1380px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#134052]">
            {pickLang(lang, 'Skill Assessment Configuration', 'គ្រប់គ្រងការវាយតម្លៃជំនាញ', '技能测评项目管理')}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B]">
            {pickLang(lang, 'Configure criteria, rubrics, passing scores, fees, equipment, and certificate validity for each practical skill.', 'កំណត់លក្ខណៈវិនិច្ឆ័យ ពិន្ទុជាប់ តម្លៃ និងសុពលភាពវិញ្ញាបនបត្រ។', '独立配置每项实操测评的评分项、及格线、费用与证书有效期。')}
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="h-9 px-4 rounded-xl bg-[#0D8A7E] hover:bg-[#0B6E65] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          {pickLang(lang, 'Create Assessment', 'បង្កើតវិញ្ញាសា', '新建测评项目')}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {assessments.map((a) => {
          const crit = criteria.filter((c) => c.assessmentId === a.id);
          return (
            <div key={a.id} className="mp-card p-5 flex flex-col justify-between gap-3 text-xs">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10.5px] font-bold px-2 py-0.5 rounded bg-[#0D8A7E]/10 text-[#0D8A7E]">
                    {a.code}
                  </span>
                  <span className="text-[11px] font-bold text-[#7A5D23] bg-[#EAB85E]/20 px-2 py-0.5 rounded-full">
                    ${a.feeUsd} · {a.durationMin}m
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-[#17365D]">
                  {pickLang(lang, a.nameEn, a.nameKm, a.nameZh)}
                </h3>
                <p className="text-[#475569] leading-relaxed">
                  {pickLang(lang, a.descriptionEn, a.descriptionKm, a.descriptionZh)}
                </p>
                <div className="grid grid-cols-2 gap-2 text-[11px] bg-[#F8FAFB] rounded-xl p-2.5 border border-[#E6ECEF]">
                  <div>Pass: <strong className="text-[#0D8A7E]">{a.passingScore}/100</strong></div>
                  <div>Valid: <strong>{a.validityMonths ? `${a.validityMonths} mo` : 'No expiry'}</strong></div>
                  <div className="col-span-2 truncate">Cert: <strong>{pickLang(lang, a.certificateTitleEn, a.certificateTitleKm, a.certificateTitleZh)}</strong></div>
                </div>
                <div>
                  <div className="text-[10.5px] font-semibold text-[#64748B] mb-1">Evaluation Criteria ({crit.length})</div>
                  <ul className="space-y-0.5 text-[11px] text-[#475569]">
                    {crit.map((cr) => (
                      <li key={cr.id} className="flex justify-between gap-2">
                        <span className="truncate">{pickLang(lang, cr.labelEn, cr.labelKm, cr.labelZh)}</span>
                        <span className="font-mono shrink-0">{cr.maxPoints} pts</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between">
                <span className="text-[10.5px] text-[#64748B]">
                  {a.supportedCenterIds.length} centers
                </span>
                <button
                  type="button"
                  onClick={() => openEdit(a)}
                  className="h-7 px-2.5 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F3F5F8] text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3 h-3" /> Edit
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form onSubmit={handleSave} className="w-full max-w-2xl bg-white rounded-[22px] shadow-2xl border border-[#E2E8F0] overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-5 py-3.5 bg-[#17365D] border-b-2 border-[#EAB85E] text-white flex items-center justify-between">
              <h3 className="text-sm font-semibold">{editing ? `Edit ${editing.code}` : 'Create Skill Assessment'}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 overflow-y-auto gov-scroll grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Code *</span>
                <input required value={form.code} onChange={(e) => setForm({...form, code: e.target.value})} className="w-full h-9 px-2.5 rounded-xl border border-[#E2E8F0] font-mono" />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Skill Name (English) *</span>
                <input required value={form.nameEn} onChange={(e) => setForm({...form, nameEn: e.target.value})} className="w-full h-9 px-2.5 rounded-xl border border-[#E2E8F0]" />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Duration (min)</span>
                <input type="number" min={15} value={form.durationMin} onChange={(e) => setForm({...form, durationMin: Number(e.target.value)})} className="w-full h-9 px-2.5 rounded-xl border border-[#E2E8F0]" />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Assessment Fee (USD)</span>
                <input type="number" min={0} value={form.feeUsd} onChange={(e) => setForm({...form, feeUsd: Number(e.target.value)})} className="w-full h-9 px-2.5 rounded-xl border border-[#E2E8F0]" />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Passing Score (0–100)</span>
                <input type="number" min={40} max={100} value={form.passingScore} onChange={(e) => setForm({...form, passingScore: Number(e.target.value)})} className="w-full h-9 px-2.5 rounded-xl border border-[#E2E8F0]" />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#475569]">Validity (months, 0 = none)</span>
                <input type="number" min={0} value={form.validityMonths} onChange={(e) => setForm({...form, validityMonths: Number(e.target.value)})} className="w-full h-9 px-2.5 rounded-xl border border-[#E2E8F0]" />
              </label>
              <label className="sm:col-span-2 space-y-1">
                <span className="font-medium text-[#475569]">Certificate Title</span>
                <input value={form.certificateTitleEn} onChange={(e) => setForm({...form, certificateTitleEn: e.target.value})} className="w-full h-9 px-2.5 rounded-xl border border-[#E2E8F0]" />
              </label>
              <label className="sm:col-span-2 space-y-1">
                <span className="font-medium text-[#475569]">Description</span>
                <textarea rows={2} value={form.descriptionEn} onChange={(e) => setForm({...form, descriptionEn: e.target.value})} className="w-full p-2.5 rounded-xl border border-[#E2E8F0]" />
              </label>
              <label className="sm:col-span-2 space-y-1">
                <span className="font-medium text-[#475569]">Required Equipment (comma separated)</span>
                <input value={form.requiredEquipment} onChange={(e) => setForm({...form, requiredEquipment: e.target.value})} className="w-full h-9 px-2.5 rounded-xl border border-[#E2E8F0]" />
              </label>
              <label className="sm:col-span-2 space-y-1">
                <span className="font-medium text-[#475569]">Evaluation Rubric Notes</span>
                <input value={form.rubricNotes} onChange={(e) => setForm({...form, rubricNotes: e.target.value})} className="w-full h-9 px-2.5 rounded-xl border border-[#E2E8F0]" />
              </label>
              <div className="sm:col-span-2 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[#475569]">Assessment Criteria (sum ideally 100 pts)</span>
                  <button
                    type="button"
                    onClick={() => setCriteriaRows((r) => [...r, {labelEn: '', maxPoints: 20}])}
                    className="text-[11px] font-semibold text-[#0D8A7E] cursor-pointer"
                  >
                    + Add Criterion
                  </button>
                </div>
                {criteriaRows.map((row, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      value={row.labelEn}
                      onChange={(e) =>
                        setCriteriaRows((prev) => prev.map((x, i) => (i === idx ? {...x, labelEn: e.target.value} : x)))
                      }
                      placeholder="Criterion label..."
                      className="flex-1 h-8 px-2.5 rounded-lg border border-[#E2E8F0]"
                    />
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={row.maxPoints}
                      onChange={(e) =>
                        setCriteriaRows((prev) => prev.map((x, i) => (i === idx ? {...x, maxPoints: Number(e.target.value)} : x)))
                      }
                      className="w-20 h-8 px-2 rounded-lg border border-[#E2E8F0]"
                    />
                    {criteriaRows.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setCriteriaRows((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-rose-500 px-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="px-5 py-3 bg-[#F8FAFB] border-t border-[#E2E8F0] flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-3 rounded-xl border border-[#E2E8F0] bg-white text-xs cursor-pointer">Cancel</button>
              <button type="submit" className="h-9 px-4 rounded-xl bg-[#0D8A7E] text-white text-xs font-semibold cursor-pointer">Save Assessment</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* ───────────────────────────────────────────────────────────────────────────
 * D. BOOKING MANAGEMENT
 * ─────────────────────────────────────────────────────────────────────────── */
export const TestBookingsAdminView: React.FC<{
  bookings: TestBooking[];
  qrTokens: BookingQrToken[];
  centers: TestCenter[];
  assessments: SkillAssessment[];
  schedules: TestSchedule[];
  lang: Language;
  onUpdateBookingStatus: (bookingId: string, status: BookingStatus, note?: string) => void;
  onRescheduleBooking: (bookingId: string, newScheduleId: string) => {ok: boolean; message: string};
}> = ({
  bookings,
  qrTokens,
  centers,
  assessments,
  schedules,
  lang,
  onUpdateBookingStatus,
  onRescheduleBooking,
}) => {
  const [search, setSearch] = useState('');
  const [centerFilter, setCenterFilter] = useState('all');
  const [skillFilter, setSkillFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<BookingStatus | 'all'>('all');
  const [historyBooking, setHistoryBooking] = useState<TestBooking | null>(null);
  const [passBooking, setPassBooking] = useState<TestBooking | null>(null);
  const [reschedBooking, setReschedBooking] = useState<TestBooking | null>(null);
  const [reschedScheduleId, setReschedScheduleId] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (centerFilter !== 'all' && b.centerId !== centerFilter) return false;
      if (skillFilter !== 'all' && b.assessmentId !== skillFilter) return false;
      if (dateFilter && b.date !== dateFilter) return false;
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (q) {
        const hit =
          b.id.toLowerCase().includes(q) ||
          b.candidateName.toLowerCase().includes(q) ||
          b.candidatePhone.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [bookings, search, centerFilter, skillFilter, dateFilter, statusFilter]);

  const tokenById = useMemo(() => Object.fromEntries(qrTokens.map((t) => [t.id, t])), [qrTokens]);

  const statusCounts = useMemo(() => {
    const map: Record<string, number> = {all: bookings.length};
    for (const key of Object.keys(BOOKING_STATUS_LABELS) as BookingStatus[]) {
      map[key] = bookings.filter((b) => b.status === key).length;
    }
    return map;
  }, [bookings]);

  const quickTabs: Array<{id: BookingStatus | 'all'; label: string; dot?: string}> = [
    {id: 'all', label: pickLang(lang, 'All', 'ទាំងអស់', '全部')},
    {id: 'pending', label: pickLang(lang, 'Pending', 'រង់ចាំ', '待确认'), dot: 'bg-[#EAB85E]'},
    {id: 'confirmed', label: pickLang(lang, 'Confirmed', 'បានបញ្ជាក់', '已确认')},
    {id: 'checked_in', label: pickLang(lang, 'Checked In', 'បានចុះឈ្មោះ', '已签到')},
    {id: 'in_progress', label: pickLang(lang, 'In Progress', 'កំពុងប្រឡង', '考评中')},
    {id: 'completed', label: pickLang(lang, 'Completed', 'បានបញ្ចប់', '已完成')},
    {id: 'cancelled', label: pickLang(lang, 'Cancelled', 'បានបោះបង់', '已取消')},
  ];

  return (
    <div className="px-4 sm:px-6 py-6 space-y-5 max-w-[1380px] mx-auto">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#134052]">
          {pickLang(lang, 'Booking Management', 'គ្រប់គ្រងការកក់ការប្រឡង', '考评预约管理')}
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B]">
          {pickLang(lang, 'Approve, confirm, reschedule, cancel, track attendance, and inspect QR passes. Capacity & duplicate bookings are strictly enforced.', 'អនុម័ត កែពេល បោះបង់ និងពិនិត្យវត្តមានបេក្ខជន។', '审批、改期、取消、跟踪签到并查看预约二维码，严格防重防超额。')}
        </p>
      </div>

      {toast && (
        <div className="p-3 rounded-xl bg-[#EAF7F5] border border-[#0D8A7E]/30 text-[#0B6E65] text-xs font-medium">
          {toast}
        </div>
      )}

      {/* 1-Click Quick Status Pill Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        {quickTabs.map((tab) => {
          const active = statusFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`h-8 px-3 rounded-full font-semibold inline-flex items-center gap-1.5 border cursor-pointer transition-colors tabular-nums ${
                active
                  ? 'bg-[#0D8A7E] text-white border-[#0D8A7E] shadow-sm'
                  : 'bg-white text-[#475569] border-[#E6EBF0] hover:border-[#0D8A7E]/50'
              }`}
            >
              {tab.dot && !active && <span className={`w-2 h-2 rounded-full ${tab.dot}`} />}
              <span>{tab.label}</span>
              <span className={`font-mono text-[10.5px] ${active ? 'text-white/85' : 'text-[#64748B]'}`}>
                ({statusCounts[tab.id] ?? 0})
              </span>
            </button>
          );
        })}
      </div>

      <div className="mp-card p-3.5 grid grid-cols-1 sm:grid-cols-5 gap-2.5 text-xs">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Booking ID or candidate..."
            className="w-full h-9 pl-8 pr-2.5 rounded-xl border border-[#E6EBF0] bg-[#F8FAFB]"
          />
        </div>
        <select value={centerFilter} onChange={(e) => setCenterFilter(e.target.value)} className="h-9 px-2 rounded-xl border border-[#E6EBF0] bg-[#F8FAFB]">
          <option value="all">All Centers</option>
          {centers.map((c) => <option key={c.id} value={c.id}>{c.branchCode}</option>)}
        </select>
        <select value={skillFilter} onChange={(e) => setSkillFilter(e.target.value)} className="h-9 px-2 rounded-xl border border-[#E6EBF0] bg-[#F8FAFB]">
          <option value="all">All Skills</option>
          {assessments.map((a) => <option key={a.id} value={a.id}>{a.nameEn}</option>)}
        </select>
        <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="h-9 px-2.5 rounded-xl border border-[#E6EBF0] bg-[#F8FAFB]" />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as BookingStatus | 'all')} className="h-9 px-2 rounded-xl border border-[#E6EBF0] bg-[#F8FAFB]">
          <option value="all">All Statuses</option>
          {(Object.keys(BOOKING_STATUS_LABELS) as BookingStatus[]).map((s) => (
            <option key={s} value={s}>{BOOKING_STATUS_LABELS[s][lang]}</option>
          ))}
        </select>
      </div>

      <div className="mp-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-[#F8FAFB] border-b border-[#E2E8F0] text-[10.5px] font-semibold text-[#64748B] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Booking ID</th>
                <th className="py-3 px-3">Candidate</th>
                <th className="py-3 px-3">Skill Assessment</th>
                <th className="py-3 px-3">Center & Slot</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filtered.map((b) => {
                const a = assessments.find((x) => x.id === b.assessmentId);
                const c = centers.find((x) => x.id === b.centerId);
                return (
                  <tr key={b.id} className="hover:bg-[#F8FAFB]">
                    <td className="py-3 px-4 font-mono font-semibold text-[#17365D] whitespace-nowrap">{b.id}</td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-[#1F2937]">{b.candidateName}</div>
                      <div className="text-[10.5px] text-[#64748B]">{b.candidatePhone}</div>
                    </td>
                    <td className="py-3 px-3 text-[#17365D]">
                      {a ? pickLang(lang, a.nameEn, a.nameKm, a.nameZh) : b.assessmentId}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="font-medium">{c?.branchCode ?? b.centerId}</div>
                      <div className="text-[10.5px] font-mono text-[#64748B]">{b.date} · {b.timeSlot}</div>
                      {b.rescheduleRequest && (
                        <div className="text-[10px] text-amber-700 font-semibold mt-0.5">
                          Req: {b.rescheduleRequest.requestedDate}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <BookingStatusBadge status={b.status} lang={lang} />
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        {b.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => onUpdateBookingStatus(b.id, 'confirmed', 'Approved by Admin')}
                            className="h-7 px-2.5 rounded-lg bg-[#0D8A7E] text-white text-[11px] font-semibold cursor-pointer"
                          >
                            Approve
                          </button>
                        )}
                        {(b.status === 'pending' || b.status === 'confirmed') && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setReschedBooking(b);
                                const opts = schedules.filter((s) => s.assessmentId === b.assessmentId && s.bookedCount < s.capacity);
                                setReschedScheduleId(opts[0]?.id ?? '');
                              }}
                              className="h-7 px-2 rounded-lg border border-[#E2E8F0] bg-white text-[11px] cursor-pointer"
                            >
                              Reschedule
                            </button>
                            <button
                              type="button"
                              onClick={() => onUpdateBookingStatus(b.id, 'cancelled', 'Cancelled by Admin — QR revoked')}
                              className="h-7 px-2 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-[11px] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                        {b.status === 'confirmed' && (
                          <button
                            type="button"
                            onClick={() => onUpdateBookingStatus(b.id, 'no_show', 'Marked No Show')}
                            className="h-7 px-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 text-[11px] cursor-pointer"
                          >
                            No Show
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setPassBooking(b)}
                          title="View QR Pass"
                          className="h-7 w-7 rounded-lg border border-[#E2E8F0] bg-white flex items-center justify-center text-[#0D8A7E] cursor-pointer"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setHistoryBooking(b)}
                          title="View History"
                          className="h-7 w-7 rounded-lg border border-[#E2E8F0] bg-white flex items-center justify-center text-[#475569] cursor-pointer"
                        >
                          <History className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* History Modal */}
      {historyBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md bg-white rounded-[22px] shadow-2xl border border-[#E2E8F0] p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#17365D]">History · {historyBooking.id}</h3>
              <button type="button" onClick={() => setHistoryBooking(null)} className="cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="divide-y divide-[#E2E8F0]">
              {historyBooking.history.map((h, i) => (
                <div key={i} className="py-2 flex items-start justify-between gap-2">
                  <div>
                    <BookingStatusBadge status={h.status} lang={lang} />
                    <div className="text-[11px] text-[#475569] mt-1">{h.actor}{h.note ? ` — ${h.note}` : ''}</div>
                  </div>
                  <span className="font-mono text-[10.5px] text-[#64748B]">{h.at}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* QR Pass Preview Modal */}
      {passBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-sm bg-white rounded-[22px] shadow-2xl border border-[#E2E8F0] p-5 space-y-3 text-xs text-center">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-[#17365D]">{passBooking.id}</span>
              <button type="button" onClick={() => setPassBooking(null)} className="cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="flex justify-center">
              <QrCodeSvg value={tokenById[passBooking.qrTokenId]?.token ?? ''} size={160} />
            </div>
            <div className="font-mono text-[11px] text-[#0D8A7E] font-semibold">
              {tokenById[passBooking.qrTokenId]?.token ?? 'N/A'}
            </div>
            <div className="text-[#475569]">
              {passBooking.candidateName} · {passBooking.date} · {passBooking.timeSlot}
            </div>
            <div className="flex justify-center"><BookingStatusBadge status={passBooking.status} lang={lang} /></div>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {reschedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md bg-white rounded-[22px] shadow-2xl border border-[#E2E8F0] p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#17365D]">Reschedule · {reschedBooking.id}</h3>
              <button type="button" onClick={() => setReschedBooking(null)} className="cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <select
              value={reschedScheduleId}
              onChange={(e) => setReschedScheduleId(e.target.value)}
              className="w-full h-9 px-2.5 rounded-xl border border-[#E2E8F0]"
            >
              {schedules
                .filter((s) => s.assessmentId === reschedBooking.assessmentId && s.bookedCount < s.capacity)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.date} · {s.startTime}–{s.endTime} · {centers.find((c) => c.id === s.centerId)?.branchCode} ({s.capacity - s.bookedCount} left)
                  </option>
                ))}
            </select>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setReschedBooking(null)} className="h-8 px-3 rounded-xl border border-[#E2E8F0] cursor-pointer">Cancel</button>
              <button
                type="button"
                onClick={() => {
                  if (!reschedScheduleId) return;
                  const res = onRescheduleBooking(reschedBooking.id, reschedScheduleId);
                  setToast(res.message);
                  setReschedBooking(null);
                  window.setTimeout(() => setToast(null), 4000);
                }}
                className="h-8 px-4 rounded-xl bg-[#0D8A7E] text-white font-semibold cursor-pointer"
              >
                Confirm Reschedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ───────────────────────────────────────────────────────────────────────────
 * E. QR CHECK-IN SYSTEM
 * ─────────────────────────────────────────────────────────────────────────── */
export const QrCheckinAdminView: React.FC<{
  centers: TestCenter[];
  staff: TestCenterStaff[];
  bookings: TestBooking[];
  qrTokens: BookingQrToken[];
  checkins: CandidateCheckin[];
  assessments: SkillAssessment[];
  lang: Language;
  onAttemptCheckin: (
    tokenValue: string,
    centerId: string,
    staffId: string,
  ) => {ok: boolean; message: string; booking?: TestBooking};
  onGoToScoring?: () => void;
}> = ({centers, staff, bookings, qrTokens, checkins, assessments, lang, onAttemptCheckin, onGoToScoring}) => {
  const [selectedCenterId, setSelectedCenterId] = useState(centers[0]?.id ?? 'TC-PP-01');
  const [selectedStaffId, setSelectedStaffId] = useState(staff[0]?.id ?? 'TCS-05');
  const [tokenInput, setTokenInput] = useState('');
  const [simScanning, setSimScanning] = useState(false);
  const [logSearch, setLogSearch] = useState('');
  const [logFilter, setLogFilter] = useState<'all' | 'accepted' | 'rejected'>('all');
  const [lastResult, setLastResult] = useState<{ok: boolean; message: string; booking?: TestBooking} | null>(null);

  const handleScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenInput.trim()) return;
    const res = onAttemptCheckin(tokenInput.trim(), selectedCenterId, selectedStaffId);
    setLastResult(res);
  };

  // Convenient quick-pick tokens for testing valid, duplicate, and cancelled passes
  const demoTokens = useMemo(() => {
    return bookings
      .slice(0, 6)
      .map((b) => ({
        booking: b,
        token: qrTokens.find((t) => t.id === b.qrTokenId)?.token ?? '',
      }))
      .filter((x) => x.token);
  }, [bookings, qrTokens]);

  const handleSimulateCameraScan = () => {
    if (simScanning) return;
    setSimScanning(true);
    const preferredBooking =
      bookings.find((b) => b.status === 'confirmed') ?? bookings[0];
    const token =
      qrTokens.find((t) => t.id === preferredBooking?.qrTokenId)?.token ?? 'INVALID-FAKE-TOKEN';
    window.setTimeout(() => {
      setTokenInput(token);
      const res = onAttemptCheckin(token, selectedCenterId, selectedStaffId);
      setLastResult(res);
      setSimScanning(false);
    }, 650);
  };

  const filteredCheckins = useMemo(() => {
    const q = logSearch.trim().toLowerCase();
    return checkins.filter((ch) => {
      if (logFilter !== 'all' && ch.result !== logFilter) return false;
      if (q) {
        return (
          ch.tokenScanned.toLowerCase().includes(q) ||
          ch.bookingId.toLowerCase().includes(q) ||
          ch.staffName.toLowerCase().includes(q) ||
          (ch.reason ?? '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [checkins, logSearch, logFilter]);

  return (
    <div className="px-4 sm:px-6 py-6 space-y-5 max-w-[1380px] mx-auto">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#134052]">
          {pickLang(lang, 'QR Check-in Station', 'ស្ថានីយ៍ស្កេន QR ចុះឈ្មោះ', '考评中心二维码签到')}
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B]">
          {pickLang(
            lang,
            'Validates unique booking tokens, center match, date/expiry, and booking status. Blocks expired, cancelled, invalid, or duplicate scans.',
            'ផ្ទៀងផ្ទាត់លេខកូដ QR សាខា កាលបរិច្ឆេទ និងទប់ស្កាត់ការស្កេនស្ទួន។',
            '校验唯一预约令牌、分中心、日期/有效期与状态，自动拦截过期、取消、无效或重复签到。',
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Scanner Console */}
        <form onSubmit={handleScan} className="lg:col-span-5 mp-card p-5 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="font-semibold text-[#475569]">Active Branch</span>
              <select
                value={selectedCenterId}
                onChange={(e) => setSelectedCenterId(e.target.value)}
                className="w-full h-9 px-2.5 rounded-xl border border-[#E6EBF0] bg-[#F8FAFB]"
              >
                {centers.map((c) => <option key={c.id} value={c.id}>{c.branchCode} · {c.nameEn}</option>)}
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-semibold text-[#475569]">Check-in Officer</span>
              <select
                value={selectedStaffId}
                onChange={(e) => setSelectedStaffId(e.target.value)}
                className="w-full h-9 px-2.5 rounded-xl border border-[#E6EBF0] bg-[#F8FAFB]"
              >
                {staff.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.role})</option>)}
              </select>
            </label>
          </div>

          <div className="rounded-2xl border-2 border-dashed border-[#0D8A7E]/40 bg-[#EAF7F5]/60 p-5 text-center space-y-3">
            <div className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center ${simScanning ? 'apmp-teal-gradient text-[#EAB85E] animate-pulse' : 'bg-white border border-[#0D8A7E]/25 text-[#0D8A7E]'}`}>
              {simScanning ? <Camera className="w-7 h-7" /> : <QrCode className="w-7 h-7" />}
            </div>
            <div>
              <div className="text-sm font-semibold text-[#134052]">
                {simScanning ? 'Scanning Booking QR Pass…' : 'Scan or Enter Digital Booking QR Token'}
              </div>
              <p className="text-[11px] text-[#64748B] mt-0.5">
                Hardware barcode/QR scanners type directly into the field below.
              </p>
            </div>
            <input
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="e.g. APMP-TB-0002-BAR-7M4P"
              className="w-full h-10 px-3 rounded-xl border border-[#0D8A7E]/40 bg-white font-mono text-center text-xs focus:outline-none focus:ring-2 focus:ring-[#0D8A7E]/20"
            />
            <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5">
              <button
                type="submit"
                className="h-9 px-4 rounded-xl bg-[#0D8A7E] hover:bg-[#0B6E65] text-white text-xs font-semibold cursor-pointer"
              >
                Validate & Check In
              </button>
              <button
                type="button"
                disabled={simScanning}
                onClick={handleSimulateCameraScan}
                className="h-9 px-4 rounded-xl bg-[#134052] hover:bg-[#0E2F3D] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Camera className="w-3.5 h-3.5 text-[#EAB85E]" />
                {simScanning ? 'Scanning…' : 'Simulate Camera Scan'}
              </button>
            </div>
          </div>

          {lastResult && (
            <div
              className={`p-4 rounded-2xl border-2 text-xs space-y-2 shadow-sm ${
                lastResult.ok
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                  : 'bg-red-50 border-red-500 text-red-950'
              }`}
            >
              <div className="text-sm font-bold flex items-center gap-2">
                {lastResult.ok ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <ShieldAlert className="w-5 h-5 text-red-600 shrink-0" />
                )}
                <span>{lastResult.ok ? 'ACCEPTED — Check-in Confirmed' : 'REJECTED — Check-in Blocked'}</span>
              </div>
              <div className="font-medium leading-relaxed">{lastResult.message}</div>
              {lastResult.booking && (
                <div className={`text-[11px] pt-2 border-t ${lastResult.ok ? 'border-emerald-200' : 'border-red-200'} space-y-0.5`}>
                  <div><strong>Candidate:</strong> {lastResult.booking.candidateName} ({lastResult.booking.id})</div>
                  <div><strong>Assessment:</strong> {assessments.find((a) => a.id === lastResult.booking?.assessmentId)?.nameEn}</div>
                  <div><strong>Time Slot:</strong> {lastResult.booking.date} · {lastResult.booking.timeSlot}</div>
                </div>
              )}
              {lastResult.ok && onGoToScoring && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={onGoToScoring}
                    className="h-8 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    Go to Scoring <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold text-[#64748B]">Quick-load Demo Booking Tokens:</div>
            <div className="flex flex-wrap gap-1.5">
              {demoTokens.map(({booking, token}) => (
                <button
                  key={booking.id}
                  type="button"
                  onClick={() => setTokenInput(token)}
                  className="px-2.5 py-1 rounded-lg bg-[#F8FAFB] border border-[#E6EBF0] hover:border-[#0D8A7E] text-[10.5px] font-mono cursor-pointer"
                >
                  {booking.id} ({booking.status})
                </button>
              ))}
              <button
                type="button"
                onClick={() => setTokenInput('INVALID-FAKE-TOKEN')}
                className="px-2.5 py-1 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/25 text-[#DC2626] text-[10.5px] font-mono cursor-pointer"
              >
                Test Invalid
              </button>
            </div>
          </div>
        </form>

        {/* Right: Searchable & Filterable Live Scan Log Table */}
        <div className="lg:col-span-7 mp-card overflow-hidden flex flex-col">
          <div className="p-4 border-b border-[#E6EBF0] flex flex-wrap items-center justify-between gap-2.5">
            <div>
              <h2 className="text-sm font-semibold text-[#134052]">
                Recent Check-in Log ({filteredCheckins.length})
              </h2>
              <p className="text-[11px] text-[#64748B]">Live verification history across accepted and rejected attempts.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  value={logSearch}
                  onChange={(e) => setLogSearch(e.target.value)}
                  placeholder="Search token, booking, staff..."
                  className="h-8 pl-8 pr-2.5 rounded-xl border border-[#E6EBF0] bg-[#F8FAFB] w-44 text-[11.5px]"
                />
              </div>
              <div className="inline-flex rounded-xl bg-[#F1F5F9] p-0.5 border border-[#E6EBF0]">
                {(['all', 'accepted', 'rejected'] as const).map((status) => {
                  const cnt =
                    status === 'all'
                      ? checkins.length
                      : checkins.filter((c) => c.result === status).length;
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setLogFilter(status)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize cursor-pointer tabular-nums ${
                        logFilter === status
                          ? 'bg-white text-[#0D8A7E] shadow-sm'
                          : 'text-[#475569]'
                      }`}
                    >
                      {status} ({cnt})
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="overflow-x-auto max-h-[480px] overflow-y-auto gov-scroll">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#F8FAFB] border-b border-[#E6EBF0] text-[10.5px] font-semibold text-[#64748B] uppercase tracking-wider sticky top-0">
                <tr>
                  <th className="py-2.5 px-4">Token / Booking</th>
                  <th className="py-2.5 px-3">Officer</th>
                  <th className="py-2.5 px-3">Time</th>
                  <th className="py-2.5 px-4 text-right">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6EBF0]">
                {filteredCheckins.map((ch) => (
                  <tr key={ch.id} className="hover:bg-[#F8FAFB]/80">
                    <td className="py-2.5 px-4">
                      <div className="font-mono font-semibold text-[#134052]">{ch.tokenScanned}</div>
                      <div className="text-[10.5px] text-[#64748B]">{ch.bookingId}</div>
                      {ch.reason && <div className="text-[10.5px] text-[#DC2626] mt-0.5">{ch.reason}</div>}
                    </td>
                    <td className="py-2.5 px-3 text-[#334155] whitespace-nowrap">{ch.staffName}</td>
                    <td className="py-2.5 px-3 font-mono text-[10.5px] text-[#64748B] whitespace-nowrap">{ch.checkedInAt}</td>
                    <td className="py-2.5 px-4 text-right whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-[10.5px] font-semibold capitalize border ${
                          ch.result === 'accepted'
                            ? 'bg-[#EAF7F5] text-[#0D8A7E] border-[#0D8A7E]/25'
                            : 'bg-[#FEF2F2] text-[#DC2626] border-[#DC2626]/25'
                        }`}
                      >
                        {ch.result}
                      </span>
                    </td>
                  </tr>
                ))}
                {filteredCheckins.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-[#64748B]">
                      No check-in logs match the current filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ───────────────────────────────────────────────────────────────────────────
 * F. ASSESSMENT EVALUATION & ADMIN RESULT APPROVAL
 * ─────────────────────────────────────────────────────────────────────────── */
export const AssessmentResultsAdminView: React.FC<{
  bookings: TestBooking[];
  assessments: SkillAssessment[];
  criteria: AssessmentCriterion[];
  centers: TestCenter[];
  staff: TestCenterStaff[];
  sessions: AssessmentSession[];
  results: AssessmentResult[];
  lang: Language;
  initialTab?: 'sessions' | 'approval';
  onStartSession: (bookingId: string, assessorId: string) => void;
  onSubmitResult: (
    bookingId: string,
    assessorId: string,
    criteriaScores: Record<string, number>,
    outcome: AssessmentOutcome,
    notes: string,
    evidenceFileName?: string,
  ) => void;
  onApproveResult: (resultId: string, approve: boolean, reason?: string) => void;
}> = ({
  bookings,
  assessments,
  criteria,
  centers,
  staff,
  sessions,
  results,
  lang,
  initialTab = 'sessions',
  onStartSession,
  onSubmitResult,
  onApproveResult,
}) => {
  const assessors = staff.filter((s) => (s.role === 'assessor' || s.role === 'manager') && s.active);
  const [resTab, setResTab] = useState<'sessions' | 'approval'>(initialTab);
  const [approvalFilter, setApprovalFilter] = useState<'all' | 'pending_approval' | 'approved' | 'rejected'>('all');
  const [rubricResult, setRubricResult] = useState<AssessmentResult | null>(null);
  const [activeAssessorId, setActiveAssessorId] = useState(assessors[0]?.id ?? 'TCS-02');
  const [evalBooking, setEvalBooking] = useState<TestBooking | null>(null);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [notes, setNotes] = useState('');
  const [evidenceName, setEvidenceName] = useState('');
  const [outcomeOverride, setOutcomeOverride] = useState<AssessmentOutcome>('passed');
  const [roleNotice, setRoleNotice] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<AssessmentResult | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  React.useEffect(() => {
    setResTab(initialTab);
  }, [initialTab]);

  const activeAssessor = assessors.find((a) => a.id === activeAssessorId);
  const pendingApprovalCount = results.filter((r) => r.approvalStatus === 'pending_approval').length;
  const approvedCount = results.filter((r) => r.approvalStatus === 'approved').length;
  const rejectedCount = results.filter((r) => r.approvalStatus === 'rejected').length;
  const filteredResultsList = useMemo(
    () =>
      results.filter((r) => approvalFilter === 'all' || r.approvalStatus === approvalFilter),
    [results, approvalFilter],
  );

  const evalQueue = bookings.filter((b) => b.status === 'checked_in' || b.status === 'in_progress');
  const openEval = (b: TestBooking) => {
    const a = assessments.find((x) => x.id === b.assessmentId);
    const crit = criteria.filter((c) => c.assessmentId === b.assessmentId);
    const init: Record<string, number> = {};
    for (const c of crit) init[c.id] = Math.round(c.maxPoints * 0.8);
    setScores(init);
    setNotes('');
    setEvidenceName('');
    const maxSum = crit.reduce((s, c) => s + c.maxPoints, 0) || 100;
    const total = Math.round((Object.values(init).reduce((s, v) => s + v, 0) / maxSum) * 100);
    setOutcomeOverride(total >= (a?.passingScore ?? 75) ? 'passed' : 'failed');
    if (b.status === 'checked_in') {
      onStartSession(b.id, activeAssessorId);
    }
    setEvalBooking(b);
  };

  const activeCrit = evalBooking ? criteria.filter((c) => c.assessmentId === evalBooking.assessmentId) : [];
  const activeAssessment = evalBooking ? assessments.find((a) => a.id === evalBooking.assessmentId) : null;
  const maxPossible = activeCrit.reduce((s, c) => s + c.maxPoints, 0) || 100;
  const rawTotal = activeCrit.reduce((s, c) => s + (scores[c.id] ?? 0), 0);
  const pctTotal = Math.round((rawTotal / maxPossible) * 100);

  return (
    <div className="px-4 sm:px-6 py-6 space-y-5 max-w-[1380px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#134052]">
            {pickLang(lang, 'Assessment Evaluation & Result Approval', 'ការវាយតម្លៃ និងអនុម័តលទ្ធផល', '实操评分与成绩审批')}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B]">
            {pickLang(lang, 'Authorized assessors score candidates live. Admin approves passing results to auto-issue Active certificates.', 'អ្នកវាយតម្លៃដាក់ពិន្ទុ ហើយអ្នកគ្រប់គ្រងអនុម័តដើម្បីចេញវិញ្ញាបនបត្រ។', '授权考官录入分项成绩，管理员审批通过后自动签发有效证书。')}
          </p>
        </div>
        <label className="flex items-center gap-2 text-xs bg-white px-3 py-1.5 rounded-xl border border-[#E6EBF0]">
          <span className="text-[#64748B]">Active Assessor:</span>
          <select
            value={activeAssessorId}
            onChange={(e) => setActiveAssessorId(e.target.value)}
            className="font-semibold text-[#134052] focus:outline-none"
          >
            {assessors.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.role})</option>)}
          </select>
        </label>
      </div>

      {/* Clear Two-Tab View */}
      <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F1F5F9] border border-[#E6EBF0] text-xs">
        <button
          type="button"
          onClick={() => setResTab('sessions')}
          className={`px-3.5 py-2 rounded-lg font-semibold cursor-pointer transition-all ${
            resTab === 'sessions' ? 'bg-white text-[#0D8A7E] shadow-sm' : 'text-[#475569]'
          }`}
        >
          {pickLang(lang, 'Active Sessions & Scoring', 'វគ្គប្រឡង និងដាក់ពិន្ទុ', '考评场次与评分')} ({evalQueue.length})
        </button>
        <button
          type="button"
          onClick={() => setResTab('approval')}
          className={`px-3.5 py-2 rounded-lg font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
            resTab === 'approval' ? 'bg-white text-[#0D8A7E] shadow-sm' : 'text-[#475569]'
          }`}
        >
          {pickLang(lang, 'Admin Approval Queue', 'បញ្ជីរង់ចាំអនុម័ត', '管理员审批队列')}
          {pendingApprovalCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-[#EAB85E] text-[#134052] text-[10px] font-bold tabular-nums">
              {pendingApprovalCount}
            </span>
          )}
        </button>
      </div>

      {roleNotice && (
        <div className="p-3 rounded-xl bg-[#FEF6E6] border border-[#EAB85E]/60 text-[#B45309] text-xs font-medium">{roleNotice}</div>
      )}

      {resTab === 'sessions' && (
        <div className="mp-card p-5 space-y-3">
          <h2 className="text-sm font-semibold text-[#134052]">Checked-in & In-Progress Candidates ({evalQueue.length})</h2>
          {evalQueue.length === 0 ? (
            <p className="text-xs text-[#64748B] py-4">No checked-in candidates awaiting evaluation. Check in a booking at QR Check-in first.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {evalQueue.map((b) => {
                const a = assessments.find((x) => x.id === b.assessmentId);
                const c = centers.find((x) => x.id === b.centerId);
                const authorized =
                  activeAssessor?.role === 'manager' ||
                  activeAssessor?.authorizedAssessmentIds.includes(b.assessmentId);
                const sess = sessions.find((s) => s.bookingId === b.id);
                return (
                  <div key={b.id} className="p-4 rounded-xl border border-[#E6EBF0] bg-[#F8FAFB] flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-semibold text-[#0F172A] truncate">{b.candidateName} · <span className="font-mono text-[#64748B]">{b.id}</span></div>
                      <div className="text-[11px] text-[#64748B] truncate">
                        {a?.nameEn} · {c?.branchCode} · {b.timeSlot}
                      </div>
                      <div className="flex items-center gap-2 mt-1.5">
                        <BookingStatusBadge status={b.status} lang={lang} />
                        {sess && <span className="text-[10px] font-mono text-[#64748B]">{sess.id}</span>}
                        {!authorized && (
                          <span className="text-[10px] font-semibold text-[#DC2626]">Outside assessor scope</span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!authorized) {
                          setRoleNotice(`${activeAssessor?.name ?? 'Selected staff'} is not authorized to evaluate ${a?.nameEn ?? b.assessmentId}. Update scope in Test Center Management → Assessors.`);
                          window.setTimeout(() => setRoleNotice(null), 5000);
                          return;
                        }
                        openEval(b);
                      }}
                      className={`h-8 px-3 rounded-xl text-xs font-semibold shrink-0 cursor-pointer ${
                        authorized ? 'bg-[#0D8A7E] text-white hover:bg-[#0B6E65]' : 'bg-[#E2E8F0] text-[#64748B]'
                      }`}
                    >
                      {b.status === 'checked_in' ? 'Start & Score' : 'Score Now'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {resTab === 'approval' && (
        <div className="space-y-3">
          {/* Quick Approval Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {(
              [
                {id: 'all', label: pickLang(lang, 'All Results', 'លទ្ធផលទាំងអស់', '全部成绩'), count: results.length},
                {id: 'pending_approval', label: pickLang(lang, 'Pending Approval', 'រង់ចាំអនុម័ត', '待审批'), count: pendingApprovalCount, amberDot: true},
                {id: 'approved', label: pickLang(lang, 'Approved', 'បានអនុម័ត', '已审批'), count: approvedCount},
                {id: 'rejected', label: pickLang(lang, 'Rejected', 'បានបដិសេធ', '已驳回'), count: rejectedCount},
              ] as const
            ).map((ft) => {
              const active = approvalFilter === ft.id;
              return (
                <button
                  key={ft.id}
                  type="button"
                  onClick={() => setApprovalFilter(ft.id)}
                  className={`h-8 px-3 rounded-full font-semibold inline-flex items-center gap-1.5 border cursor-pointer tabular-nums ${
                    active
                      ? 'bg-[#0D8A7E] text-white border-[#0D8A7E] shadow-sm'
                      : 'bg-white text-[#475569] border-[#E6EBF0] hover:border-[#0D8A7E]/50'
                  }`}
                >
                  {'amberDot' in ft && ft.amberDot && !active && (
                    <span className="w-2 h-2 rounded-full bg-[#EAB85E]" />
                  )}
                  <span>{ft.label}</span>
                  <span className={`font-mono text-[10.5px] ${active ? 'text-white/85' : 'text-[#64748B]'}`}>
                    ({ft.count})
                  </span>
                </button>
              );
            })}
          </div>

          {filteredResultsList.length === 0 ? (
            <div className="mp-card p-6 text-center text-xs text-[#64748B]">
              No assessment results match this filter.
            </div>
          ) : (
            filteredResultsList.map((r) => {
              const b = bookings.find((x) => x.id === r.bookingId);
              const a = assessments.find((x) => x.id === r.assessmentId);
              const critList = criteria.filter((c) => c.assessmentId === r.assessmentId);
              return (
                <div key={r.id} className="mp-card p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs items-start">
                  <div className="lg:col-span-5 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-[#134052]">{r.id}</span>
                      <OutcomeBadge outcome={r.outcome} lang={lang} />
                      <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold border ${
                        r.approvalStatus === 'approved'
                          ? 'bg-[#EAF7F5] text-[#0D8A7E] border-[#0D8A7E]/25'
                          : r.approvalStatus === 'rejected'
                            ? 'bg-[#FEF2F2] text-[#DC2626] border-[#DC2626]/25'
                            : 'bg-[#FEF6E6] text-[#B45309] border-[#EAB85E]/50'
                      }`}>
                        {APPROVAL_LABELS[r.approvalStatus][lang]}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-[#0F172A]">{b?.candidateName ?? r.candidateId}</div>
                    <div className="text-[#64748B]">
                      {a ? pickLang(lang, a.nameEn, a.nameKm, a.nameZh) : r.assessmentId} · {r.bookingId} · By {r.assessorName}
                    </div>
                    {r.evaluatorNotes && (
                      <div className="mt-2 p-2.5 rounded-xl bg-[#F8FAFB] border border-[#E6EBF0] text-[#334155]">
                        <strong className="text-[#134052]">Assessor Notes:</strong> {r.evaluatorNotes}
                      </div>
                    )}
                    {r.rejectionReason && (
                      <div className="p-2.5 rounded-xl bg-[#FEF2F2] border border-[#DC2626]/25 text-[#DC2626]">
                        <strong>Rejection Reason:</strong> {r.rejectionReason}
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-4 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#475569]">Score Breakdown</span>
                      <span className={`text-base font-bold tabular-nums ${r.totalScore >= r.passingScore ? 'text-[#0D8A7E]' : 'text-[#DC2626]'}`}>
                        {r.totalScore} / 100
                      </span>
                    </div>
                    <div className="space-y-1 text-[11px]">
                      {critList.map((cr) => (
                        <div key={cr.id} className="flex justify-between text-[#475569]">
                          <span className="truncate pr-2">{pickLang(lang, cr.labelEn, cr.labelKm, cr.labelZh)}</span>
                          <span className="font-mono font-semibold text-[#0F172A] shrink-0">{r.criteriaScores[cr.id] ?? 0}/{cr.maxPoints}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-3 flex lg:flex-col justify-end gap-2">
                    {r.approvalStatus === 'pending_approval' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onApproveResult(r.id, true)}
                          className="h-9 px-3.5 rounded-xl bg-[#0D8A7E] hover:bg-[#0B6E65] text-white text-xs font-semibold cursor-pointer"
                        >
                          {r.outcome === 'passed' ? 'Approve & Auto-Issue Cert' : 'Approve Result'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRejectTarget(r);
                            setRejectReason('');
                          }}
                          className="h-9 px-3.5 rounded-xl border border-[#DC2626]/30 bg-[#FEF2F2] text-[#DC2626] text-xs font-semibold cursor-pointer"
                        >
                          Reject Result
                        </button>
                      </>
                    ) : (
                      <div className="flex lg:flex-col items-center lg:items-end justify-between gap-2 text-right text-[11px] text-[#64748B]">
                        <div>
                          {r.approvedBy ? `Reviewed by ${r.approvedBy}` : '—'}
                          {r.approvedAt && <div className="font-mono">{r.approvedAt}</div>}
                        </div>
                        <button
                          type="button"
                          onClick={() => setRubricResult(r)}
                          className="h-8 px-3 rounded-xl border border-[#0D8A7E]/30 bg-white hover:bg-[#EAF7F5] text-[#0D8A7E] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" /> View Rubric
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Past Criterion Rubric Inspection Modal */}
      {rubricResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[#E6EBF0] overflow-hidden text-xs">
            <div className="px-5 py-3.5 apmp-teal-gradient border-b-2 border-[#EAB85E] text-white flex items-center justify-between">
              <div>
                <div className="text-[10.5px] font-mono text-[#EAB85E]">{rubricResult.id}</div>
                <h3 className="text-sm font-semibold">Rubric Breakdown · {bookings.find((b) => b.id === rubricResult.bookingId)?.candidateName ?? rubricResult.candidateId}</h3>
              </div>
              <button type="button" onClick={() => setRubricResult(null)} className="cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#F8FAFB] border border-[#E6EBF0]">
                <div>
                  <div className="text-[11px] text-[#64748B]">Final Score (Passing: {rubricResult.passingScore}%)</div>
                  <div className="mt-1"><OutcomeBadge outcome={rubricResult.outcome} lang={lang} /></div>
                </div>
                <div className={`text-2xl font-bold tabular-nums ${rubricResult.totalScore >= rubricResult.passingScore ? 'text-[#0D8A7E]' : 'text-[#DC2626]'}`}>
                  {rubricResult.totalScore}/100
                </div>
              </div>
              <div className="space-y-2.5">
                {criteria
                  .filter((c) => c.assessmentId === rubricResult.assessmentId)
                  .map((cr) => {
                    const score = rubricResult.criteriaScores[cr.id] ?? 0;
                    const pct = Math.min(100, Math.round((score / Math.max(1, cr.maxPoints)) * 100));
                    return (
                      <div key={cr.id} className="space-y-1">
                        <div className="flex justify-between">
                          <span className="font-medium text-[#0F172A]">{pickLang(lang, cr.labelEn, cr.labelKm, cr.labelZh)}</span>
                          <span className="font-mono font-semibold text-[#134052]">{score} / {cr.maxPoints}</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-[#E6EBF0] overflow-hidden">
                          <div className="h-full bg-[#0D8A7E] rounded-full" style={{width: `${pct}%`}} />
                        </div>
                      </div>
                    );
                  })}
              </div>
              {rubricResult.evaluatorNotes && (
                <div className="p-3 rounded-xl bg-[#F8FAFB] border border-[#E6EBF0] text-[#334155]">
                  <strong className="text-[#134052]">Assessor Notes:</strong> {rubricResult.evaluatorNotes}
                </div>
              )}
              <div className="text-[11px] text-[#64748B]">
                Graded by <strong>{rubricResult.assessorName}</strong>
                {rubricResult.approvedBy && <> · Approved by <strong>{rubricResult.approvedBy}</strong></>}
                {rubricResult.approvedAt && <span className="font-mono"> ({rubricResult.approvedAt})</span>}
              </div>
            </div>
            <div className="px-5 py-3 bg-[#F8FAFB] border-t border-[#E6EBF0] flex justify-end">
              <button type="button" onClick={() => setRubricResult(null)} className="h-8 px-4 rounded-xl border border-[#E6EBF0] bg-white font-semibold cursor-pointer">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Scoring Modal with Live Sliders + Numeric Input */}
      {evalBooking && activeAssessment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-[#E6EBF0] overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-5 py-3.5 apmp-teal-gradient border-b-2 border-[#EAB85E] text-white flex items-center justify-between">
              <div>
                <div className="text-[10.5px] font-mono text-[#EAB85E]">{evalBooking.id}</div>
                <h3 className="text-sm font-semibold">{evalBooking.candidateName} · {activeAssessment.nameEn}</h3>
              </div>
              <button type="button" onClick={() => setEvalBooking(null)} className="cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-5 overflow-y-auto gov-scroll space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-[#F8FAFB] border border-[#E6EBF0] flex items-center justify-between">
                <div>
                  <span className="text-[#475569]">Passing threshold: <strong>{activeAssessment.passingScore}%</strong></span>
                  <div className="mt-1"><OutcomeBadge outcome={pctTotal >= activeAssessment.passingScore ? 'passed' : 'failed'} lang={lang} /></div>
                </div>
                <span className={`text-2xl font-bold tabular-nums ${pctTotal >= activeAssessment.passingScore ? 'text-[#0D8A7E]' : 'text-[#DC2626]'}`}>
                  {pctTotal} / 100
                </span>
              </div>
              {activeCrit.map((cr) => (
                <div key={cr.id} className="space-y-1">
                  <div className="flex justify-between items-center gap-2">
                    <span className="font-medium text-[#0F172A]">{cr.labelEn}</span>
                    <div className="flex items-center gap-1 shrink-0">
                      <input
                        type="number"
                        min={0}
                        max={cr.maxPoints}
                        value={scores[cr.id] ?? 0}
                        onChange={(e) => {
                          const val = Math.max(0, Math.min(cr.maxPoints, Number(e.target.value) || 0));
                          const next = {...scores, [cr.id]: val};
                          setScores(next);
                          const sum = activeCrit.reduce((s, c) => s + (next[c.id] ?? 0), 0);
                          const pct = Math.round((sum / maxPossible) * 100);
                          setOutcomeOverride(pct >= activeAssessment.passingScore ? 'passed' : 'failed');
                        }}
                        className="w-14 h-7 px-1.5 rounded-lg border border-[#E6EBF0] text-center font-mono font-semibold"
                      />
                      <span className="font-mono text-[#64748B]">/ {cr.maxPoints}</span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={cr.maxPoints}
                    value={scores[cr.id] ?? 0}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      const next = {...scores, [cr.id]: val};
                      setScores(next);
                      const sum = activeCrit.reduce((s, c) => s + (next[c.id] ?? 0), 0);
                      const pct = Math.round((sum / maxPossible) * 100);
                      setOutcomeOverride(pct >= activeAssessment.passingScore ? 'passed' : 'failed');
                    }}
                    className="w-full accent-[#0D8A7E]"
                  />
                </div>
              ))}
              <label className="block space-y-1">
                <span className="font-semibold text-[#475569]">Final Result Classification</span>
                <select
                  value={outcomeOverride}
                  onChange={(e) => setOutcomeOverride(e.target.value as AssessmentOutcome)}
                  className="w-full h-9 px-2.5 rounded-xl border border-[#E6EBF0] bg-white"
                >
                  <option value="passed">Passed</option>
                  <option value="failed">Failed</option>
                  <option value="pending_review">Pending Review</option>
                </select>
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-[#475569]">Evaluator Notes</span>
                <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full p-2.5 rounded-xl border border-[#E6EBF0]" placeholder="Practical observations, strengths, or safety notes..." />
              </label>
              <label className="block space-y-1">
                <span className="font-semibold text-[#475569] inline-flex items-center gap-1"><FileText className="w-3.5 h-3.5" /> Supporting Evidence (local preview)</span>
                <input
                  type="file"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setEvidenceName(f.name);
                  }}
                  className="text-[11px]"
                />
                {evidenceName && <div className="text-[10.5px] text-[#0D8A7E]">Attached: {evidenceName}</div>}
              </label>
            </div>
            <div className="px-5 py-3 bg-[#F8FAFB] border-t border-[#E6EBF0] flex justify-end gap-2">
              <button type="button" onClick={() => setEvalBooking(null)} className="h-9 px-3 rounded-xl border border-[#E6EBF0] bg-white text-xs cursor-pointer">Cancel</button>
              <button
                type="button"
                onClick={() => {
                  onSubmitResult(evalBooking.id, activeAssessorId, scores, outcomeOverride, notes, evidenceName || undefined);
                  setEvalBooking(null);
                  setResTab('approval');
                }}
                className="h-9 px-4 rounded-xl bg-[#0D8A7E] text-white text-xs font-semibold cursor-pointer"
              >
                Submit for Admin Approval
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mandatory Reason Reject Modal */}
      {rejectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-[#E6EBF0] p-5 space-y-3 text-xs">
            <h3 className="text-sm font-semibold text-[#134052]">Reject Result · {rejectTarget.id}</h3>
            <p className="text-[#475569]">Enter a mandatory reason for rejecting this assessment result.</p>
            <textarea
              rows={2}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Reason for rejection..."
              className="w-full p-2.5 rounded-xl border border-[#E6EBF0]"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setRejectTarget(null)} className="h-8 px-3 rounded-xl border border-[#E6EBF0] cursor-pointer">Cancel</button>
              <button
                type="button"
                disabled={!rejectReason.trim()}
                onClick={() => {
                  onApproveResult(rejectTarget.id, false, rejectReason.trim());
                  setRejectTarget(null);
                }}
                className="h-8 px-4 rounded-xl bg-[#DC2626] disabled:opacity-50 text-white font-semibold cursor-pointer"
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ───────────────────────────────────────────────────────────────────────────
 * G. CERTIFICATE REGISTRY + PUBLIC VERIFICATION + AUDIT LOG
 * ─────────────────────────────────────────────────────────────────────────── */
export const CertificatesAdminView: React.FC<{
  certificates: Certificate[];
  verifications: CertificateVerification[];
  auditLogs: SkillTestAuditEntry[];
  lang: Language;
  onUpdateCertificateStatus: (certId: string, status: CertificateStatus, reason: string) => void;
  onVerifyCode: (code: string, role: 'admin' | 'partner' | 'public', name: string) => Certificate | null;
}> = ({certificates, verifications, auditLogs, lang, onUpdateCertificateStatus, onVerifyCode}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<CertificateStatus | 'all'>('all');
  const [verifyInput, setVerifyInput] = useState('');
  const [verifyFeedback, setVerifyFeedback] = useState<string | null>(null);
  const [viewingCert, setViewingCert] = useState<Certificate | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<{cert: Certificate; targetStatus: 'suspended' | 'revoked'} | null>(null);
  const [reasonDraft, setReasonDraft] = useState('');
  const [auditDrawerOpen, setAuditDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'verifications' | 'audit'>('verifications');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopyCode = (code: string) => {
    try {
      void navigator.clipboard?.writeText(code);
    } catch {
      // Fallback ignored in restricted clipboard contexts
    }
    setCopiedCode(code);
    window.setTimeout(() => setCopiedCode((prev) => (prev === code ? null : prev)), 2000);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return certificates.filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (q) {
        return (
          c.id.toLowerCase().includes(q) ||
          c.verificationCode.toLowerCase().includes(q) ||
          c.candidateName.toLowerCase().includes(q) ||
          c.skillNameEn.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [certificates, search, statusFilter]);

  const handlePublicVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyInput.trim()) return;
    const found = onVerifyCode(verifyInput.trim(), 'public', 'Public Verification Portal');
    if (found) {
      setViewingCert(found);
      setVerifyFeedback(null);
    } else {
      setVerifyFeedback(`No certificate matched code "${verifyInput.trim()}". Verification attempt logged.`);
    }
  };

  return (
    <div className="px-4 sm:px-6 py-6 space-y-5 max-w-[1380px] mx-auto">
      {copiedCode && (
        <div className="fixed bottom-5 right-5 z-[80] px-4 py-2.5 rounded-xl bg-[#134052] text-white text-xs font-semibold shadow-xl border border-[#EAB85E]/50 inline-flex items-center gap-2">
          <Check className="w-4 h-4 text-[#EAB85E]" />
          <span>Copied! <span className="font-mono text-[#EAB85E]">{copiedCode}</span></span>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#134052]">
            {pickLang(lang, 'Certificate Registry & Verification', 'បញ្ជីវិញ្ញាបនបត្រ និងការផ្ទៀងផ្ទាត់', '证书注册库与公开验真')}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B]">
            {pickLang(lang, 'Centralized registry with public QR verification, status lifecycle, and mandatory revocation audit logs.', 'បញ្ជីវិញ្ញាបនបត្រកណ្តាល ការផ្ទៀងផ្ទាត់ QR និងកំណត់ហេតុសវនកម្ម។', '集中管理证书签发、公开扫码验真、吊销审计记录。')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAuditDrawerOpen(true)}
          className="h-9 px-3.5 rounded-xl bg-white border border-[#E6EBF0] hover:border-[#0D8A7E] text-[#134052] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <History className="w-3.5 h-3.5 text-[#0D8A7E]" />
          <span>{pickLang(lang, 'Audit & Verification Log', 'កំណត់ហេតុសវនកម្ម', '验真与审计日志')}</span>
          <span className="px-1.5 py-0.5 rounded-full bg-[#EAF7F5] text-[#0D8A7E] text-[10px] font-bold tabular-nums">
            {verifications.length + auditLogs.length}
          </span>
        </button>
      </div>

      {/* Prominent Public Verification Lookup Bar */}
      <form
        onSubmit={handlePublicVerify}
        className="rounded-2xl bg-[#EAF7F5] border-2 border-[#0D8A7E]/30 p-4 sm:p-5 space-y-2.5 text-xs shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-[#134052] text-sm">
            <span className="w-7 h-7 rounded-lg bg-[#0D8A7E] text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <span>Public Verification Lookup</span>
          </div>
          <button
            type="button"
            onClick={() => setVerifyInput(certificates[0]?.verificationCode ?? 'APMP-BAR-88412A')}
            className="text-[11px] font-mono text-[#0D8A7E] hover:underline cursor-pointer"
          >
            Try sample: {certificates[0]?.verificationCode ?? 'APMP-BAR-88412A'}
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            value={verifyInput}
            onChange={(e) => setVerifyInput(e.target.value)}
            placeholder="Enter certificate verification code (e.g. APMP-BAR-88412A)..."
            className="flex-1 min-w-[220px] h-10 px-3.5 rounded-xl border border-[#0D8A7E]/35 bg-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-[#0D8A7E]/25"
          />
          <button
            type="submit"
            className="h-10 px-5 rounded-xl bg-[#0D8A7E] hover:bg-[#0B6E65] text-white font-semibold cursor-pointer"
          >
            Verify Code
          </button>
        </div>
        {verifyFeedback && (
          <div className="text-[#DC2626] font-medium text-[11px]">{verifyFeedback}</div>
        )}
      </form>

      {/* Filter */}
      <div className="flex flex-wrap gap-2.5 text-xs">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search ID, holder, skill..." className="w-full h-9 pl-8 pr-2.5 rounded-xl border border-[#E6EBF0] bg-white" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as CertificateStatus | 'all')} className="h-9 px-3 rounded-xl border border-[#E6EBF0] bg-white">
          <option value="all">All Statuses</option>
          {(Object.keys(CERT_STATUS_LABELS) as CertificateStatus[]).map((s) => (
            <option key={s} value={s}>{CERT_STATUS_LABELS[s][lang]}</option>
          ))}
        </select>
      </div>

      {/* Registry Table */}
      <div className="mp-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-[#F8FAFB] border-b border-[#E6EBF0] text-[10.5px] font-semibold text-[#64748B] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Certificate ID</th>
                <th className="py-3 px-3">Candidate</th>
                <th className="py-3 px-3">Skill / Score</th>
                <th className="py-3 px-3">Issued / Expiry</th>
                <th className="py-3 px-3">Verify Code</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6EBF0]">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-[#F8FAFB]/70">
                  <td className="py-3 px-4 font-mono font-semibold text-[#134052] whitespace-nowrap">{c.id}</td>
                  <td className="py-3 px-3 font-semibold text-[#0F172A]">{c.candidateName}</td>
                  <td className="py-3 px-3">
                    <div>{pickLang(lang, c.skillNameEn, c.skillNameKm, c.skillNameZh)}</div>
                    <div className="text-[10.5px] text-[#0D8A7E] font-semibold tabular-nums">{c.score}/100</div>
                  </td>
                  <td className="py-3 px-3 font-mono text-[11px] whitespace-nowrap">
                    <div>{c.issueDate}</div>
                    <div className="text-[#64748B]">{c.expiryDate ?? 'No Expiry'}</div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="inline-flex items-center gap-1.5">
                      <span className="font-mono text-[11px] text-[#0D8A7E] font-semibold">{c.verificationCode}</span>
                      <button
                        type="button"
                        onClick={() => handleCopyCode(c.verificationCode)}
                        title="Copy verification code"
                        className="h-6 px-1.5 rounded-md border border-[#E6EBF0] bg-white hover:border-[#0D8A7E] hover:bg-[#EAF7F5] text-[#475569] hover:text-[#0D8A7E] inline-flex items-center gap-1 text-[10px] font-semibold cursor-pointer transition-colors"
                      >
                        {copiedCode === c.verificationCode ? (
                          <Check className="w-3 h-3 text-[#0D8A7E]" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span className="hidden xl:inline">
                          {copiedCode === c.verificationCode ? 'Copied' : 'Copy Code'}
                        </span>
                      </button>
                    </div>
                  </td>
                  <td className="py-3 px-3"><CertificateStatusBadge status={c.status} lang={lang} /></td>
                  <td className="py-3 px-4">
                    <div className="flex justify-end gap-1.5">
                      <button type="button" onClick={() => setViewingCert(c)} className="h-7 px-2 rounded-lg border border-[#E6EBF0] bg-white hover:border-[#0D8A7E] inline-flex items-center gap-1 text-[11px] cursor-pointer">
                        <Eye className="w-3 h-3" /> View
                      </button>
                      {c.status === 'active' && (
                        <>
                          <button type="button" onClick={() => {setRevokeTarget({cert: c, targetStatus: 'suspended'}); setReasonDraft('');}} className="h-7 px-2 rounded-lg border border-[#EAB85E]/50 bg-[#FEF6E6] text-[#B45309] text-[11px] font-medium cursor-pointer">Suspend</button>
                          <button type="button" onClick={() => {setRevokeTarget({cert: c, targetStatus: 'revoked'}); setReasonDraft('');}} className="h-7 px-2 rounded-lg border border-[#DC2626]/25 bg-[#FEF2F2] text-[#DC2626] text-[11px] font-medium cursor-pointer">Revoke</button>
                        </>
                      )}
                      {c.status === 'suspended' && (
                        <button type="button" onClick={() => onUpdateCertificateStatus(c.id, 'active', 'Reinstated by Admin')} className="h-7 px-2 rounded-lg bg-[#0D8A7E] hover:bg-[#0B6E65] text-white text-[11px] font-medium cursor-pointer">Reinstate</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Verification & Audit Log Slide-Over Drawer */}
      {auditDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40" onClick={() => setAuditDrawerOpen(false)}>
          <aside
            className="w-full max-w-md bg-white h-full shadow-2xl border-l border-[#E6EBF0] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 apmp-teal-gradient border-b-2 border-[#EAB85E] text-white flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-sm font-semibold">Audit & Verification Log</h2>
                <p className="text-[11px] text-white/80">Immutable verification attempts and status changes</p>
              </div>
              <button type="button" onClick={() => setAuditDrawerOpen(false)} className="w-7 h-7 rounded-lg hover:bg-white/15 flex items-center justify-center cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="px-5 pt-3 border-b border-[#E6EBF0] flex gap-1.5 bg-[#F8FAFB] shrink-0">
              <button
                type="button"
                onClick={() => setDrawerTab('verifications')}
                className={`px-3 py-2 text-xs font-semibold border-b-2 cursor-pointer ${
                  drawerTab === 'verifications'
                    ? 'border-[#0D8A7E] text-[#0D8A7E]'
                    : 'border-transparent text-[#64748B]'
                }`}
              >
                Verification History ({verifications.length})
              </button>
              <button
                type="button"
                onClick={() => setDrawerTab('audit')}
                className={`px-3 py-2 text-xs font-semibold border-b-2 cursor-pointer ${
                  drawerTab === 'audit'
                    ? 'border-[#0D8A7E] text-[#0D8A7E]'
                    : 'border-transparent text-[#64748B]'
                }`}
              >
                Revocation & Audit ({auditLogs.length})
              </button>
            </div>
            <div className="flex-1 overflow-y-auto gov-scroll p-5 text-xs">
              {drawerTab === 'verifications' ? (
                <div className="divide-y divide-[#E6EBF0]">
                  {verifications.map((v) => (
                    <div key={v.id} className="py-2.5 flex items-center justify-between gap-2">
                      <div>
                        <div className="font-mono font-semibold text-[#134052]">{v.verificationCode}</div>
                        <div className="text-[10.5px] text-[#64748B]">{v.verifiedByName} ({v.verifiedByRole}) · {v.verifiedAt}</div>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold border ${
                        v.outcome === 'valid'
                          ? 'bg-[#EAF7F5] text-[#0D8A7E] border-[#0D8A7E]/25'
                          : 'bg-[#FEF2F2] text-[#DC2626] border-[#DC2626]/25'
                      }`}>
                        {v.outcome}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="divide-y divide-[#E6EBF0]">
                  {auditLogs.map((l) => (
                    <div key={l.id} className="py-2.5 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#134052]">{l.action} · <span className="font-mono text-[10.5px]">{l.entityId}</span></span>
                        <span className="font-mono text-[10px] text-[#64748B] shrink-0">{l.timestamp}</span>
                      </div>
                      <div className="text-[11px] text-[#475569]">{l.actor} ({l.role}) — {l.details}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

      {viewingCert && (
        <CertificateCardModal
          certificate={viewingCert}
          lang={lang}
          showScore
          publicMode
          onClose={() => setViewingCert(null)}
        />
      )}

      {revokeTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-[#E6EBF0] p-5 space-y-3 text-xs">
            <h3 className="text-sm font-semibold text-[#134052]">
              {revokeTarget.targetStatus === 'revoked' ? 'Revoke Certificate' : 'Suspend Certificate'} · {revokeTarget.cert.id}
            </h3>
            <p className="text-[#475569]">A mandatory reason will be permanently recorded in the audit log.</p>
            <textarea
              rows={2}
              required
              value={reasonDraft}
              onChange={(e) => setReasonDraft(e.target.value)}
              placeholder="Enter reason..."
              className="w-full p-2.5 rounded-xl border border-[#E6EBF0]"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setRevokeTarget(null)} className="h-8 px-3 rounded-xl border border-[#E6EBF0] cursor-pointer">Cancel</button>
              <button
                type="button"
                disabled={!reasonDraft.trim()}
                onClick={() => {
                  onUpdateCertificateStatus(revokeTarget.cert.id, revokeTarget.targetStatus, reasonDraft.trim());
                  setRevokeTarget(null);
                }}
                className="h-8 px-4 rounded-xl bg-[#DC2626] disabled:opacity-50 text-white font-semibold cursor-pointer"
              >
                Confirm {revokeTarget.targetStatus}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
