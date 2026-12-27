import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Coffee,
  Disc3,
  HelpCircle,
  Mic2,
  Store,
  Utensils,
  Wine,
  XCircle,
} from 'lucide-react';
import {CATEGORY_BY_ID} from '../data/cambodiaLocations';
import type {Translations} from '../data/i18n';
import type {
  BusinessCategoryId,
  GpsStatus,
  Language,
  MembershipStatus,
} from '../types/apmp';

export function CategoryIcon({
  category,
  className = 'w-3.5 h-3.5',
}: {
  category: BusinessCategoryId;
  className?: string;
}) {
  switch (category) {
    case 'restaurant':
      return <Utensils className={className} />;
    case 'cafe':
      return <Coffee className={className} />;
    case 'ktv':
      return <Mic2 className={className} />;
    case 'pub':
      return <Wine className={className} />;
    case 'club':
      return <Disc3 className={className} />;
    case 'shop':
      return <Store className={className} />;
  }
}

export function CategoryTag({
  category,
  lang,
}: {
  category: BusinessCategoryId;
  lang: Language;
}) {
  const meta = CATEGORY_BY_ID[category];
  if (!meta) return null;
  return (
    <span
      className="inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap"
      style={{color: meta.color}}
    >
      <span
        className="w-2 h-2 rounded-full shrink-0"
        style={{backgroundColor: meta.color}}
        aria-hidden="true"
      />
      {lang === 'km' ? meta.nameKm : meta.nameEn}
    </span>
  );
}

export function StatusTag({
  status,
  t,
}: {
  status: MembershipStatus;
  t: Translations;
}) {
  if (status === 'active') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EAF7F5] text-[#0D8A7E] border border-[#0D8A7E]/25 whitespace-nowrap">
        <CheckCircle2 className="w-3 h-3 text-[#0D8A7E] shrink-0" />
        {t.common.active}
      </span>
    );
  }
  if (status === 'pending') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEF6E6] text-[#B45309] border border-[#EAB85E]/50 whitespace-nowrap">
        <Clock className="w-3 h-3 text-[#B45309] shrink-0" />
        {t.common.pending}
      </span>
    );
  }
  if (status === 'suspended') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEF2F2] text-[#DC2626] border border-[#DC2626]/25 whitespace-nowrap">
        <AlertTriangle className="w-3 h-3 text-[#DC2626] shrink-0" />
        {t.common.suspended}
      </span>
    );
  }
  if (status === 'expired') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEF6E6] text-[#B45309] border border-[#EAB85E]/50 whitespace-nowrap">
        <Clock className="w-3 h-3 text-[#B45309] shrink-0" />
        {t.common.expired}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F1F5F9] text-[#475569] border border-[#E2E8F0] whitespace-nowrap">
      <XCircle className="w-3 h-3 text-[#475569] shrink-0" />
      {t.common.inactive}
    </span>
  );
}

export function GpsTag({status, t}: {status: GpsStatus; t: Translations}) {
  if (status === 'verified') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        {t.common.verified}
      </span>
    );
  }
  if (status === 'unverified') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 shrink-0" />
        {t.common.unverified}
      </span>
    );
  }
  if (status === 'invalid') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700 whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        {t.common.invalid}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 whitespace-nowrap">
      <HelpCircle className="w-3.5 h-3.5 shrink-0" />
      {t.common.missing}
    </span>
  );
}
