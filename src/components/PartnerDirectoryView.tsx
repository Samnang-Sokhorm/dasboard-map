import React, {useMemo, useState} from 'react';
import {LayoutGrid, List, MapPin, Phone, Search} from 'lucide-react';
import {
  BUSINESS_CATEGORIES,
  CATEGORY_BY_ID,
  COMMUNE_BY_ID,
  DISTRICT_BY_ID,
  PHNOM_PENH_DISTRICTS,
} from '../data/cambodiaLocations';
import type {Translations} from '../data/i18n';
import type {
  BusinessCategoryId,
  Language,
  MembershipStatus,
  PartnerMember,
} from '../types/apmp';
import {CategoryIcon, CategoryTag, GpsTag, StatusTag} from './CategoryBadge';

interface PartnerDirectoryViewProps {
  members: PartnerMember[];
  lang: Language;
  t: Translations;
  onSelectMemberProfile: (member: PartnerMember) => void;
}

export const PartnerDirectoryView: React.FC<PartnerDirectoryViewProps> = ({
  members,
  lang,
  t,
  onSelectMemberProfile,
}) => {
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<BusinessCategoryId | 'all'>('all');
  const [district, setDistrict] = useState<string>('all');
  const [commune, setCommune] = useState<string>('all');
  const [status, setStatus] = useState<MembershipStatus | 'all'>('all');
  const [page, setPage] = useState(1);

  const availableCommunes = useMemo(
    () => (district === 'all' ? [] : DISTRICT_BY_ID[district]?.communes ?? []),
    [district],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      if (category !== 'all' && m.category !== category) return false;
      if (district !== 'all' && m.districtId !== district) return false;
      if (commune !== 'all' && m.communeId !== commune) return false;
      if (status !== 'all' && m.status !== status) return false;
      if (q) {
        const hit =
          m.id.toLowerCase().includes(q) ||
          m.businessNameEn.toLowerCase().includes(q) ||
          m.businessNameKm.toLowerCase().includes(q) ||
          m.street.toLowerCase().includes(q) ||
          m.phone.includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [members, search, category, district, commune, status]);

  const pageSize = view === 'grid' ? 12 : 18;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const items = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-[1600px] mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-[#17365D] tracking-tight">
            {t.directory.title}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            {t.directory.subtitle}
          </p>
        </div>

        <div className="inline-flex items-center p-0.5 bg-white border border-[#E2E8F0] rounded-md">
          <button
            type="button"
            onClick={() => {
              setView('grid');
              setPage(1);
            }}
            className={`h-8 px-3 rounded text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
              view === 'grid'
                ? 'bg-[#17365D] text-white'
                : 'text-[#64748B] hover:text-[#1F2937]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            {t.directory.gridView}
          </button>
          <button
            type="button"
            onClick={() => {
              setView('list');
              setPage(1);
            }}
            className={`h-8 px-3 rounded text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
              view === 'list'
                ? 'bg-[#17365D] text-white'
                : 'text-[#64748B] hover:text-[#1F2937]'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            {t.directory.listView}
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={t.header.searchPlaceholder}
            className="w-full h-9 pl-9 pr-3 text-xs bg-[#F3F5F8] border border-[#E2E8F0] rounded-md focus:outline-none focus:bg-white focus:border-[#17365D]"
          />
        </div>
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value as BusinessCategoryId | 'all');
            setPage(1);
          }}
          className="h-9 px-2.5 text-xs bg-white border border-[#E2E8F0] rounded-md text-[#1F2937]"
        >
          <option value="all">{t.map.allCategories}</option>
          {BUSINESS_CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {lang === 'km' ? c.nameKm : c.nameEn}
            </option>
          ))}
        </select>
        <select
          value={district}
          onChange={(e) => {
            setDistrict(e.target.value);
            setCommune('all');
            setPage(1);
          }}
          className="h-9 px-2.5 text-xs bg-white border border-[#E2E8F0] rounded-md text-[#1F2937]"
        >
          <option value="all">{t.map.allDistricts}</option>
          {PHNOM_PENH_DISTRICTS.map((d) => (
            <option key={d.id} value={d.id}>
              {lang === 'km' ? d.nameKm : d.nameEn}
            </option>
          ))}
        </select>
        <select
          value={commune}
          disabled={district === 'all'}
          onChange={(e) => {
            setCommune(e.target.value);
            setPage(1);
          }}
          className="h-9 px-2.5 text-xs bg-white border border-[#E2E8F0] rounded-md text-[#1F2937] disabled:bg-[#F3F5F8] disabled:text-[#94A3B8]"
        >
          <option value="all">{t.map.allCommunes}</option>
          {availableCommunes.map((c) => (
            <option key={c.id} value={c.id}>
              {lang === 'km' ? c.nameKm : c.nameEn}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as MembershipStatus | 'all');
            setPage(1);
          }}
          className="h-9 px-2.5 text-xs bg-white border border-[#E2E8F0] rounded-md text-[#1F2937]"
        >
          <option value="all">{t.map.allStatuses}</option>
          <option value="active">{t.common.active}</option>
          <option value="pending">{t.common.pending}</option>
          <option value="inactive">{t.common.inactive}</option>
          <option value="suspended">{t.common.suspended}</option>
          <option value="expired">{t.common.expired}</option>
        </select>
        <span className="ml-auto text-xs text-[#64748B] tabular-nums">
          {filtered.length.toLocaleString()} {t.categories.partners}
        </span>
      </div>

      {view === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {items.map((m) => {
            const cat = CATEGORY_BY_ID[m.category];
            const dist = DISTRICT_BY_ID[m.districtId];
            const com = COMMUNE_BY_ID[m.communeId];
            return (
              <div
                key={m.id}
                className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden flex flex-col hover:border-[#244B75]/50 transition-colors"
              >
                <div className="p-4 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className="w-10 h-10 rounded-md flex items-center justify-center shrink-0"
                      style={{backgroundColor: cat?.bgSoft, color: cat?.color}}
                    >
                      <CategoryIcon category={m.category} className="w-5 h-5" />
                    </div>
                    <StatusTag status={m.status} t={t} />
                  </div>

                  <div className="mt-3">
                    <div className="text-[11px] font-mono text-[#64748B] tabular-nums">
                      {m.id}
                    </div>
                    <h3 className="text-sm font-semibold text-[#1F2937] mt-0.5 leading-snug">
                      {lang === 'km' ? m.businessNameKm : m.businessNameEn}
                    </h3>
                    <div className="mt-1">
                      <CategoryTag category={m.category} lang={lang} />
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-[#E2E8F0] space-y-1.5 text-xs text-[#475569] flex-1">
                    <div className="flex items-center gap-1.5 truncate">
                      <MapPin className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                      <span className="truncate">
                        {lang === 'km'
                          ? `សង្កាត់${com?.nameKm ?? ''}, ខណ្ឌ${dist?.nameKm ?? ''}`
                          : `${com?.nameEn ?? ''}, ${dist?.nameEn ?? ''}`}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 font-mono tabular-nums">
                      <Phone className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                      <span>{m.phone}</span>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-[#E2E8F0] flex items-center justify-between">
                    <GpsTag status={m.gpsStatus} t={t} />
                    <button
                      type="button"
                      onClick={() => onSelectMemberProfile(m)}
                      className="text-xs font-semibold text-[#17365D] hover:underline cursor-pointer"
                    >
                      {t.common.viewProfile}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-[#E2E8F0] rounded-lg divide-y divide-[#E2E8F0]">
          {items.map((m) => {
            const cat = CATEGORY_BY_ID[m.category];
            const dist = DISTRICT_BY_ID[m.districtId];
            const com = COMMUNE_BY_ID[m.communeId];
            return (
              <div
                key={m.id}
                className="px-4 py-3 flex flex-wrap items-center justify-between gap-4 hover:bg-[#F8FAFC]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-9 h-9 rounded-md flex items-center justify-center shrink-0"
                    style={{backgroundColor: cat?.bgSoft, color: cat?.color}}
                  >
                    <CategoryIcon category={m.category} className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
                        {m.id}
                      </span>
                      <span className="text-sm font-semibold text-[#1F2937] truncate">
                        {lang === 'km' ? m.businessNameKm : m.businessNameEn}
                      </span>
                    </div>
                    <div className="text-xs text-[#64748B] flex items-center gap-2 flex-wrap mt-0.5">
                      <CategoryTag category={m.category} lang={lang} />
                      <span>·</span>
                      <span>
                        {lang === 'km'
                          ? `${com?.nameKm ?? ''}, ${dist?.nameKm ?? ''}`
                          : `${com?.nameEn ?? ''}, ${dist?.nameEn ?? ''}`}
                      </span>
                      <span>·</span>
                      <span className="font-mono tabular-nums">{m.phone}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <GpsTag status={m.gpsStatus} t={t} />
                  <StatusTag status={m.status} t={t} />
                  <button
                    type="button"
                    onClick={() => onSelectMemberProfile(m)}
                    className="h-8 px-3 rounded border border-[#E2E8F0] text-xs font-medium text-[#17365D] hover:bg-[#F3F5F8] cursor-pointer"
                  >
                    {t.common.viewProfile}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      <div className="flex items-center justify-between text-xs text-[#64748B] tabular-nums pt-1">
        <span>
          {t.common.showing} {filtered.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
          {Math.min(safePage * pageSize, filtered.length)} {t.common.of}{' '}
          {filtered.length.toLocaleString()}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="h-8 px-3 rounded border border-[#E2E8F0] bg-white hover:bg-[#F3F5F8] disabled:opacity-40 cursor-pointer"
          >
            {t.common.previous}
          </button>
          <span>
            {t.common.page} {safePage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="h-8 px-3 rounded border border-[#E2E8F0] bg-white hover:bg-[#F3F5F8] disabled:opacity-40 cursor-pointer"
          >
            {t.common.next}
          </button>
        </div>
      </div>
    </div>
  );
};
