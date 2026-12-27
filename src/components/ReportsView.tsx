import React, {useMemo, useState} from 'react';
import {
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
import {Download, Printer} from 'lucide-react';
import {
  BUSINESS_CATEGORIES,
  COMMUNE_BY_ID,
  PHNOM_PENH_DISTRICTS,
} from '../data/cambodiaLocations';
import type {Translations} from '../data/i18n';
import type {Language, PartnerMember} from '../types/apmp';

interface ReportsViewProps {
  members: PartnerMember[];
  lang: Language;
  t: Translations;
}

export const ReportsView: React.FC<ReportsViewProps> = ({members, lang, t}) => {
  const [range, setRange] = useState<'3m' | '6m' | '12m' | 'all'>('12m');

  const analytics = useMemo(() => {
    const cutoffDate =
      range === '3m'
        ? '2026-09-18'
        : range === '6m'
          ? '2026-06-18'
          : range === '12m'
            ? '2025-12-18'
            : '2000-01-01';

    const scoped = members.filter((m) => m.registrationDate >= cutoffDate);

    const catCounts: Record<string, number> = {};
    const distCounts: Record<string, number> = {};
    const comCounts: Record<string, number> = {};
    const monthCounts: Record<string, number> = {};
    const distGps: Record<
      string,
      {verified: number; unverified: number; missing: number; invalid: number}
    > = {};
    for (const d of PHNOM_PENH_DISTRICTS) {
      distGps[d.id] = {verified: 0, unverified: 0, missing: 0, invalid: 0};
    }

    let active = 0;
    let pending = 0;
    let inactive = 0;
    let suspended = 0;
    let expired = 0;

    for (const m of members) {
      catCounts[m.category] = (catCounts[m.category] ?? 0) + 1;
      distCounts[m.districtId] = (distCounts[m.districtId] ?? 0) + 1;
      comCounts[m.communeId] = (comCounts[m.communeId] ?? 0) + 1;
      if (distGps[m.districtId]) {
        distGps[m.districtId][m.gpsStatus]++;
      }
      if (m.status === 'active') active++;
      else if (m.status === 'pending') pending++;
      else if (m.status === 'suspended') suspended++;
      else if (m.status === 'expired') expired++;
      else inactive++;
    }

    for (const m of scoped) {
      const ym = m.registrationDate.slice(0, 7);
      monthCounts[ym] = (monthCounts[ym] ?? 0) + 1;
    }

    const monthlySeries = Object.entries(monthCounts)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12)
      .map(([month, count]) => ({month, count}));

    let cumulative = Math.max(
      0,
      members.length - monthlySeries.reduce((s, r) => s + r.count, 0),
    );
    const growthSeries = monthlySeries.map((r) => {
      cumulative += r.count;
      return {month: r.month, total: cumulative, added: r.count};
    });

    const categoryData = BUSINESS_CATEGORIES.map((c) => ({
      name: lang === 'km' ? c.nameKm : c.nameEn,
      value: catCounts[c.id] ?? 0,
      color: c.color,
    }));

    const districtData = PHNOM_PENH_DISTRICTS.map((d) => ({
      name: lang === 'km' ? d.nameKm : d.nameEn,
      count: distCounts[d.id] ?? 0,
      ...distGps[d.id],
    })).sort((a, b) => b.count - a.count);

    const communeData = Object.entries(comCounts)
      .map(([comId, count]) => ({
        name:
          lang === 'km'
            ? COMMUNE_BY_ID[comId]?.nameKm ?? comId
            : COMMUNE_BY_ID[comId]?.nameEn ?? comId,
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const statusData = [
      {name: t.common.active, value: active, color: '#279B68'},
      {name: t.common.pending, value: pending, color: '#E68B2E'},
      {name: t.common.inactive, value: inactive, color: '#64748B'},
      {name: t.common.suspended, value: suspended, color: '#DC4444'},
      {name: t.common.expired, value: expired, color: '#C6A15B'},
    ];

    return {
      growthSeries,
      monthlySeries,
      categoryData,
      districtData,
      communeData,
      statusData,
    };
  }, [members, range, lang, t]);

  const handleExportSummary = () => {
    const lines = [
      'Section,Label,Count',
      ...analytics.categoryData.map((r) => `Category,"${r.name}",${r.value}`),
      ...analytics.districtData.map((r) => `District,"${r.name}",${r.count}`),
      ...analytics.communeData.map((r) => `Commune,"${r.name}",${r.count}`),
      ...analytics.statusData.map((r) => `Status,"${r.name}",${r.value}`),
    ];
    const blob = new Blob([lines.join('\n')], {type: 'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'phnom_penh_apmp_analytics_summary.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-[1600px] mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-[#17365D] tracking-tight">
            {t.reports.title}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            {t.reports.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center p-0.5 bg-white border border-[#E2E8F0] rounded-md text-xs">
            {(
              [
                ['3m', t.reports.last3m],
                ['6m', t.reports.last6m],
                ['12m', t.reports.last12m],
                ['all', t.reports.allTime],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setRange(id)}
                className={`h-8 px-2.5 rounded font-medium cursor-pointer whitespace-nowrap ${
                  range === id
                    ? 'bg-[#17365D] text-white'
                    : 'text-[#64748B] hover:text-[#1F2937]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="h-9 px-3 rounded-md border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-xs font-medium text-[#1F2937] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            {t.reports.printReport}
          </button>
          <button
            type="button"
            onClick={handleExportSummary}
            className="h-9 px-3 rounded-md bg-[#17365D] hover:bg-[#244B75] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {t.common.exportCsv}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <section className="bg-white border border-[#E2E8F0] rounded-lg p-5">
          <h2 className="text-sm font-semibold text-[#17365D] mb-4">
            {t.reports.membershipGrowth}
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics.growthSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{fontSize: 11, fill: '#64748B'}} />
                <YAxis tick={{fontSize: 11, fill: '#64748B'}} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="total"
                  stroke="#17365D"
                  strokeWidth={2.5}
                  dot={{r: 3}}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white border border-[#E2E8F0] rounded-lg p-5">
          <h2 className="text-sm font-semibold text-[#17365D] mb-4">
            {t.reports.monthlyRegistrations}
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.monthlySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{fontSize: 11, fill: '#64748B'}} />
                <YAxis tick={{fontSize: 11, fill: '#64748B'}} />
                <Tooltip />
                <Bar dataKey="count" fill="#C6A15B" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white border border-[#E2E8F0] rounded-lg p-5">
          <h2 className="text-sm font-semibold text-[#17365D] mb-4">
            {t.reports.districtDist}
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.districtData} layout="vertical" margin={{left: 16}}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" tick={{fontSize: 11, fill: '#64748B'}} />
                <YAxis type="category" dataKey="name" width={124} tick={{fontSize: 11, fill: '#1F2937'}} />
                <Tooltip />
                <Bar dataKey="count" fill="#244B75" radius={[0, 3, 3, 0]} barSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white border border-[#E2E8F0] rounded-lg p-5">
          <h2 className="text-sm font-semibold text-[#17365D] mb-4">
            {t.reports.communeDist}
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.communeData} layout="vertical" margin={{left: 16}}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" tick={{fontSize: 11, fill: '#64748B'}} />
                <YAxis type="category" dataKey="name" width={132} tick={{fontSize: 11, fill: '#1F2937'}} />
                <Tooltip />
                <Bar dataKey="count" fill="#C6A15B" radius={[0, 3, 3, 0]} barSize={15} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white border border-[#E2E8F0] rounded-lg p-5">
          <h2 className="text-sm font-semibold text-[#17365D] mb-4">
            {t.reports.categoryDist}
          </h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.categoryData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={84}
                  innerRadius={44}
                >
                  {analytics.categoryData.map((c) => (
                    <Cell key={c.name} fill={c.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{fontSize: 11}} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white border border-[#E2E8F0] rounded-lg p-5">
          <h2 className="text-sm font-semibold text-[#17365D] mb-4">
            {t.reports.activeVsInactive}
          </h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.statusData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{fontSize: 11, fill: '#1F2937'}} />
                <YAxis tick={{fontSize: 11, fill: '#64748B'}} />
                <Tooltip />
                <Bar dataKey="value" radius={[3, 3, 0, 0]}>
                  {analytics.statusData.map((s) => (
                    <Cell key={s.name} fill={s.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="xl:col-span-2 bg-white border border-[#E2E8F0] rounded-lg p-5">
          <h2 className="text-sm font-semibold text-[#17365D] mb-4">
            {t.reports.gpsByDistrict}
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.districtData} margin={{bottom: 34}}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="name"
                  angle={-28}
                  textAnchor="end"
                  interval={0}
                  height={52}
                  tick={{fontSize: 10, fill: '#1F2937'}}
                />
                <YAxis tick={{fontSize: 11, fill: '#64748B'}} />
                <Tooltip />
                <Legend wrapperStyle={{fontSize: 11}} />
                <Bar dataKey="verified" stackId="g" name={t.common.verified} fill="#279B68" />
                <Bar dataKey="unverified" stackId="g" name={t.common.unverified} fill="#E68B2E" />
                <Bar dataKey="missing" stackId="g" name={t.common.missing} fill="#94A3B8" />
                <Bar dataKey="invalid" stackId="g" name={t.common.invalid} fill="#DC4444" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
};
