import React from 'react';
import {
  AlertTriangle,
  Award,
  Ban,
  CheckCircle2,
  Clock,
  PauseCircle,
  PlayCircle,
  Printer,
  QrCode,
  ShieldCheck,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import type {Language} from '../types/apmp';
import type {
  AssessmentOutcome,
  BookingStatus,
  Certificate,
  CertificateStatus,
  ResultApprovalStatus,
} from '../types/skillTest';
import {pickLang} from './RecruitmentBadges';
import {QrCodeSvg} from './QrCodeSvg';

export const BOOKING_STATUS_LABELS: Record<BookingStatus, {en: string; km: string; zh: string}> = {
  pending: {en: 'Pending', km: 'រង់ចាំអនុម័ត', zh: '待确认'},
  confirmed: {en: 'Confirmed', km: 'បានបញ្ជាក់', zh: '已确认'},
  checked_in: {en: 'Checked In', km: 'បានចុះឈ្មោះ', zh: '已签到'},
  in_progress: {en: 'In Progress', km: 'កំពុងប្រឡង', zh: '考评中'},
  completed: {en: 'Completed', km: 'បានបញ្ចប់', zh: '已完成'},
  cancelled: {en: 'Cancelled', km: 'បានបោះបង់', zh: '已取消'},
  no_show: {en: 'No Show', km: 'មិនបានមក', zh: '缺席'},
};

export const CERT_STATUS_LABELS: Record<CertificateStatus, {en: string; km: string; zh: string}> = {
  pending: {en: 'Pending', km: 'រង់ចាំ', zh: '待签发'},
  active: {en: 'Active', km: 'មានសុពលភាព', zh: '有效'},
  expired: {en: 'Expired', km: 'ផុតកំណត់', zh: '已过期'},
  suspended: {en: 'Suspended', km: 'ផ្អាក', zh: '已暂停'},
  revoked: {en: 'Revoked', km: 'បានដកហូត', zh: '已撤销'},
};

export const OUTCOME_LABELS: Record<AssessmentOutcome, {en: string; km: string; zh: string}> = {
  passed: {en: 'Passed', km: 'ជាប់', zh: '通过'},
  failed: {en: 'Failed', km: 'ធ្លាក់', zh: '未通过'},
  pending_review: {en: 'Pending Review', km: 'រង់ចាំពិនិត្យ', zh: '待复核'},
};

export const APPROVAL_LABELS: Record<ResultApprovalStatus, {en: string; km: string; zh: string}> = {
  pending_approval: {en: 'Pending Approval', km: 'រង់ចាំអនុម័ត', zh: '待审批'},
  approved: {en: 'Approved', km: 'បានអនុម័ត', zh: '已审批'},
  rejected: {en: 'Rejected', km: 'បានបដិសេធ', zh: '已驳回'},
};

export const BookingStatusBadge: React.FC<{status: BookingStatus; lang: Language}> = ({
  status,
  lang,
}) => {
  const styles: Record<
    BookingStatus,
    {cls: string; Icon: React.ComponentType<{className?: string}>}
  > = {
    pending: {cls: 'bg-[#FEF6E6] text-[#B45309] border-[#EAB85E]/50', Icon: Clock},
    confirmed: {cls: 'bg-[#EAF7F5] text-[#0D8A7E] border-[#0D8A7E]/25', Icon: CheckCircle2},
    checked_in: {cls: 'bg-[#EAF7F5] text-[#0D8A7E] border-[#0D8A7E]/25', Icon: UserCheck},
    in_progress: {cls: 'bg-[#FEF6E6] text-[#B45309] border-[#EAB85E]/50', Icon: PlayCircle},
    completed: {cls: 'bg-[#EAF7F5] text-[#0D8A7E] border-[#0D8A7E]/25', Icon: Award},
    cancelled: {cls: 'bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]', Icon: Ban},
    no_show: {cls: 'bg-[#FEF2F2] text-[#DC2626] border-[#DC2626]/25', Icon: XCircle},
  };
  const {cls, Icon} = styles[status];
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${cls}`}
    >
      <Icon className="w-3 h-3 shrink-0" />
      {BOOKING_STATUS_LABELS[status][lang]}
    </span>
  );
};

export const CertificateStatusBadge: React.FC<{status: CertificateStatus; lang: Language}> = ({
  status,
  lang,
}) => {
  const styles: Record<
    CertificateStatus,
    {cls: string; Icon: React.ComponentType<{className?: string}>}
  > = {
    pending: {cls: 'bg-[#FEF6E6] text-[#B45309] border-[#EAB85E]/50', Icon: Clock},
    active: {cls: 'bg-[#EAF7F5] text-[#0D8A7E] border-[#0D8A7E]/25', Icon: ShieldCheck},
    expired: {cls: 'bg-[#FEF6E6] text-[#B45309] border-[#EAB85E]/50', Icon: AlertTriangle},
    suspended: {cls: 'bg-[#FEF2F2] text-[#DC2626] border-[#DC2626]/25', Icon: PauseCircle},
    revoked: {cls: 'bg-[#FEF2F2] text-[#DC2626] border-[#DC2626]/25', Icon: XCircle},
  };
  const {cls, Icon} = styles[status];
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${cls}`}
    >
      <Icon className="w-3 h-3 shrink-0" />
      {CERT_STATUS_LABELS[status][lang]}
    </span>
  );
};

export const OutcomeBadge: React.FC<{outcome: AssessmentOutcome; lang: Language}> = ({
  outcome,
  lang,
}) => {
  const cls =
    outcome === 'passed'
      ? 'bg-[#EAF7F5] text-[#0D8A7E] border-[#0D8A7E]/25'
      : outcome === 'failed'
        ? 'bg-[#FEF2F2] text-[#DC2626] border-[#DC2626]/25'
        : 'bg-[#FEF6E6] text-[#B45309] border-[#EAB85E]/50';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${cls}`}>
      {OUTCOME_LABELS[outcome][lang]}
    </span>
  );
};

export const VerifiedSkillBadge: React.FC<{label: string; score?: number}> = ({label, score}) => (
  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EAF7F5] text-[#0D8A7E] border border-[#0D8A7E]/25 text-[10.5px] font-semibold whitespace-nowrap">
    <Award className="w-3 h-3 text-[#EAB85E] shrink-0" />
    {label}
    {typeof score === 'number' && <span className="font-mono text-[#0B6E65]">· {score}%</span>}
  </span>
);

interface CertificateCardModalProps {
  certificate: Certificate;
  lang: Language;
  showScore: boolean;
  onClose: () => void;
  onVerify?: () => void;
  publicMode?: boolean;
}

/**
 * Shared Certificate Display & Verification Modal.
 * In public/partner mode, strictly avoids exposing candidate phone/email.
 */
export const CertificateCardModal: React.FC<CertificateCardModalProps> = ({
  certificate,
  lang,
  showScore,
  onClose,
  onVerify,
  publicMode = false,
}) => {
  const verifyPayload = `APMP-VERIFY:${certificate.verificationCode}:${certificate.id}`;
  const shareUrl = `${window.location.origin}/?verify=${certificate.verificationCode}`;

  const stampMeta: Record<Certificate['status'], {label: string; cls: string}> = {
    active: {
      label: pickLang(lang, 'VERIFIED ACTIVE', 'មានសុពលភាព', '有效认证'),
      cls: 'border-[#0D8A7E] text-[#0D8A7E] bg-[#EAF7F5]/90',
    },
    revoked: {
      label: pickLang(lang, 'REVOKED', 'បានដកហូត', '已撤销'),
      cls: 'border-[#DC2626] text-[#DC2626] bg-[#FEF2F2]/90',
    },
    suspended: {
      label: pickLang(lang, 'SUSPENDED', 'បានផ្អាក', '已暂停'),
      cls: 'border-[#B45309] text-[#B45309] bg-[#FEF6E6]/90',
    },
    expired: {
      label: pickLang(lang, 'EXPIRED', 'ផុតកំណត់', '已过期'),
      cls: 'border-[#B45309] text-[#B45309] bg-[#FEF6E6]/90',
    },
    pending: {
      label: pickLang(lang, 'PENDING ISSUE', 'រង់ចាំចេញ', '待签发'),
      cls: 'border-[#64748B] text-[#475569] bg-[#F1F5F9]/90',
    },
  };
  const stamp = stampMeta[certificate.status];

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/55 p-4 print:bg-white print:p-0">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border-2 border-[#E6EBF0] overflow-hidden print:shadow-none print:border-[#134052] print:max-w-full">
        <div className="px-6 py-4 apmp-teal-gradient border-b-4 border-[#EAB85E] text-white flex items-start justify-between gap-2">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/15 border border-[#EAB85E]/70 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5 text-[#EAB85E]" />
            </div>
            <div>
              <div className="text-[10.5px] uppercase tracking-widest text-[#F7E5BA] font-semibold">
                {publicMode
                  ? pickLang(lang, 'APMP Phnom Penh · Public Verification Record', 'APMP ភ្នំពេញ · កំណត់ត្រាផ្ទៀងផ្ទាត់សាធារណៈ', 'APMP 金边 · 公开验真记录')
                  : pickLang(lang, 'APMP Phnom Penh · Official Digital Certificate', 'APMP ភ្នំពេញ · វិញ្ញាបនបត្រឌីជីថលផ្លូវការ', 'APMP 金边 · 官方数字技能证书')}
              </div>
              <h3 className="text-lg font-bold leading-snug">
                {pickLang(lang, certificate.titleEn, certificate.titleKm, certificate.titleZh)}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-white/80 hover:text-white cursor-pointer print:hidden"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-xs relative">
          {/* Official Watermark Stamp */}
          <div className={`pointer-events-none select-none absolute top-5 right-6 -rotate-6 border-2 border-dashed rounded-lg px-2.5 py-1 text-[10px] font-black tracking-widest uppercase shadow-xs ${stamp.cls}`}>
            {stamp.label}
          </div>

          <div className="flex flex-wrap items-center gap-2 pr-28">
            <span className="font-mono text-[11px] font-semibold text-[#134052] bg-[#F1F5F9] px-2.5 py-1 rounded-lg border border-[#E6EBF0]">
              {certificate.id}
            </span>
            <CertificateStatusBadge status={certificate.status} lang={lang} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-4 items-center bg-[#F8FAFB] border border-[#E6EBF0] rounded-2xl p-4">
            <div className="space-y-2.5">
              <div>
                <div className="text-[10.5px] uppercase tracking-wider text-[#64748B] font-semibold">
                  {pickLang(lang, 'Awarded To', 'ផ្តល់ជូន', '持证人')}
                </div>
                <div className="text-lg font-bold text-[#134052]">{certificate.candidateName}</div>
              </div>
              <div>
                <div className="text-[10.5px] text-[#64748B]">
                  {pickLang(lang, 'Skill Category', 'ប្រភេទជំនាញ', '技能类别')}
                </div>
                <div className="font-semibold text-[#0F172A]">
                  {pickLang(lang, certificate.skillNameEn, certificate.skillNameKm, certificate.skillNameZh)}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <div className="text-[10px] text-[#64748B]">
                    {pickLang(lang, 'Issue Date', 'ថ្ងៃចេញ', '签发日期')}
                  </div>
                  <div className="font-mono font-semibold text-[#0F172A]">{certificate.issueDate}</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#64748B]">
                    {pickLang(lang, 'Expiry Date', 'ថ្ងៃផុតកំណត់', '有效期至')}
                  </div>
                  <div className="font-mono font-semibold text-[#0F172A]">
                    {certificate.expiryDate ?? pickLang(lang, 'No Expiry', 'គ្មានផុតកំណត់', '长期有效')}
                  </div>
                </div>
              </div>
              {showScore && (
                <div>
                  <div className="text-[10px] text-[#64748B]">
                    {pickLang(lang, 'Assessment Score', 'ពិន្ទុប្រឡង', '考核分数')}
                  </div>
                  <div className="font-bold text-[#0D8A7E] tabular-nums">{certificate.score} / 100</div>
                </div>
              )}
              {!showScore && (
                <div className="text-[10.5px] text-[#64748B] italic">
                  {pickLang(
                    lang,
                    'Numeric score hidden per candidate privacy preference.',
                    'ពិន្ទុត្រូវបានលាក់តាមការកំណត់ឯកជនភាពរបស់បេក្ខជន។',
                    '根据候选人隐私设置，具体分数已隐藏。',
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-col items-center gap-1.5 bg-white p-2.5 rounded-xl border border-[#E6EBF0]">
              <QrCodeSvg value={verifyPayload} size={116} darkColor="#0D8A7E" alt="Verification QR" />
              <div className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-[#134052]">
                <QrCode className="w-3 h-3 text-[#0D8A7E]" />
                {certificate.verificationCode}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px] text-[#475569]">
            <div className="p-2.5 rounded-xl bg-white border border-[#E6EBF0]">
              <div className="text-[#64748B]">{pickLang(lang, 'Issuing Center', 'មជ្ឈមណ្ឌលចេញ', '签发中心')}</div>
              <div className="font-semibold text-[#0F172A] mt-0.5">{certificate.centerName}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-[#E6EBF0]">
              <div className="text-[#64748B]">{pickLang(lang, 'Authorized Assessor', 'អ្នកវាយតម្លៃ', '主考官')}</div>
              <div className="font-semibold text-[#0F172A] mt-0.5">{certificate.assessorName}</div>
            </div>
          </div>

          {(certificate.status === 'revoked' || certificate.status === 'suspended') &&
            certificate.statusHistory.length > 0 && (
              <div className="p-2.5 rounded-xl bg-[#FEF2F2] border border-[#DC2626]/30 text-[#DC2626] text-[11px]">
                <strong>{pickLang(lang, 'Status Note: ', 'មូលហេតុ៖ ', '状态说明：')}</strong>
                {certificate.statusHistory[certificate.statusHistory.length - 1].reason}
              </div>
            )}

          <div className="p-2.5 rounded-xl bg-[#F8FAFB] border border-[#E6EBF0] text-[10.5px] text-[#64748B] break-all">
            <strong className="text-[#134052]">
              {pickLang(lang, 'Verification Link: ', 'តំណផ្ទៀងផ្ទាត់៖ ', '验真链接：')}
            </strong>
            {shareUrl}
          </div>

          <div className="text-[10.5px] text-[#64748B]">
            {pickLang(
              lang,
              'Privacy notice: Public verification exposes only holder name, skill title, issuing center, dates, and status — never phone or email.',
              'សេចក្តីជូនដំណឹងឯកជនភាព៖ ការផ្ទៀងផ្ទាត់សាធារណៈមិនបង្ហាញលេខទូរស័ព្ទ ឬអ៊ីមែលទេ។',
              '隐私提示：公开验真仅展示姓名、技能名称、中心、日期与状态，不泄露电话或邮箱。',
            )}
          </div>
        </div>

        <div className="px-6 py-3 bg-[#F8FAFB] border-t border-[#E6EBF0] flex flex-wrap justify-between items-center gap-2 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="h-9 px-3.5 rounded-xl border border-[#E6EBF0] bg-white hover:border-[#0D8A7E] text-[#134052] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-[#0D8A7E]" />
            {pickLang(lang, 'Print Certificate', 'បោះពុម្ពវិញ្ញាបនបត្រ', '打印证书')}
          </button>
          <div className="flex flex-wrap gap-2">
            {onVerify && (
              <button
                type="button"
                onClick={onVerify}
                className="h-9 px-3.5 rounded-xl bg-[#0D8A7E] hover:bg-[#0B6E65] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                {pickLang(lang, 'Log Verification Check', 'ផ្ទៀងផ្ទាត់ និងកត់ត្រា', '记录验真核查')}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 rounded-xl border border-[#E6EBF0] bg-white text-xs font-medium text-[#0F172A] cursor-pointer"
            >
              {pickLang(lang, 'Close', 'បិទ', '关闭')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
