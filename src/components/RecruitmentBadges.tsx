import React from 'react';
import {
  AlertCircle,
  Ban,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Clock,
  Eye,
  FileEdit,
  PauseCircle,
  Star,
  UserCheck,
  XCircle,
} from 'lucide-react';
import type {Language} from '../types/apmp';
import type {
  ApplicationStatus,
  EmploymentType,
  JobCategoryMeta,
  JobStatus,
  SalaryType,
  StaffRequestStatus,
  StaffRequestUrgency,
} from '../types/recruitment';

export function pickLang(lang: Language, en: string, km: string, zh?: string): string {
  if (lang === 'km') return km;
  if (lang === 'zh') return zh ?? en;
  return en;
}

export const JOB_CATEGORIES: JobCategoryMeta[] = [
  {id: 'barista_beverage', nameEn: 'Barista', nameKm: 'អ្នកឆុងកាហ្វេ', nameZh: '咖啡师'},
  {id: 'front_of_house', nameEn: 'Waiter / Waitress', nameKm: 'អ្នករត់តុ / សេវាកម្ម', nameZh: '服务员'},
  {id: 'kitchen_culinary', nameEn: 'Kitchen Staff', nameKm: 'ចុងភៅ និងផ្ទះបាយ', nameZh: '后厨人员'},
  {id: 'retail_sales', nameEn: 'Cashier & Retail', nameKm: 'បេឡា និងលក់រាយ', nameZh: '收银与零售'},
  {id: 'hospitality_entertainment', nameEn: 'Restaurant & Hospitality', nameKm: 'ភោជនីយដ្ឋាន និងបដិសណ្ឋារកិច្ច', nameZh: '餐饮与招待'},
  {id: 'delivery', nameEn: 'Delivery', nameKm: 'ដឹកជញ្ជូន', nameZh: '配送员'},
  {id: 'operations_admin', nameEn: 'Administration', nameKm: 'រដ្ឋបាល', nameZh: '行政管理'},
  {id: 'it', nameEn: 'IT & Systems', nameKm: 'បច្ចេកវិទ្យាព័ត៌មាន (IT)', nameZh: 'IT与系统'},
  {id: 'management', nameEn: 'Management', nameKm: 'ការគ្រប់គ្រង', nameZh: '管理岗位'},
];

export const JOB_CATEGORY_BY_ID: Record<string, JobCategoryMeta> = Object.fromEntries(
  JOB_CATEGORIES.map((c) => [c.id, c]),
);

export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, {en: string; km: string; zh: string}> = {
  full_time: {en: 'Full-time', km: 'ពេញម៉ោង', zh: '全职'},
  part_time: {en: 'Part-time', km: 'ក្រៅម៉ោង', zh: '兼职'},
  temporary: {en: 'Temporary', km: 'បណ្តោះអាសន្ន', zh: '临时'},
  internship: {en: 'Internship', km: 'ហាត់ការ', zh: '实习'},
};

export const SALARY_TYPE_LABELS: Record<SalaryType, {en: string; km: string; zh: string}> = {
  monthly: {en: '/mo', km: '/ខែ', zh: '/月'},
  daily: {en: '/day', km: '/ថ្ងៃ', zh: '/天'},
  hourly: {en: '/hr', km: '/ម៉ោង', zh: '/小时'},
};

export const JOB_STATUS_LABELS: Record<JobStatus, {en: string; km: string; zh: string}> = {
  draft: {en: 'Draft', km: 'សេចក្តីព្រាង', zh: '草稿'},
  pending_approval: {en: 'Pending Approval', km: 'រង់ចាំអនុម័ត', zh: '待审核'},
  published: {en: 'Published', km: 'បានផ្សព្វផ្សាយ', zh: '已发布'},
  paused: {en: 'Paused', km: 'ផ្អាកបណ្តោះអាសន្ន', zh: '已暂停'},
  filled: {en: 'Filled / Closed', km: 'បានជ្រើសរើសគ្រប់ / បិទ', zh: '已招满/关闭'},
  expired: {en: 'Expired', km: 'ផុតកំណត់', zh: '已过期'},
  rejected: {en: 'Rejected', km: 'បានបដិសេធ', zh: '已驳回'},
};

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, {en: string; km: string; zh: string}> = {
  new: {en: 'Applied', km: 'បានដាក់ពាក្យ', zh: '已申请'},
  reviewing: {en: 'Viewed', km: 'បានមើល / កំពុងពិនិត្យ', zh: '已查看'},
  shortlisted: {en: 'Shortlisted', km: 'បញ្ជីសម្រាំង', zh: '入围'},
  interview_scheduled: {en: 'Interview', km: 'ណាត់សម្ភាសន៍', zh: '面试中'},
  accepted: {en: 'Hired', km: 'បានជ្រើសរើស', zh: '已录用'},
  rejected: {en: 'Rejected', km: 'បានបដិសេធ', zh: '未录用'},
  withdrawn: {en: 'Withdrawn', km: 'បានដកពាក្យ', zh: '已撤回'},
};

export const URGENCY_LABELS: Record<StaffRequestUrgency, {en: string; km: string; zh: string}> = {
  low: {en: 'Low', km: 'ទាប', zh: '低'},
  normal: {en: 'Normal', km: 'ធម្មតា', zh: '普通'},
  high: {en: 'High', km: 'ខ្ពស់', zh: '高'},
  urgent: {en: 'Urgent', km: 'បន្ទាន់', zh: '紧急'},
};

export const STAFF_REQUEST_STATUS_LABELS: Record<StaffRequestStatus, {en: string; km: string; zh: string}> = {
  open: {en: 'Open', km: 'កំពុងបើក', zh: '待处理'},
  partially_filled: {en: 'Partially Filled', km: 'បានជ្រើសរើសខ្លះ', zh: '部分完成'},
  fulfilled: {en: 'Fulfilled', km: 'គ្រប់ចំនួន', zh: '已完成'},
  cancelled: {en: 'Cancelled / Rejected', km: 'បានបោះបង់ / បដិសេធ', zh: '已取消/驳回'},
};

export function formatSalaryRange(
  min: number,
  max: number,
  salaryType: SalaryType,
  lang: Language,
): string {
  const unit = SALARY_TYPE_LABELS[salaryType][lang];
  if (min === max) return `$${min.toLocaleString()}${unit}`;
  return `$${min.toLocaleString()}–$${max.toLocaleString()}${unit}`;
}

export const JobStatusBadge: React.FC<{status: JobStatus; lang: Language}> = ({status, lang}) => {
  const label = JOB_STATUS_LABELS[status][lang];
  const styles: Record<JobStatus, {cls: string; Icon: React.ComponentType<{className?: string}>}> = {
    published: {cls: 'bg-emerald-50 text-emerald-800 border-emerald-200', Icon: CheckCircle2},
    pending_approval: {cls: 'bg-amber-50 text-amber-800 border-amber-200', Icon: Clock},
    draft: {cls: 'bg-slate-100 text-slate-700 border-slate-200', Icon: FileEdit},
    paused: {cls: 'bg-blue-50 text-blue-800 border-blue-200', Icon: PauseCircle},
    filled: {cls: 'bg-[#17365D]/10 text-[#17365D] border-[#17365D]/20', Icon: UserCheck},
    expired: {cls: 'bg-orange-50 text-orange-800 border-orange-200', Icon: AlertCircle},
    rejected: {cls: 'bg-red-50 text-red-800 border-red-200', Icon: XCircle},
  };
  const {cls, Icon} = styles[status];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium border whitespace-nowrap ${cls}`}>
      <Icon className="w-3 h-3 shrink-0" />
      {label}
    </span>
  );
};

export const ApplicationStatusBadge: React.FC<{status: ApplicationStatus; lang: Language}> = ({
  status,
  lang,
}) => {
  const label = APPLICATION_STATUS_LABELS[status][lang];
  const styles: Record<ApplicationStatus, {cls: string; Icon: React.ComponentType<{className?: string}>}> = {
    new: {cls: 'bg-sky-50 text-sky-800 border-sky-200', Icon: Briefcase},
    reviewing: {cls: 'bg-amber-50 text-amber-800 border-amber-200', Icon: Eye},
    shortlisted: {cls: 'bg-indigo-50 text-indigo-800 border-indigo-200', Icon: Star},
    interview_scheduled: {cls: 'bg-purple-50 text-purple-800 border-purple-200', Icon: CalendarClock},
    accepted: {cls: 'bg-emerald-50 text-emerald-800 border-emerald-200', Icon: CheckCircle2},
    rejected: {cls: 'bg-red-50 text-red-800 border-red-200', Icon: XCircle},
    withdrawn: {cls: 'bg-slate-100 text-slate-600 border-slate-200', Icon: Ban},
  };
  const {cls, Icon} = styles[status];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium border whitespace-nowrap ${cls}`}>
      <Icon className="w-3 h-3 shrink-0" />
      {label}
    </span>
  );
};

export const UrgencyBadge: React.FC<{urgency: StaffRequestUrgency; lang: Language}> = ({
  urgency,
  lang,
}) => {
  const label = URGENCY_LABELS[urgency][lang];
  const cls =
    urgency === 'urgent'
      ? 'bg-red-50 text-red-800 border-red-200'
      : urgency === 'high'
        ? 'bg-orange-50 text-orange-800 border-orange-200'
        : urgency === 'normal'
          ? 'bg-blue-50 text-blue-800 border-blue-200'
          : 'bg-slate-100 text-slate-600 border-slate-200';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border whitespace-nowrap ${cls}`}>
      {label}
    </span>
  );
};

export const StaffRequestStatusBadge: React.FC<{status: StaffRequestStatus; lang: Language}> = ({
  status,
  lang,
}) => {
  const label = STAFF_REQUEST_STATUS_LABELS[status][lang];
  const cls =
    status === 'fulfilled'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : status === 'partially_filled'
        ? 'bg-amber-50 text-amber-800 border-amber-200'
        : status === 'cancelled'
          ? 'bg-slate-100 text-slate-600 border-slate-200'
          : 'bg-[#17365D]/10 text-[#17365D] border-[#17365D]/20';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border whitespace-nowrap ${cls}`}>
      {label}
    </span>
  );
};

export const DemoDataBadge: React.FC<{lang: Language}> = ({lang}) => (
  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#EAB85E]/20 text-[#7A5D23] border border-[#EAB85E]/50 whitespace-nowrap">
    {pickLang(
      lang,
      'Demo Data · Frontend Prototype',
      'ទិន្នន័យសាកល្បង (Frontend)',
      '演示数据 · 前端原型',
    )}
  </span>
);
