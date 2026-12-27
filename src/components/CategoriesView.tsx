import React, {useMemo, useState} from 'react';
import {Edit3, X} from 'lucide-react';
import type {Translations} from '../data/i18n';
import type {
  BusinessCategoryId,
  BusinessCategoryMeta,
  Language,
  PartnerMember,
} from '../types/apmp';
import {CategoryIcon} from './CategoryBadge';

interface CategoriesViewProps {
  categories: BusinessCategoryMeta[];
  members: PartnerMember[];
  lang: Language;
  t: Translations;
  onUpdateCategory: (updated: BusinessCategoryMeta) => void;
  onFilterByCategory: (catId: BusinessCategoryId) => void;
}

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  categories,
  members,
  lang,
  t,
  onUpdateCategory,
  onFilterByCategory,
}) => {
  const [editing, setEditing] = useState<BusinessCategoryMeta | null>(null);
  const [descEn, setDescEn] = useState('');
  const [descKm, setDescKm] = useState('');

  const statsByCat = useMemo(() => {
    const counts: Record<string, {total: number; active: number; verified: number}> = {};
    for (const m of members) {
      if (!counts[m.category]) {
        counts[m.category] = {total: 0, active: 0, verified: 0};
      }
      counts[m.category].total++;
      if (m.status === 'active') counts[m.category].active++;
      if (m.gpsStatus === 'verified') counts[m.category].verified++;
    }
    return counts;
  }, [members]);

  const totalMembers = Math.max(1, members.length);

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-[1600px] mx-auto">
      <div>
        <h1 className="text-xl sm:text-2xl font-semibold text-[#17365D] tracking-tight">
          {t.categories.title}
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B] mt-1">
          {t.categories.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {categories.map((cat) => {
          const st = statsByCat[cat.id] ?? {total: 0, active: 0, verified: 0};
          const share = ((st.total / totalMembers) * 100).toFixed(1);
          const activeRate = st.total > 0 ? Math.round((st.active / st.total) * 100) : 0;
          const gpsRate = st.total > 0 ? Math.round((st.verified / st.total) * 100) : 0;

          return (
            <div
              key={cat.id}
              className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden flex flex-col"
            >
              <div className="h-1.5 w-full" style={{backgroundColor: cat.color}} />
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-md flex items-center justify-center shrink-0"
                      style={{backgroundColor: cat.bgSoft, color: cat.color}}
                    >
                      <CategoryIcon category={cat.id} className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-[#1F2937]">
                        {lang === 'km' ? cat.nameKm : cat.nameEn}
                      </h2>
                      <div className="text-xs text-[#64748B]">
                        {lang === 'km' ? cat.nameEn : cat.nameKm}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(cat);
                      setDescEn(cat.descEn);
                      setDescKm(cat.descKm);
                    }}
                    aria-label={t.common.edit}
                    className="p-1.5 rounded text-[#64748B] hover:text-[#17365D] hover:bg-[#F3F5F8] cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </div>

                <p className="mt-3 text-xs text-[#475569] leading-relaxed flex-1">
                  {lang === 'km' ? cat.descKm : cat.descEn}
                </p>

                <div className="mt-4 pt-4 border-t border-[#E2E8F0] grid grid-cols-3 gap-2 text-center tabular-nums">
                  <div>
                    <div className="text-lg font-bold text-[#17365D]">
                      {st.total.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-[#64748B]">
                      {t.categories.partners}
                    </div>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-[#279B68]">{activeRate}%</div>
                    <div className="text-[11px] text-[#64748B]">
                      {t.categories.activeRate}
                    </div>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-[#244B75]">{gpsRate}%</div>
                    <div className="text-[11px] text-[#64748B]">
                      {t.categories.gpsRate}
                    </div>
                  </div>
                </div>

                <div className="mt-3">
                  <div className="flex items-center justify-between text-[11px] text-[#64748B] mb-1 tabular-nums">
                    <span>{t.categories.shareOfTotal}</span>
                    <span className="font-mono">{share}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-[#E2E8F0] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{width: `${share}%`, backgroundColor: cat.color}}
                    />
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-[#E2E8F0] flex justify-end">
                  <button
                    type="button"
                    onClick={() => onFilterByCategory(cat.id)}
                    className="text-xs font-medium text-[#17365D] hover:text-[#244B75] hover:underline cursor-pointer"
                  >
                    {lang === 'km' ? 'មើលលើផែនទី →' : 'View on Map →'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditing(null)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-lg border border-[#E2E8F0] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#17365D] text-white flex items-center justify-between">
              <h3 className="text-sm font-semibold">{t.categories.editCategory}</h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <label className="block space-y-1">
                <span className="font-medium text-[#1F2937]">
                  {t.categories.descriptionEn}
                </span>
                <textarea
                  rows={3}
                  value={descEn}
                  onChange={(e) => setDescEn(e.target.value)}
                  className="w-full p-2.5 border border-[#E2E8F0] rounded-md"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-medium text-[#1F2937]">
                  {t.categories.descriptionKm}
                </span>
                <textarea
                  rows={3}
                  value={descKm}
                  onChange={(e) => setDescKm(e.target.value)}
                  className="w-full p-2.5 border border-[#E2E8F0] rounded-md"
                />
              </label>
              <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="h-9 px-4 rounded-md border border-[#E2E8F0] text-[#475569] cursor-pointer"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateCategory({...editing, descEn, descKm});
                    setEditing(null);
                  }}
                  className="h-9 px-4 rounded-md bg-[#17365D] text-white font-medium cursor-pointer"
                >
                  {t.common.save}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
