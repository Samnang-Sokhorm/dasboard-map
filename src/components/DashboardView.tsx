import React, {useMemo} from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  MapPin,
  Users,
  XCircle,
} from 'lucide-react';
import {
  BUSINESS_CATEGORIES,
  COMMUNE_BY_ID,
  DISTRICT_BY_ID,
  PHNOM_PENH_DISTRICTS,
} from '../data/cambodiaLocations';
import type {Translations} from '../data/i18n';
import type {
  ActivityEntry,
  Language,
  NavPageId,
  PartnerMember,
} from '../types/apmp';
import {CategoryTag, GpsTag, StatusTag} from './CategoryBadge';
import {DashboardOverviewMap} from './DashboardOverviewMap';

interface DashboardViewProps {
  members: PartnerMember[];
  activities: ActivityEntry[];
  lang: Language;
  t: Translations;
  selectedDistrictId?: string | null;
  onSelectDistrictId?: (id: string | null) => void;
  onNavigate: (page: NavPageId) => void;
  onSelectMemberProfile: (member: PartnerMember) => void;
  pendingJobsCount?: number;
  pendingResultsCount?: number;
  pendingTestBookingsCount?: number;
}

const DISTRICT_TREND_COLORS = ['#0D8A7E', '#134052', '#EAB85E', '#DC2626', '#2563EB'];

export const DashboardView: React.FC<DashboardViewProps> = ({
  members,
  activities,
  lang,
  t,
  selectedDistrictId,
  onSelectDistrictId,
  onNavigate,
  onSelectMemberProfile,
  pendingJobsCount = 0,
  pendingResultsCount = 0,
  pendingTestBookingsCount = 0,
}) => {
  const stats = useMemo(() => {
    let active = 0;
    let pending = 0;
    let inactive = 0;
    let withGps = 0;
    let missingGps = 0;

    const catMap: Record<string, number> = {};
    const distMap: Record<string, number> = {};
    const comMap: Record<string, number> = {};
    const distCatMap: Record<string, Record<string, number>> = {};
    const distGpsMap: Record<
      string,
      {verified: number; unverified: number; missing: number; invalid: number}
    > = {};

    for (const d of PHNOM_PENH_DISTRICTS) {
      distCatMap[d.id] = {
        restaurant: 0,
        cafe: 0,
        ktv: 0,
        pub: 0,
        club: 0,
        shop: 0,
      };
      distGpsMap[d.id] = {verified: 0, unverified: 0, missing: 0, invalid: 0};
    }

    for (const m of members) {
      if (m.status === 'active') active++;
      else if (m.status === 'pending') pending++;
      else inactive++;

      if (m.gpsStatus === 'missing') missingGps++;
      else withGps++;

      catMap[m.category] = (catMap[m.category] ?? 0) + 1;
      distMap[m.districtId] = (distMap[m.districtId] ?? 0) + 1;
      comMap[m.communeId] = (comMap[m.communeId] ?? 0) + 1;

      if (distCatMap[m.districtId]) {
        distCatMap[m.districtId][m.category] =
          (distCatMap[m.districtId][m.category] ?? 0) + 1;
      }
      if (distGpsMap[m.districtId]) {
        distGpsMap[m.districtId][m.gpsStatus]++;
      }
    }

    const total = members.length;
    const gpsPct = total > 0 ? ((withGps / total) * 100).toFixed(1) : '0.0';

    const categoryData = BUSINESS_CATEGORIES.map((c) => ({
      id: c.id,
      name: lang === 'km' ? c.nameKm : c.nameEn,
      value: catMap[c.id] ?? 0,
      color: c.color,
    }));

    const districtData = PHNOM_PENH_DISTRICTS.map((d) => {
      const count = distMap[d.id] ?? 0;
      const density = count / Math.max(0.1, d.areaKm2);
      const gps = distGpsMap[d.id];
      const verifiedPct = count > 0 ? Math.round((gps.verified / count) * 100) : 0;
      return {
        id: d.id,
        name: lang === 'km' ? d.nameKm : d.nameEn,
        count,
        areaKm2: d.areaKm2,
        density: Number(density.toFixed(1)),
        lat: d.lat,
        lng: d.lng,
        ...distCatMap[d.id],
        gpsVerified: gps.verified,
        gpsUnverified: gps.unverified,
        gpsMissing: gps.missing,
        gpsInvalid: gps.invalid,
        verifiedPct,
      };
    }).sort((a, b) => b.count - a.count);

    const densityRanked = [...districtData].sort((a, b) => b.density - a.density);

    const communeData = Object.entries(comMap)
      .map(([comId, count]) => {
        const com = COMMUNE_BY_ID[comId];
        const dist = com ? DISTRICT_BY_ID[com.districtId] : undefined;
        return {
          id: comId,
          name: lang === 'km' ? com?.nameKm ?? comId : com?.nameEn ?? comId,
          districtName:
            lang === 'km' ? dist?.nameKm ?? '' : dist?.nameEn ?? '',
          count,
        };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const quarters = [
      '2025 Q1',
      '2025 Q2',
      '2025 Q3',
      '2025 Q4',
      '2026 Q1',
      '2026 Q2',
      '2026 Q3',
      '2026 Q4',
    ];
    const cutoffs = [
      '2025-03-31',
      '2025-06-30',
      '2025-09-30',
      '2025-12-31',
      '2026-03-31',
      '2026-06-30',
      '2026-09-30',
      '2026-12-31',
    ];

    const top5Districts = districtData.slice(0, 5);
    const growthData = quarters.map((q, idx) => {
      const cutoff = cutoffs[idx];
      let reg = 0;
      let act = 0;
      const byDist: Record<string, number> = {};
      for (const td of top5Districts) byDist[td.id] = 0;

      for (const m of members) {
        if (m.registrationDate <= cutoff) {
          reg++;
          if (m.status === 'active') act++;
          if (m.districtId in byDist) byDist[m.districtId]++;
        }
      }
      return {label: q, registered: reg, active: act, ...byDist};
    });

    const recentRegistrations = [...members]
      .sort((a, b) => b.registrationDate.localeCompare(a.registrationDate))
      .slice(0, 7);

    return {
      total,
      active,
      pending,
      inactive,
      withGps,
      missingGps,
      gpsPct,
      categoryData,
      districtData,
      densityRanked,
      communeData,
      top5Districts,
      growthData,
      recentRegistrations,
    };
  }, [members, lang]);

  const primaryKpis = [
    {
      label: t.dashboard.totalMembers,
      value: stats.total.toLocaleString(),
      trend: `+6.4%`,
      sub: t.dashboard.vsLastQuarter,
      icon: Users,
      tone: 'bg-[#EAF7F5] text-[#0D8A7E]',
    },
    {
      label: t.dashboard.activeMembers,
      value: stats.active.toLocaleString(),
      trend: `${((stats.active / Math.max(1, stats.total)) * 100).toFixed(1)}%`,
      sub: t.categories.shareOfTotal,
      icon: CheckCircle2,
      tone: 'bg-[#EAF7F5] text-[#0D8A7E]',
    },
    {
      label: t.dashboard.withGps,
      value: `${stats.gpsPct}%`,
      trend: `${stats.withGps.toLocaleString()}`,
      sub: t.dashboard.gpsCoverage,
      icon: MapPin,
      tone: 'bg-[#F1F5F9] text-[#134052]',
    },
    {
      label: t.dashboard.pendingMembers,
      value: stats.pending.toLocaleString(),
      trend: t.dashboard.requiresReview,
      sub: lang === 'km' ? 'សមាជិករង់ចាំ' : lang === 'zh' ? '待审核商户' : 'Awaiting approval',
      icon: Clock,
      tone: 'bg-[#FEF6E6] text-[#B45309]',
    },
  ];

  const attentionItems: Array<{
    label: string;
    count: number;
    page: NavPageId;
    cta: string;
    tone: string;
  }> = [
    {
      label: lang === 'km' ? 'ដំណឹងការងាររង់ចាំអនុម័ត' : lang === 'zh' ? '待审批职位发布' : 'Pending Job Approvals',
      count: pendingJobsCount,
      page: 'job-posts',
      cta: lang === 'km' ? 'ពិនិត្យ' : lang === 'zh' ? '去审批' : 'Review',
      tone: 'bg-[#FEF6E6] text-[#B45309] border-[#EAB85E]/50',
    },
    {
      label: lang === 'km' ? 'លទ្ធផលប្រឡងរង់ចាំចេញវិញ្ញាបនបត្រ' : lang === 'zh' ? '待审批发证成绩' : 'Pending Result Approvals',
      count: pendingResultsCount,
      page: 'assessment-results',
      cta: lang === 'km' ? 'អនុម័ត' : lang === 'zh' ? '去处理' : 'Approve',
      tone: 'bg-[#FEF6E6] text-[#B45309] border-[#EAB85E]/50',
    },
    {
      label: lang === 'km' ? 'ការកក់ប្រឡងរង់ចាំបញ្ជាក់' : lang === 'zh' ? '待确认考评预约' : 'Pending Test Bookings',
      count: pendingTestBookingsCount,
      page: 'test-bookings',
      cta: lang === 'km' ? 'មើល' : lang === 'zh' ? '去确认' : 'Confirm',
      tone: 'bg-[#EAF7F5] text-[#0D8A7E] border-[#0D8A7E]/25',
    },
    {
      label: t.dashboard.missingGps,
      count: stats.missingGps,
      page: 'locations',
      cta: lang === 'km' ? 'កែប្រែ GPS' : lang === 'zh' ? '补全定位' : 'Fix GPS',
      tone: 'bg-[#FEF2F2] text-[#DC2626] border-[#DC2626]/25',
    },
  ];

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-[1600px] mx-auto">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#134052] tracking-tight">
            {t.dashboard.title}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            {t.dashboard.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('map')}
          className="h-9 px-4 rounded-xl bg-[#0D8A7E] hover:bg-[#0B6E65] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shadow-sm"
        >
          {t.dashboard.openFullMap}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 4 Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {primaryKpis.map(({label, value, trend, sub, icon: Icon, tone}) => (
          <div key={label} className="mp-card p-5 flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-3">
              <span className="text-xs font-semibold text-[#64748B]">{label}</span>
              <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${tone}`}>
                <Icon className="w-4 h-4" />
              </span>
            </div>
            <div>
              <div className="text-3xl font-bold text-[#0F172A] tabular-nums tracking-tight">
                {value}
              </div>
              <div className="mt-1.5 flex items-center gap-1.5 text-[11px] tabular-nums">
                <span className="font-semibold text-[#0D8A7E]">{trend}</span>
                <span className="text-[#64748B] truncate">· {sub}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Secondary Compact Stat Strip */}
      <div className="mp-card px-5 py-3 flex flex-wrap items-center justify-between gap-4 text-xs tabular-nums">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <span className="inline-flex items-center gap-1.5 text-[#475569]">
            <XCircle className="w-3.5 h-3.5 text-[#64748B]" />
            {t.dashboard.inactiveMembers}: <strong className="text-[#0F172A]">{stats.inactive.toLocaleString()}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#475569]">
            <MapPin className="w-3.5 h-3.5 text-[#0D8A7E]" />
            {t.dashboard.withGps}: <strong className="text-[#0F172A]">{stats.withGps.toLocaleString()}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#475569]">
            <AlertTriangle className="w-3.5 h-3.5 text-[#DC2626]" />
            {t.dashboard.missingGps}: <strong className="text-[#DC2626]">{stats.missingGps.toLocaleString()}</strong>
          </span>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('reports')}
          className="text-xs font-semibold text-[#0D8A7E] hover:text-[#0B6E65] hover:underline cursor-pointer whitespace-nowrap"
        >
          {t.nav.reports} →
        </button>
      </div>

      {/* Actionable Needs Your Attention Queue */}
      <section className="mp-card p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[#134052]">
            {lang === 'km' ? 'កិច្ចការត្រូវការពិនិត្យបន្ទាន់' : lang === 'zh' ? '待处理事项清单' : 'Needs Your Attention'}
          </h2>
          <span className="text-[11px] font-medium text-[#64748B]">
            {lang === 'km' ? 'ចុចដើម្បីបើកដំណើរការ' : lang === 'zh' ? '点击直达对应工作流' : 'Direct links to pending workflows'}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {attentionItems.map((item) => (
            <button
              key={item.page}
              type="button"
              onClick={() => onNavigate(item.page)}
              className="text-left p-3.5 rounded-xl border border-[#E6EBF0] bg-[#F8FAFB] hover:bg-white hover:border-[#0D8A7E]/50 transition-all flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-[#64748B] truncate">{item.label}</div>
                <div className="text-xl font-bold text-[#0F172A] tabular-nums mt-0.5">
                  {item.count.toLocaleString()}
                </div>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-[10.5px] font-semibold border whitespace-nowrap shrink-0 ${item.tone}`}>
                {item.cta} →
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Hierarchical Google Maps Business Distribution Overview */}
      <DashboardOverviewMap
        members={members}
        lang={lang}
        t={t}
        selectedDistrictId={selectedDistrictId}
        onSelectDistrictId={onSelectDistrictId}
        onOpenFullMap={() => onNavigate('map')}
        onSelectMemberProfile={onSelectMemberProfile}
      />

      {/* Row 1: Overall Growth + Category Donut */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <section className="xl:col-span-2 bg-white border border-[#E2E8F0] rounded-lg p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-sm font-semibold text-[#17365D]">
              {t.dashboard.growthTitle}
            </h2>
            <div className="flex items-center gap-4 text-[11px] text-[#64748B]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#17365D]" />
                {t.dashboard.registered}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#C6A15B]" />
                {t.dashboard.activeSeries}
              </span>
            </div>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={stats.growthData}
                margin={{top: 8, right: 12, left: -12, bottom: 0}}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{fill: '#64748B', fontSize: 11}}
                  axisLine={{stroke: '#E2E8F0'}}
                  tickLine={false}
                />
                <YAxis
                  tick={{fill: '#64748B', fontSize: 11}}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 6,
                    border: '1px solid #E2E8F0',
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="registered"
                  name={t.dashboard.registered}
                  stroke="#17365D"
                  strokeWidth={2}
                  fill="#17365D"
                  fillOpacity={0.12}
                />
                <Area
                  type="monotone"
                  dataKey="active"
                  name={t.dashboard.activeSeries}
                  stroke="#C6A15B"
                  strokeWidth={2}
                  fill="#C6A15B"
                  fillOpacity={0.14}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white border border-[#E2E8F0] rounded-lg p-5">
          <h2 className="text-sm font-semibold text-[#17365D] mb-4">
            {t.dashboard.categoryTitle}
          </h2>
          <div className="h-[175px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={46}
                  outerRadius={74}
                  paddingAngle={2}
                >
                  {stats.categoryData.map((entry) => (
                    <Cell key={entry.id} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: 6,
                    border: '1px solid #E2E8F0',
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
            {stats.categoryData.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-2 tabular-nums"
              >
                <span className="inline-flex items-center gap-1.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{backgroundColor: entry.color}}
                  />
                  <span className="truncate text-[#1F2937]">{entry.name}</span>
                </span>
                <span className="font-semibold text-[#17365D]">
                  {entry.value.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Row 2: Partners by District (14 Khans) + Phnom Penh District Overview Map */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <section className="xl:col-span-2 bg-white border border-[#E2E8F0] rounded-lg p-5">
          <h2 className="text-sm font-semibold text-[#17365D] mb-4">
            {t.dashboard.districtTitle}
          </h2>
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats.districtData}
                layout="vertical"
                margin={{top: 0, right: 20, left: 12, bottom: 0}}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{fill: '#64748B', fontSize: 11}}
                  axisLine={{stroke: '#E2E8F0'}}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={132}
                  tick={{fill: '#1F2937', fontSize: 11}}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 6,
                    border: '1px solid #E2E8F0',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" fill="#244B75" radius={[0, 3, 3, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white border border-[#E2E8F0] rounded-lg p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#17365D] mb-4">
              {t.dashboard.statusTitle}
            </h2>
            <div className="h-3 w-full rounded-full overflow-hidden flex bg-[#E2E8F0]">
              <div
                style={{width: `${(stats.active / Math.max(1, stats.total)) * 100}%`}}
                className="bg-[#279B68]"
              />
              <div
                style={{width: `${(stats.pending / Math.max(1, stats.total)) * 100}%`}}
                className="bg-[#E68B2E]"
              />
              <div
                style={{width: `${(stats.inactive / Math.max(1, stats.total)) * 100}%`}}
                className="bg-[#64748B]"
              />
            </div>
            <div className="mt-5 space-y-3 text-xs tabular-nums">
              <div className="flex items-center justify-between py-2 border-b border-[#E2E8F0]">
                <span className="inline-flex items-center gap-2 text-[#1F2937]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#279B68]" />
                  {t.common.active}
                </span>
                <span className="font-bold text-[#17365D]">
                  {stats.active.toLocaleString()} ({((stats.active / Math.max(1, stats.total)) * 100).toFixed(1)}%)
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-[#E2E8F0]">
                <span className="inline-flex items-center gap-2 text-[#1F2937]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E68B2E]" />
                  {t.common.pending}
                </span>
                <span className="font-bold text-[#17365D]">
                  {stats.pending.toLocaleString()} ({((stats.pending / Math.max(1, stats.total)) * 100).toFixed(1)}%)
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-[#E2E8F0]">
                <span className="inline-flex items-center gap-2 text-[#1F2937]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#64748B]" />
                  {t.common.inactive}
                </span>
                <span className="font-bold text-[#17365D]">
                  {stats.inactive.toLocaleString()} ({((stats.inactive / Math.max(1, stats.total)) * 100).toFixed(1)}%)
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="mt-5 w-full h-9 rounded-md border border-[#17365D] text-[#17365D] hover:bg-[#17365D] hover:text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            {t.dashboard.openFullMap}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </section>
      </div>

      {/* Row 3: Partners by Commune + Business Density by District */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <section className="bg-white border border-[#E2E8F0] rounded-lg p-5">
          <h2 className="text-sm font-semibold text-[#17365D] mb-4">
            {t.dashboard.communeTitle}
          </h2>
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats.communeData}
                layout="vertical"
                margin={{top: 0, right: 20, left: 10, bottom: 0}}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" tick={{fill: '#64748B', fontSize: 11}} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={136}
                  tick={{fill: '#1F2937', fontSize: 11}}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => [value, t.categories.partners]}
                  contentStyle={{borderRadius: 6, border: '1px solid #E2E8F0', fontSize: 12}}
                />
                <Bar dataKey="count" fill="#C6A15B" radius={[0, 3, 3, 0]} barSize={15} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-[#E2E8F0]">
            <h2 className="text-sm font-semibold text-[#17365D]">
              {t.dashboard.densityTitle}
            </h2>
          </div>
          <div className="overflow-auto gov-scroll max-h-[310px]">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#64748B] uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 px-4">{t.common.district}</th>
                  <th className="py-2.5 px-3 text-right">{t.dashboard.areaKm2}</th>
                  <th className="py-2.5 px-3 text-right">{t.categories.partners}</th>
                  <th className="py-2.5 px-4 text-right">{t.dashboard.partnersPerKm2}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] tabular-nums">
                {stats.densityRanked.map((d) => (
                  <tr key={d.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-2 px-4 font-medium text-[#1F2937]">{d.name}</td>
                    <td className="py-2 px-3 text-right text-[#64748B] font-mono">
                      {d.areaKm2.toFixed(1)}
                    </td>
                    <td className="py-2 px-3 text-right text-[#17365D] font-semibold">
                      {d.count.toLocaleString()}
                    </td>
                    <td className="py-2 px-4 text-right font-mono font-semibold text-[#244B75]">
                      {d.density.toFixed(1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Row 4: Category Distribution by District + Membership Growth by Top Districts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <section className="bg-white border border-[#E2E8F0] rounded-lg p-5">
          <h2 className="text-sm font-semibold text-[#17365D] mb-4">
            {t.dashboard.categoryByDistrictTitle}
          </h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stats.districtData}
                margin={{top: 4, right: 8, left: -16, bottom: 38}}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="name"
                  angle={-32}
                  textAnchor="end"
                  interval={0}
                  height={56}
                  tick={{fill: '#1F2937', fontSize: 10}}
                />
                <YAxis tick={{fill: '#64748B', fontSize: 11}} />
                <Tooltip contentStyle={{borderRadius: 6, border: '1px solid #E2E8F0', fontSize: 12}} />
                <Legend wrapperStyle={{fontSize: 11, paddingTop: 6}} />
                {BUSINESS_CATEGORIES.map((cat) => (
                  <Bar
                    key={cat.id}
                    dataKey={cat.id}
                    stackId="a"
                    name={lang === 'km' ? cat.nameKm : cat.nameEn}
                    fill={cat.color}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white border border-[#E2E8F0] rounded-lg p-5">
          <h2 className="text-sm font-semibold text-[#17365D] mb-4">
            {t.dashboard.growthByDistrictTitle}
          </h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={stats.growthData}
                margin={{top: 4, right: 12, left: -14, bottom: 0}}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" tick={{fill: '#64748B', fontSize: 11}} />
                <YAxis tick={{fill: '#64748B', fontSize: 11}} />
                <Tooltip contentStyle={{borderRadius: 6, border: '1px solid #E2E8F0', fontSize: 12}} />
                <Legend wrapperStyle={{fontSize: 11}} />
                {stats.top5Districts.map((dist, idx) => (
                  <Line
                    key={dist.id}
                    type="monotone"
                    dataKey={dist.id}
                    name={dist.name}
                    stroke={DISTRICT_TREND_COLORS[idx % DISTRICT_TREND_COLORS.length]}
                    strokeWidth={2}
                    dot={{r: 2.5}}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Row 5: GPS Verification Status by District (Full Width) */}
      <section className="bg-white border border-[#E2E8F0] rounded-lg p-5">
        <h2 className="text-sm font-semibold text-[#17365D] mb-4">
          {t.dashboard.gpsByDistrictTitle}
        </h2>
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={stats.districtData}
              margin={{top: 4, right: 12, left: -12, bottom: 34}}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="name"
                angle={-28}
                textAnchor="end"
                interval={0}
                height={52}
                tick={{fill: '#1F2937', fontSize: 10}}
              />
              <YAxis tick={{fill: '#64748B', fontSize: 11}} />
              <Tooltip contentStyle={{borderRadius: 6, border: '1px solid #E2E8F0', fontSize: 12}} />
              <Legend wrapperStyle={{fontSize: 11}} />
              <Bar dataKey="gpsVerified" stackId="gps" name={t.common.verified} fill="#279B68" />
              <Bar dataKey="gpsUnverified" stackId="gps" name={t.common.unverified} fill="#E68B2E" />
              <Bar dataKey="gpsMissing" stackId="gps" name={t.common.missing} fill="#94A3B8" />
              <Bar dataKey="gpsInvalid" stackId="gps" name={t.common.invalid} fill="#DC4444" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Bottom Row: Recent Registrations Table + Recent Activities */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <section className="xl:col-span-2 bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#17365D]">
              {t.dashboard.recentRegistrations}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('members')}
              className="text-xs font-medium text-[#244B75] hover:underline cursor-pointer"
            >
              {t.common.all} →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#64748B] uppercase tracking-wider">
                  <th className="py-2.5 px-4">{t.common.memberId}</th>
                  <th className="py-2.5 px-4">{t.common.businessName}</th>
                  <th className="py-2.5 px-4">{t.common.category}</th>
                  <th className="py-2.5 px-4">{t.common.district}</th>
                  <th className="py-2.5 px-4">{t.common.status}</th>
                  <th className="py-2.5 px-4">{t.common.gpsStatus}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-xs">
                {stats.recentRegistrations.map((m) => (
                  <tr
                    key={m.id}
                    onClick={() => onSelectMemberProfile(m)}
                    className="hover:bg-[#F8FAFC] cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 px-4 font-mono text-[#17365D] font-medium tabular-nums whitespace-nowrap">
                      {m.id}
                    </td>
                    <td className="py-2.5 px-4 font-medium text-[#1F2937] whitespace-nowrap">
                      {lang === 'km' ? m.businessNameKm : m.businessNameEn}
                    </td>
                    <td className="py-2.5 px-4">
                      <CategoryTag category={m.category} lang={lang} />
                    </td>
                    <td className="py-2.5 px-4 text-[#475569] whitespace-nowrap">
                      {lang === 'km'
                        ? DISTRICT_BY_ID[m.districtId]?.nameKm
                        : DISTRICT_BY_ID[m.districtId]?.nameEn}
                    </td>
                    <td className="py-2.5 px-4">
                      <StatusTag status={m.status} t={t} />
                    </td>
                    <td className="py-2.5 px-4">
                      <GpsTag status={m.gpsStatus} t={t} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#17365D]">
              {t.dashboard.recentActivities}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="text-xs font-medium text-[#244B75] hover:underline cursor-pointer"
            >
              {t.admin.logsTab}
            </button>
          </div>
          <ul className="divide-y divide-[#E2E8F0]">
            {activities.slice(0, 6).map((act) => (
              <li key={act.id} className="px-5 py-3 text-xs">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-semibold text-[#1F2937]">
                    {lang === 'km' ? act.actionKm : act.actionEn}
                  </span>
                  <span className="text-[11px] font-mono text-[#64748B] tabular-nums shrink-0">
                    {act.timestamp.slice(5)}
                  </span>
                </div>
                <p className="text-[#475569] mt-0.5 truncate">{act.targetName}</p>
                <p className="text-[11px] text-[#64748B] mt-0.5">{act.actor}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};
