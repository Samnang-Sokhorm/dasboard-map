import React, {useEffect, useRef, useState} from 'react';
import {
  Bell,
  ChevronDown,
  Globe,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import type {Translations} from '../data/i18n';
import type {Language, NavPageId, NotificationItem, PortalRole} from '../types/apmp';

interface TopBarProps {
  activePage: NavPageId;
  portalRole: PortalRole;
  onChangePortalRole: (role: PortalRole) => void;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onOpenMobileMenu: () => void;
  onNavigate: (page: NavPageId) => void;
  globalSearch: string;
  onGlobalSearchChange: (val: string) => void;
  onGlobalSearchSubmit: () => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  t: Translations;
}

export const TopBar: React.FC<TopBarProps> = ({
  activePage,
  portalRole,
  onChangePortalRole,
  lang,
  onChangeLang,
  onOpenMobileMenu,
  onNavigate,
  globalSearch,
  onGlobalSearchChange,
  onGlobalSearchSubmit,
  notifications,
  onMarkAllRead,
  t,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const pageTitle =
    portalRole === 'partner'
      ? lang === 'km'
        ? 'វិបផតថលហាងដៃគូ'
        : lang === 'zh'
          ? '商户合作伙伴工作台'
          : 'Shop Partner Portal'
      : portalRole === 'seeker'
        ? lang === 'km'
          ? 'កម្មវិធីស្វែងរកការងារ'
          : lang === 'zh'
            ? '求职者应用'
            : 'Job Seeker App'
        : t.nav[activePage];

  const searchHint =
    lang === 'km'
      ? 'ស្វែងរក សមាជិក / ការងារ / វិញ្ញាបនបត្រ...'
      : lang === 'zh'
        ? '搜索商户 / 职位 / 证书编号...'
        : 'Search members, jobs, or CERT code...';

  return (
    <header className="h-16 bg-white border-b border-[#E6EBF0] px-4 sm:px-6 flex items-center justify-between gap-3 shrink-0 z-20">
      {/* Left: Mobile trigger + Breadcrumb / Current View Title */}
      <div className="flex items-center gap-3 min-w-0">
        {portalRole === 'admin' && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation"
            className="lg:hidden p-2 -ml-2 rounded-xl text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-[#64748B] truncate">
            <span className="hidden sm:inline font-medium text-[#64748B]">{t.appShort}</span>
            <span className="hidden sm:inline text-[#CBD5E1]">/</span>
            <span className="font-semibold text-[#134052] truncate">{pageTitle}</span>
          </div>
          <div className="hidden md:flex items-center gap-2 mt-0.5">
            <span className="text-[11px] text-[#64748B] truncate">{t.demoNotice}</span>
          </div>
        </div>
      </div>

      {/* Right: 3-Role Switcher, Global Search, Language Dropdown, Notifications, Admin Chip */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {/* Compact 3-Role Portal Switcher Pill */}
        <div
          className="inline-flex items-center p-1 rounded-xl bg-[#F1F5F9] border border-[#E6EBF0]"
          role="group"
          aria-label="Switch platform portal"
        >
          {(
            [
              {id: 'admin', en: 'Main Admin', km: 'រដ្ឋបាល', zh: '管理端'},
              {id: 'partner', en: 'Shop Partner', km: 'ហាងដៃគូ', zh: '商户端'},
              {id: 'seeker', en: 'Job Seeker', km: 'ស្វែងរកការងារ', zh: '求职端'},
            ] as const
          ).map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => onChangePortalRole(r.id)}
              className={`px-2.5 sm:px-3 py-1.5 text-[11px] font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                portalRole === r.id
                  ? 'bg-[#0D8A7E] text-white shadow-sm'
                  : 'text-[#475569] hover:text-[#0D8A7E]'
              }`}
            >
              {lang === 'km' ? r.km : lang === 'zh' ? r.zh : r.en}
            </button>
          ))}
        </div>

        {/* Global Search (Members / Jobs / Certificates) */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onGlobalSearchSubmit();
          }}
          className="hidden xl:flex items-center relative w-64"
        >
          <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => onGlobalSearchChange(e.target.value)}
            placeholder={searchHint}
            className="w-full h-9 pl-9 pr-3 text-xs bg-[#F8FAFB] border border-[#E6EBF0] rounded-xl text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:bg-white focus:border-[#0D8A7E] transition-colors"
          />
        </form>

        {/* Compact Language Dropdown */}
        <label className="relative inline-flex items-center h-9 rounded-xl bg-[#F8FAFB] border border-[#E6EBF0] hover:border-[#0D8A7E]/50 px-2.5 gap-1.5 cursor-pointer transition-colors shrink-0">
          <Globe className="w-3.5 h-3.5 text-[#0D8A7E] shrink-0" />
          <select
            value={lang}
            onChange={(e) => onChangeLang(e.target.value as Language)}
            aria-label="Select language"
            className="bg-transparent text-xs font-semibold text-[#0F172A] focus:outline-none cursor-pointer pr-0.5"
          >
            <option value="km">ខ្មែរ</option>
            <option value="en">EN</option>
            <option value="zh">中文</option>
          </select>
        </label>

        {/* Notifications Bell with Unread Count & Read All */}
        <div ref={notifRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((v) => !v);
              setProfileOpen(false);
            }}
            aria-label={t.header.notifications}
            className="relative h-9 w-9 rounded-xl border border-[#E6EBF0] bg-white hover:bg-[#F8FAFB] hover:border-[#0D8A7E]/40 flex items-center justify-center text-[#334155] cursor-pointer transition-colors"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#DC2626] text-white text-[10px] font-bold flex items-center justify-center tabular-nums shadow-sm">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-[#E6EBF0] rounded-2xl shadow-xl z-40 overflow-hidden">
              <div className="px-4 py-3 border-b border-[#E6EBF0] flex items-center justify-between bg-[#F8FAFB]">
                <span className="text-xs font-semibold text-[#134052]">
                  {t.header.notifications}
                  {unreadCount > 0 && (
                    <span className="ml-1.5 text-[10.5px] font-semibold text-[#B45309] tabular-nums">
                      ({unreadCount})
                    </span>
                  )}
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="text-xs font-semibold text-[#0D8A7E] hover:text-[#0B6E65] hover:underline cursor-pointer"
                  >
                    {t.header.markAllRead}
                  </button>
                )}
              </div>
              <div className="divide-y divide-[#E6EBF0] max-h-72 overflow-y-auto gov-scroll">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`px-4 py-3 text-xs transition-colors ${
                      n.read ? 'bg-white' : 'bg-[#EAF7F5]/50'
                    }`}
                  >
                    <p className="font-medium text-[#0F172A] leading-snug">
                      {lang === 'km' ? n.titleKm : n.titleEn}
                    </p>
                    <p className="text-[#64748B] mt-1 tabular-nums">
                      {lang === 'km' ? n.timeAgoKm : n.timeAgoEn}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Current Admin User Chip */}
        <div ref={profileRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((v) => !v);
              setNotifOpen(false);
            }}
            className="h-9 pl-1.5 pr-2.5 rounded-xl border border-[#E6EBF0] bg-white hover:bg-[#F8FAFB] hover:border-[#0D8A7E]/40 flex items-center gap-2 cursor-pointer transition-colors"
          >
            <div className="w-6 h-6 rounded-lg apmp-teal-gradient text-[#EAB85E] text-[10.5px] font-bold flex items-center justify-center shrink-0">
              SM
            </div>
            <span className="hidden sm:inline text-xs font-semibold text-[#0F172A] whitespace-nowrap">
              {t.header.profile}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white border border-[#E6EBF0] rounded-2xl shadow-xl z-40 py-1.5 overflow-hidden">
              <div className="px-3.5 py-2.5 border-b border-[#E6EBF0] bg-[#F8FAFB]">
                <div className="text-xs font-semibold text-[#0F172A]">Sokunthea Meas</div>
                <div className="text-[11px] text-[#64748B]">{t.header.roleLabel}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onNavigate('admin');
                  setProfileOpen(false);
                }}
                className="w-full px-3.5 py-2 text-left text-xs text-[#0F172A] hover:bg-[#EAF7F5] hover:text-[#0D8A7E] flex items-center gap-2 cursor-pointer transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#0D8A7E]" />
                {t.header.adminConsole}
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigate('settings');
                  setProfileOpen(false);
                }}
                className="w-full px-3.5 py-2 text-left text-xs text-[#0F172A] hover:bg-[#EAF7F5] hover:text-[#0D8A7E] flex items-center gap-2 cursor-pointer transition-colors"
              >
                <Settings className="w-3.5 h-3.5 text-[#0D8A7E]" />
                {t.header.accountSettings}
              </button>
              <div className="border-t border-[#E6EBF0] my-1" />
              <button
                type="button"
                onClick={() => setProfileOpen(false)}
                className="w-full px-3.5 py-2 text-left text-xs text-[#64748B] hover:bg-[#F1F5F9] flex items-center gap-2 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                {t.header.signOut}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
