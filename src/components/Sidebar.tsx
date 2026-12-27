import React, {useState} from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  CalendarCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  FileBarChart2,
  GraduationCap,
  LayoutDashboard,
  Map as MapIcon,
  MapPin,
  MapPinCheck,
  QrCode,
  Settings,
  ShieldCheck,
  Tags,
  UserCheck,
  UserSearch,
  Users,
  X,
} from 'lucide-react';
import type {Translations} from '../data/i18n';
import type {NavPageId} from '../types/apmp';

interface SidebarProps {
  activePage: NavPageId;
  onNavigate: (page: NavPageId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  t: Translations;
  missingGpsCount: number;
  pendingCount: number;
  pendingJobsCount?: number;
  openStaffRequestsCount?: number;
  pendingTestBookingsCount?: number;
  pendingResultsCount?: number;
}

interface NavGroup {
  key: string;
  label: string;
  count: number;
  items: Array<{
    id: NavPageId;
    label: string;
    Icon: React.ComponentType<{className?: string}>;
    badge?: number;
    badgeTone?: 'amber' | 'teal';
  }>;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onNavigate,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  t,
  missingGpsCount,
  pendingCount,
  pendingJobsCount = 0,
  openStaffRequestsCount = 0,
  pendingTestBookingsCount = 0,
  pendingResultsCount = 0,
}) => {
  const [closedGroups, setClosedGroups] = useState<Record<string, boolean>>({});

  const groups: NavGroup[] = [
    {
      key: 'core',
      label: `${t.navGroups.overview} & ${t.navGroups.registry}`,
      count: 9,
      items: [
        {id: 'dashboard', label: t.nav.dashboard, Icon: LayoutDashboard},
        {id: 'map', label: t.nav.map, Icon: MapIcon},
        {id: 'members', label: t.nav.members, Icon: Users, badge: pendingCount, badgeTone: 'amber'},
        {id: 'directory', label: t.nav.directory, Icon: BookOpen},
        {id: 'categories', label: t.nav.categories, Icon: Tags},
        {id: 'locations', label: t.nav.locations, Icon: MapPinCheck, badge: missingGpsCount, badgeTone: 'amber'},
        {id: 'reports', label: t.nav.reports, Icon: BarChart3},
        {id: 'admin', label: t.nav.admin, Icon: ShieldCheck},
        {id: 'settings', label: t.nav.settings, Icon: Settings},
      ],
    },
    {
      key: 'recruitment',
      label: t.navGroups.recruitment,
      count: 7,
      items: [
        {id: 'job-overview', label: t.nav['job-overview'], Icon: Briefcase},
        {id: 'job-posts', label: t.nav['job-posts'], Icon: ClipboardList, badge: pendingJobsCount, badgeTone: 'amber'},
        {id: 'staff-requests', label: t.nav['staff-requests'], Icon: Users, badge: openStaffRequestsCount, badgeTone: 'teal'},
        {id: 'applicants', label: t.nav.applicants, Icon: UserCheck},
        {id: 'job-seekers', label: t.nav['job-seekers'], Icon: UserSearch},
        {id: 'job-map', label: t.nav['job-map'], Icon: MapPin},
        {id: 'recruitment-reports', label: t.nav['recruitment-reports'], Icon: FileBarChart2},
      ],
    },
    {
      key: 'skillTests',
      label: t.navGroups.skillTests,
      count: 7,
      items: [
        {id: 'skill-dashboard', label: t.nav['skill-dashboard'], Icon: GraduationCap},
        {id: 'test-centers', label: t.nav['test-centers'], Icon: Building2},
        {id: 'skill-assessments', label: t.nav['skill-assessments'], Icon: ClipboardCheck},
        {id: 'test-bookings', label: t.nav['test-bookings'], Icon: CalendarCheck, badge: pendingTestBookingsCount, badgeTone: 'amber'},
        {id: 'qr-checkin', label: t.nav['qr-checkin'], Icon: QrCode},
        {id: 'assessment-results', label: t.nav['assessment-results'], Icon: ClipboardList, badge: pendingResultsCount, badgeTone: 'amber'},
        {id: 'certificates', label: t.nav.certificates, Icon: Award},
      ],
    },
  ];

  const toggleGroup = (key: string) => {
    setClosedGroups((prev) => ({...prev, [key]: !prev[key]}));
  };

  const renderContent = (isMobileDrawer: boolean) => (
    <div className="flex flex-col h-full apmp-teal-gradient text-white select-none">
      {/* Unified APMP Emblem / Wordmark Header */}
      <div className="h-16 px-4 border-b border-white/15 flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            onNavigate('dashboard');
            if (isMobileDrawer) onCloseMobile();
          }}
          className="flex items-center gap-3 min-w-0 text-left cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl border border-[#EAB85E]/80 bg-white/10 backdrop-blur-sm flex items-center justify-center shrink-0">
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5 text-[#EAB85E]"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
            >
              <path d="M12 3L4 7v6c0 5 3.5 7.5 8 8 4.5-.5 8-3 8-8V7l-8-4z" />
              <path d="M8.5 13l2.5 2.5 4.5-5" />
            </svg>
          </div>
          {(!collapsed || isMobileDrawer) && (
            <div className="min-w-0">
              <div className="text-sm font-bold text-white truncate tracking-tight">
                {t.appShort}
              </div>
              <div className="text-[11px] text-[#EAB85E] font-medium truncate">
                {t.header.roleLabel}
              </div>
            </div>
          )}
        </button>

        {isMobileDrawer && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="p-1.5 rounded-lg text-white/75 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Collapsible Navigation Groups (23 Pages total: 9 + 7 + 7) */}
      <nav
        aria-label="Main navigation"
        className="flex-1 overflow-y-auto gov-scroll py-3.5 px-2.5 space-y-3"
      >
        {groups.map((group) => {
          const isGroupClosed = !collapsed && !isMobileDrawer ? Boolean(closedGroups[group.key]) : isMobileDrawer ? Boolean(closedGroups[group.key]) : false;
          const groupActionBadge = group.items.reduce((sum, item) => sum + (item.badge ?? 0), 0);

          return (
            <div key={group.key} className="space-y-1">
              {(!collapsed || isMobileDrawer) && (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.key)}
                  className="w-full px-2.5 py-1.5 flex items-center justify-between gap-2 text-left rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <span className="text-[10.5px] font-semibold text-white/80 uppercase tracking-wider truncate">
                    {group.label}
                  </span>
                  <span className="flex items-center gap-1.5 shrink-0">
                    {isGroupClosed && groupActionBadge > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-[#EAB85E] text-[#134052] text-[10px] font-bold tabular-nums">
                        {groupActionBadge > 99 ? '99+' : groupActionBadge}
                      </span>
                    )}
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-white/60 transition-transform duration-150 ${
                        isGroupClosed ? '-rotate-90' : ''
                      }`}
                    />
                  </span>
                </button>
              )}

              {!isGroupClosed && (
                <ul className="space-y-0.5">
                  {group.items.map(({id, label, Icon, badge, badgeTone}) => {
                    const isActive = activePage === id;
                    return (
                      <li key={id}>
                        <button
                          type="button"
                          onClick={() => {
                            onNavigate(id);
                            if (isMobileDrawer) onCloseMobile();
                          }}
                          title={collapsed && !isMobileDrawer ? label : undefined}
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-[13px] font-medium transition-all cursor-pointer ${
                            isActive
                              ? 'bg-white text-[#0D8A7E] font-semibold shadow-sm'
                              : 'text-white/85 hover:bg-white/10 hover:text-white'
                          } ${collapsed && !isMobileDrawer ? 'justify-center px-0' : ''}`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <Icon
                              className={`w-4 h-4 shrink-0 ${
                                isActive ? 'text-[#0D8A7E]' : 'text-[#EAB85E]/90'
                              }`}
                            />
                            {(!collapsed || isMobileDrawer) && (
                              <span className="truncate">{label}</span>
                            )}
                          </span>
                          {(!collapsed || isMobileDrawer) &&
                            typeof badge === 'number' &&
                            badge > 0 && (
                              <span
                                className={`text-[10.5px] font-bold tabular-nums px-1.5 py-0.5 rounded-full shrink-0 ${
                                  isActive
                                    ? 'bg-[#EAF7F5] text-[#0D8A7E]'
                                    : badgeTone === 'amber'
                                      ? 'bg-[#EAB85E] text-[#134052]'
                                      : 'bg-white/15 text-white'
                                }`}
                              >
                                {badge > 99 ? '99+' : badge.toLocaleString()}
                              </span>
                            )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      {/* Collapse Toggle Footer */}
      <div className="border-t border-white/15 p-3 shrink-0">
        {!isMobileDrawer && (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="w-full h-9 rounded-xl flex items-center justify-center gap-2 text-xs font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <>
                <ChevronLeft className="w-4 h-4" />
                <span className="truncate">Collapse</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 transition-[width] duration-200 ${
          collapsed ? 'w-[72px]' : 'w-[260px]'
        } h-screen sticky top-0 z-30 border-r border-[#0E3240] shadow-sm`}
      >
        {renderContent(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]" onClick={onCloseMobile} />
          <div className="relative w-[272px] max-w-[85vw] h-full shadow-2xl z-10">
            {renderContent(true)}
          </div>
        </div>
      )}
    </>
  );
};
