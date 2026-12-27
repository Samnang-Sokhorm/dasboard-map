import React, {useState} from 'react';
import {Check, CheckCircle2, Plus, X} from 'lucide-react';
import type {Translations} from '../data/i18n';
import {ROLE_PERMISSIONS} from '../data/mockMembers';
import type {ActivityEntry, AdminUser, Language} from '../types/apmp';

interface AdminViewProps {
  users: AdminUser[];
  activities: ActivityEntry[];
  lang: Language;
  t: Translations;
  onAddUser: (user: Omit<AdminUser, 'id' | 'lastLogin'>) => void;
  onToggleUserStatus: (id: string) => void;
}

export const AdminView: React.FC<AdminViewProps> = ({
  users,
  activities,
  lang,
  t,
  onAddUser,
  onToggleUserStatus,
}) => {
  const [tab, setTab] = useState<'users' | 'roles' | 'logs'>('users');
  const [addOpen, setAddOpen] = useState(false);
  const [nameEn, setNameEn] = useState('');
  const [nameKm, setNameKm] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<AdminUser['role']>('registrar');
  const [deptEn, setDeptEn] = useState('Member Registration Office');

  const handleSubmitUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameEn.trim() || !email.trim()) return;
    onAddUser({
      nameEn: nameEn.trim(),
      nameKm: nameKm.trim() || nameEn.trim(),
      email: email.trim(),
      role,
      departmentEn: deptEn.trim(),
      departmentKm: deptEn.trim(),
      status: 'active',
    });
    setAddOpen(false);
    setNameEn('');
    setNameKm('');
    setEmail('');
  };

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-[1600px] mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-[#17365D] tracking-tight">
            {t.admin.title}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            {t.admin.subtitle}
          </p>
        </div>
        {tab === 'users' && (
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="h-9 px-3.5 rounded-md bg-[#17365D] hover:bg-[#244B75] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {t.admin.addUser}
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#E2E8F0]">
        {(
          [
            ['users', t.admin.usersTab],
            ['roles', t.admin.rolesTab],
            ['logs', t.admin.logsTab],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              tab === id
                ? 'border-[#17365D] text-[#17365D]'
                : 'border-transparent text-[#64748B] hover:text-[#1F2937]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'users' && (
        <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] text-[#64748B] uppercase tracking-wider">
                  <th className="py-3 px-4">{t.common.owner}</th>
                  <th className="py-3 px-4">{t.members.email}</th>
                  <th className="py-3 px-4">{t.admin.department}</th>
                  <th className="py-3 px-4">{t.common.status}</th>
                  <th className="py-3 px-4">{t.admin.lastLogin}</th>
                  <th className="py-3 px-4 text-right">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-4 font-semibold text-[#1F2937]">
                      {lang === 'km' ? u.nameKm : u.nameEn}
                    </td>
                    <td className="py-3 px-4 font-mono text-[#475569]">{u.email}</td>
                    <td className="py-3 px-4 text-[#475569]">
                      {lang === 'km' ? u.departmentKm : u.departmentEn}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-medium border ${
                          u.status === 'active'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {u.status === 'active' ? t.common.active : t.common.inactive}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[#64748B] tabular-nums">
                      {u.lastLogin}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onToggleUserStatus(u.id)}
                        className="text-xs font-medium text-[#17365D] hover:underline cursor-pointer"
                      >
                        {u.status === 'active' ? t.admin.suspend : t.admin.restore}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'roles' && (
        <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] text-[#64748B] uppercase tracking-wider">
                  <th className="py-3 px-4">{t.admin.permission}</th>
                  {ROLE_PERMISSIONS.map((r) => (
                    <th key={r.id} className="py-3 px-4 text-center">
                      {lang === 'km' ? r.nameKm : r.nameEn}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {(
                  [
                    ['dashboard', t.nav.dashboard],
                    ['map', t.nav.map],
                    ['membersView', t.nav.members],
                    ['membersEdit', `${t.common.edit} ${t.nav.members}`],
                    ['gpsVerify', t.nav.locations],
                    ['reportsExport', t.nav.reports],
                    ['adminManage', t.nav.admin],
                  ] as const
                ).map(([key, label]) => (
                  <tr key={key}>
                    <td className="py-3 px-4 font-medium text-[#1F2937]">{label}</td>
                    {ROLE_PERMISSIONS.map((r) => (
                      <td key={r.id} className="py-3 px-4 text-center">
                        {r.permissions[key] ? (
                          <Check className="w-4 h-4 text-[#279B68] mx-auto" />
                        ) : (
                          <span className="text-[#CBD5E1]">—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'logs' && (
        <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] text-[#64748B] uppercase tracking-wider">
                  <th className="py-3 px-4">{t.common.date}</th>
                  <th className="py-3 px-4">{t.common.owner}</th>
                  <th className="py-3 px-4">{t.common.actions}</th>
                  <th className="py-3 px-4">{t.common.businessName}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {activities.map((a) => (
                  <tr key={a.id}>
                    <td className="py-2.5 px-4 font-mono text-[#64748B] tabular-nums whitespace-nowrap">
                      {a.timestamp}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-[#1F2937] whitespace-nowrap">
                      {a.actor}
                    </td>
                    <td className="py-2.5 px-4 text-[#17365D]">
                      {lang === 'km' ? a.actionKm : a.actionEn}
                    </td>
                    <td className="py-2.5 px-4 text-[#475569]">{a.targetName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {addOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setAddOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-lg border border-[#E2E8F0] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#17365D] text-white flex items-center justify-between">
              <h3 className="text-sm font-semibold">{t.admin.addUser}</h3>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="p-1 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmitUser} className="p-5 space-y-3.5 text-xs">
              <label className="block space-y-1">
                <span className="font-medium text-[#1F2937]">Name (EN)</span>
                <input
                  required
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  className="w-full h-9 px-3 border border-[#E2E8F0] rounded-md"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-medium text-[#1F2937]">Name (KM)</span>
                <input
                  value={nameKm}
                  onChange={(e) => setNameKm(e.target.value)}
                  className="w-full h-9 px-3 border border-[#E2E8F0] rounded-md"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-medium text-[#1F2937]">{t.members.email}</span>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-9 px-3 border border-[#E2E8F0] rounded-md"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-medium text-[#1F2937]">{t.admin.department}</span>
                <input
                  value={deptEn}
                  onChange={(e) => setDeptEn(e.target.value)}
                  className="w-full h-9 px-3 border border-[#E2E8F0] rounded-md"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-medium text-[#1F2937]">Role</span>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as AdminUser['role'])}
                  className="w-full h-9 px-2.5 border border-[#E2E8F0] rounded-md bg-white"
                >
                  <option value="super_admin">System Administrator</option>
                  <option value="gis_officer">GIS Verification Officer</option>
                  <option value="registrar">Membership Registrar</option>
                  <option value="analyst">Reporting Analyst</option>
                </select>
              </label>
              <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="h-9 px-4 rounded-md border border-[#E2E8F0] text-[#475569] cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className="h-9 px-4 rounded-md bg-[#17365D] text-white font-medium cursor-pointer"
                >
                  {t.common.create}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

interface SettingsViewProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  t: Translations;
  onResetDemoData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  lang,
  onChangeLang,
  t,
  onResetDemoData,
}) => {
  const [orgName, setOrgName] = useState('Phnom Penh Business & Hospitality Association');
  const [orgCode, setOrgCode] = useState('PBHA-PP-001');
  const [fiscalYear, setFiscalYear] = useState('2026');
  const [retention, setRetention] = useState('365 days');
  const [saved, setSaved] = useState(false);

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-4xl">
      <div>
        <h1 className="text-xl sm:text-2xl font-semibold text-[#17365D] tracking-tight">
          {t.settings.title}
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B] mt-1">
          {t.settings.subtitle}
        </p>
      </div>

      <section className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-4">
        <h2 className="text-sm font-semibold text-[#17365D] border-b border-[#E2E8F0] pb-2">
          {t.settings.generalTitle}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <label className="space-y-1 sm:col-span-2">
            <span className="font-medium text-[#1F2937]">{t.settings.orgName}</span>
            <input
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              className="w-full h-9 px-3 border border-[#E2E8F0] rounded-md"
            />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-[#1F2937]">{t.settings.orgCode}</span>
            <input
              value={orgCode}
              onChange={(e) => setOrgCode(e.target.value)}
              className="w-full h-9 px-3 font-mono border border-[#E2E8F0] rounded-md"
            />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-[#1F2937]">{t.settings.fiscalYear}</span>
            <input
              value={fiscalYear}
              onChange={(e) => setFiscalYear(e.target.value)}
              className="w-full h-9 px-3 font-mono border border-[#E2E8F0] rounded-md"
            />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-[#1F2937]">{t.settings.defaultMapCenter}</span>
            <input
              readOnly
              value="11.5564° N, 104.9282° E (Phnom Penh, Cambodia)"
              className="w-full h-9 px-3 font-mono bg-[#F8FAFC] border border-[#E2E8F0] rounded-md text-[#64748B]"
            />
          </label>
          <label className="space-y-1">
            <span className="font-medium text-[#1F2937]">{t.settings.auditRetention}</span>
            <select
              value={retention}
              onChange={(e) => setRetention(e.target.value)}
              className="w-full h-9 px-2.5 border border-[#E2E8F0] rounded-md bg-white"
            >
              <option>90 days</option>
              <option>180 days</option>
              <option>365 days</option>
              <option>7 years (archive)</option>
            </select>
          </label>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0]">
          {saved ? (
            <span className="text-xs text-emerald-700 font-medium inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              {t.settings.savedToast}
            </span>
          ) : (
            <span className="text-xs text-[#64748B]">{t.settings.dataNotice}</span>
          )}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onResetDemoData}
              className="h-9 px-3.5 rounded-md border border-[#E2E8F0] text-xs font-medium text-[#475569] hover:bg-[#F3F5F8] cursor-pointer"
            >
              {t.settings.resetDefaults}
            </button>
            <button
              type="button"
              onClick={() => {
                setSaved(true);
                window.setTimeout(() => setSaved(false), 2400);
              }}
              className="h-9 px-4 rounded-md bg-[#17365D] hover:bg-[#244B75] text-white text-xs font-medium cursor-pointer"
            >
              {t.common.save}
            </button>
          </div>
        </div>
      </section>

      <section className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-3">
        <h2 className="text-sm font-semibold text-[#17365D] border-b border-[#E2E8F0] pb-2">
          {t.settings.languageTitle}
        </h2>
        <div className="flex items-center justify-between gap-4">
          <div className="text-xs text-[#475569]">{t.settings.defaultLanguage}</div>
          <div className="inline-flex items-center p-1 bg-[#F3F5F8] border border-[#E2E8F0] rounded-md text-xs">
            <button
              type="button"
              onClick={() => onChangeLang('km')}
              className={`px-3 py-1.5 rounded font-semibold cursor-pointer ${
                lang === 'km' ? 'bg-[#17365D] text-white' : 'text-[#64748B]'
              }`}
            >
              ភាសាខ្មែរ (KH)
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              className={`px-3 py-1.5 rounded font-semibold cursor-pointer ${
                lang === 'en' ? 'bg-[#17365D] text-white' : 'text-[#64748B]'
              }`}
            >
              English (EN)
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
