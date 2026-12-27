import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  ArrowUpDown,
  Columns3,
  Download,
  Edit3,
  Eye,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import {
  BUSINESS_CATEGORIES,
  COMMUNE_BY_ID,
  DISTRICT_BY_ID,
  formatPhnomPenhAddress,
  PHNOM_PENH_DISTRICTS,
} from '../data/cambodiaLocations';
import type {Translations} from '../data/i18n';
import type {
  BusinessCategoryId,
  GpsStatus,
  Language,
  MembershipStatus,
  PartnerMember,
} from '../types/apmp';
import {CategoryTag, GpsTag, StatusTag} from './CategoryBadge';

interface MembersViewProps {
  members: PartnerMember[];
  lang: Language;
  t: Translations;
  initialSearch?: string;
  onSelectMemberProfile: (member: PartnerMember) => void;
  onCreateMember: (member: Omit<PartnerMember, 'id'>) => void;
  onUpdateMember: (member: PartnerMember) => void;
  onBulkUpdateStatus: (ids: string[], status: MembershipStatus) => void;
}

type SortKey = 'id' | 'businessName' | 'ownerName' | 'category' | 'districtId' | 'registrationDate' | 'status';

interface MemberFormModalProps {
  initial?: PartnerMember | null;
  lang: Language;
  t: Translations;
  onClose: () => void;
  onSave: (data: Omit<PartnerMember, 'id'>, existingId?: string) => void;
}

export const MemberFormModal: React.FC<MemberFormModalProps> = ({
  initial,
  lang,
  t,
  onClose,
  onSave,
}) => {
  const [businessNameEn, setBusinessNameEn] = useState(initial?.businessNameEn ?? '');
  const [businessNameKm, setBusinessNameKm] = useState(initial?.businessNameKm ?? '');
  const [ownerNameEn, setOwnerNameEn] = useState(initial?.ownerNameEn ?? '');
  const [ownerNameKm, setOwnerNameKm] = useState(initial?.ownerNameKm ?? '');
  const [category, setCategory] = useState<BusinessCategoryId>(initial?.category ?? 'restaurant');
  const [phone, setPhone] = useState(initial?.phone ?? '');
  const [email, setEmail] = useState(initial?.email ?? '');
  const [districtId, setDistrictId] = useState(
    initial?.districtId ?? PHNOM_PENH_DISTRICTS[0].id,
  );
  const availableCommunes = DISTRICT_BY_ID[districtId]?.communes ?? [];
  const [communeId, setCommuneId] = useState(
    initial?.communeId ?? availableCommunes[0]?.id ?? '',
  );
  const [street, setStreet] = useState(initial?.street ?? '');
  const [houseNo, setHouseNo] = useState(initial?.houseNo ?? '');
  const [addressEn, setAddressEn] = useState(initial?.addressEn ?? '');
  const [addressKm, setAddressKm] = useState(initial?.addressKm ?? '');
  const [status, setStatus] = useState<MembershipStatus>(initial?.status ?? 'active');
  const [gpsStatus, setGpsStatus] = useState<GpsStatus>(initial?.gpsStatus ?? 'unverified');
  const [latStr, setLatStr] = useState(initial?.lat !== null && initial?.lat !== undefined ? String(initial.lat) : '');
  const [lngStr, setLngStr] = useState(initial?.lng !== null && initial?.lng !== undefined ? String(initial.lng) : '');
  const [licenseNo, setLicenseNo] = useState(initial?.licenseNo ?? `PP-1201-2026-${Math.floor(10000 + Math.random() * 89999)}`);
  const [employees, setEmployees] = useState(String(initial?.employees ?? 10));
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessNameEn.trim() && !businessNameKm.trim()) {
      setError('Business name is required.');
      return;
    }
    if (!ownerNameEn.trim() && !ownerNameKm.trim()) {
      setError('Owner name is required.');
      return;
    }
    const parsedLat = latStr.trim() === '' ? null : Number(latStr);
    const parsedLng = lngStr.trim() === '' ? null : Number(lngStr);
    if (
      (parsedLat !== null && !Number.isFinite(parsedLat)) ||
      (parsedLng !== null && !Number.isFinite(parsedLng))
    ) {
      setError('Latitude and longitude must be valid numbers.');
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    const nextYear = `${Number(today.slice(0, 4)) + 1}${today.slice(4)}`;
    const resolvedCommuneId = communeId || availableCommunes[0]?.id || '';
    const formatted = formatPhnomPenhAddress(houseNo, street, resolvedCommuneId, districtId);
    onSave(
      {
        businessNameEn: businessNameEn.trim() || businessNameKm.trim(),
        businessNameKm: businessNameKm.trim() || businessNameEn.trim(),
        ownerNameEn: ownerNameEn.trim() || ownerNameKm.trim(),
        ownerNameKm: ownerNameKm.trim() || ownerNameEn.trim(),
        category,
        phone: phone.trim() || '012 000 000',
        email: email.trim() || 'partner@pp-partner.demo',
        districtId,
        communeId: resolvedCommuneId,
        street: street.trim() || 'Preah Monivong Blvd',
        houseNo: houseNo.trim() || '1',
        addressEn: addressEn.trim() || formatted.addressEn,
        addressKm: addressKm.trim() || formatted.addressKm,
        registrationDate: initial?.registrationDate ?? today,
        renewalDate: initial?.renewalDate ?? nextYear,
        status,
        gpsStatus: parsedLat === null || parsedLng === null ? 'missing' : gpsStatus,
        lat: parsedLat,
        lng: parsedLng,
        licenseNo: licenseNo.trim(),
        employees: Math.max(1, Number(employees) || 1),
        notes: notes.trim() || undefined,
        verifiedBy: initial?.verifiedBy,
        verifiedAt: initial?.verifiedAt,
      },
      initial?.id,
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-white rounded-lg border border-[#E2E8F0] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-[#17365D] text-white flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-base font-semibold">
              {initial ? t.members.editMember : t.members.addMember}
            </h2>
            {initial && (
              <p className="text-xs font-mono text-[#C6A15B]">{initial.id}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="p-1.5 rounded text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto gov-scroll p-5 space-y-4 text-xs">
          {error && (
            <div className="p-2.5 rounded border border-red-200 bg-red-50 text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="space-y-1">
              <span className="font-medium text-[#1F2937]">{t.members.businessNameEn}</span>
              <input
                value={businessNameEn}
                onChange={(e) => setBusinessNameEn(e.target.value)}
                className="w-full h-9 px-3 border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#17365D]"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-[#1F2937]">{t.members.businessNameKm}</span>
              <input
                value={businessNameKm}
                onChange={(e) => setBusinessNameKm(e.target.value)}
                className="w-full h-9 px-3 border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#17365D]"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-[#1F2937]">{t.members.ownerNameEn}</span>
              <input
                value={ownerNameEn}
                onChange={(e) => setOwnerNameEn(e.target.value)}
                className="w-full h-9 px-3 border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#17365D]"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-[#1F2937]">{t.members.ownerNameKm}</span>
              <input
                value={ownerNameKm}
                onChange={(e) => setOwnerNameKm(e.target.value)}
                className="w-full h-9 px-3 border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#17365D]"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-[#1F2937]">{t.common.category}</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as BusinessCategoryId)}
                className="w-full h-9 px-2.5 border border-[#E2E8F0] rounded-md bg-white focus:outline-none focus:border-[#17365D]"
              >
                {BUSINESS_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {lang === 'km' ? c.nameKm : c.nameEn}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-medium text-[#1F2937]">{t.common.status}</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as MembershipStatus)}
                className="w-full h-9 px-2.5 border border-[#E2E8F0] rounded-md bg-white focus:outline-none focus:border-[#17365D]"
              >
                <option value="active">{t.common.active}</option>
                <option value="pending">{t.common.pending}</option>
                <option value="inactive">{t.common.inactive}</option>
                <option value="suspended">{t.common.suspended}</option>
                <option value="expired">{t.common.expired}</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-medium text-[#1F2937]">{t.common.phone}</span>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="012 345 678"
                className="w-full h-9 px-3 border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#17365D]"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-[#1F2937]">{t.members.email}</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-9 px-3 border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#17365D]"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-[#1F2937]">{t.common.district}</span>
              <select
                value={districtId}
                onChange={(e) => {
                  const nextDist = e.target.value;
                  setDistrictId(nextDist);
                  setCommuneId(DISTRICT_BY_ID[nextDist]?.communes[0]?.id ?? '');
                }}
                className="w-full h-9 px-2.5 border border-[#E2E8F0] rounded-md bg-white focus:outline-none focus:border-[#17365D]"
              >
                {PHNOM_PENH_DISTRICTS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {lang === 'km' ? d.nameKm : d.nameEn}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-medium text-[#1F2937]">{t.common.commune}</span>
              <select
                value={communeId}
                onChange={(e) => setCommuneId(e.target.value)}
                className="w-full h-9 px-2.5 border border-[#E2E8F0] rounded-md bg-white focus:outline-none focus:border-[#17365D]"
              >
                {availableCommunes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {lang === 'km' ? c.nameKm : c.nameEn}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-medium text-[#1F2937]">{t.common.street}</span>
              <input
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder={t.locations.streetPlaceholder}
                className="w-full h-9 px-3 border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#17365D]"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-[#1F2937]">{t.common.houseNo}</span>
              <input
                value={houseNo}
                onChange={(e) => setHouseNo(e.target.value)}
                placeholder={t.locations.houseNoPlaceholder}
                className="w-full h-9 px-3 border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#17365D]"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-[#1F2937]">{t.members.addressEn}</span>
              <input
                value={addressEn}
                onChange={(e) => setAddressEn(e.target.value)}
                placeholder={formatPhnomPenhAddress(houseNo, street, communeId, districtId).addressEn}
                className="w-full h-9 px-3 border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#17365D]"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-[#1F2937]">{t.members.addressKm}</span>
              <input
                value={addressKm}
                onChange={(e) => setAddressKm(e.target.value)}
                placeholder={formatPhnomPenhAddress(houseNo, street, communeId, districtId).addressKm}
                className="w-full h-9 px-3 border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#17365D]"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-[#1F2937]">{t.members.latitude}</span>
              <input
                value={latStr}
                onChange={(e) => setLatStr(e.target.value)}
                placeholder="11.556400"
                className="w-full h-9 px-3 font-mono border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#17365D]"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-[#1F2937]">{t.members.longitude}</span>
              <input
                value={lngStr}
                onChange={(e) => setLngStr(e.target.value)}
                placeholder="104.928200"
                className="w-full h-9 px-3 font-mono border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#17365D]"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-[#1F2937]">{t.members.licenseNo}</span>
              <input
                value={licenseNo}
                onChange={(e) => setLicenseNo(e.target.value)}
                className="w-full h-9 px-3 font-mono border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#17365D]"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-[#1F2937]">{t.members.employees}</span>
              <input
                type="number"
                min={1}
                value={employees}
                onChange={(e) => setEmployees(e.target.value)}
                className="w-full h-9 px-3 border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#17365D]"
              />
            </label>
            <label className="space-y-1 sm:col-span-2">
              <span className="font-medium text-[#1F2937]">{t.common.gpsStatus}</span>
              <select
                value={gpsStatus}
                onChange={(e) => setGpsStatus(e.target.value as GpsStatus)}
                className="w-full h-9 px-2.5 border border-[#E2E8F0] rounded-md bg-white focus:outline-none focus:border-[#17365D]"
              >
                <option value="verified">{t.common.verified}</option>
                <option value="unverified">{t.common.unverified}</option>
                <option value="missing">{t.common.missing}</option>
                <option value="invalid">{t.common.invalid}</option>
              </select>
            </label>
            <label className="space-y-1 sm:col-span-2">
              <span className="font-medium text-[#1F2937]">{t.members.notes}</span>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full p-2.5 border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#17365D]"
              />
            </label>
          </div>

          <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 rounded-md border border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F3F5F8] font-medium cursor-pointer"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-md bg-[#17365D] hover:bg-[#244B75] text-white font-medium cursor-pointer"
            >
              {initial ? t.common.save : t.common.create}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const MembersView: React.FC<MembersViewProps> = ({
  members,
  lang,
  t,
  initialSearch = '',
  onSelectMemberProfile,
  onCreateMember,
  onUpdateMember,
  onBulkUpdateStatus,
}) => {
  const [search, setSearch] = useState(initialSearch);
  const [categoryFilter, setCategoryFilter] = useState<BusinessCategoryId | 'all'>('all');
  const [districtFilter, setDistrictFilter] = useState<string>('all');
  const [communeFilter, setCommuneFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<MembershipStatus | 'all'>('all');
  const [gpsFilter, setGpsFilter] = useState<GpsStatus | 'all'>('all');
  const [sortKey, setSortKey] = useState<SortKey>('id');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isSimLoading, setIsSimLoading] = useState(false);

  const [colMenuOpen, setColMenuOpen] = useState(false);
  const colMenuRef = useRef<HTMLDivElement>(null);
  const [visibleCols, setVisibleCols] = useState({
    owner: true,
    category: true,
    phone: true,
    district: true,
    date: true,
    status: true,
    gps: true,
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<PartnerMember | null>(null);
  const [bulkConfirm, setBulkConfirm] = useState<MembershipStatus | null>(null);

  useEffect(() => {
    setSearch(initialSearch);
    setPage(1);
  }, [initialSearch]);

  useEffect(() => {
    const closeMenu = (e: MouseEvent) => {
      if (colMenuRef.current && !colMenuRef.current.contains(e.target as Node)) {
        setColMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', closeMenu);
    return () => document.removeEventListener('mousedown', closeMenu);
  }, []);

  const availableCommunes = useMemo(
    () => (districtFilter === 'all' ? [] : DISTRICT_BY_ID[districtFilter]?.communes ?? []),
    [districtFilter],
  );

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = members.filter((m) => {
      if (categoryFilter !== 'all' && m.category !== categoryFilter) return false;
      if (districtFilter !== 'all' && m.districtId !== districtFilter) return false;
      if (communeFilter !== 'all' && m.communeId !== communeFilter) return false;
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (gpsFilter !== 'all' && m.gpsStatus !== gpsFilter) return false;
      if (q) {
        const hit =
          m.id.toLowerCase().includes(q) ||
          m.businessNameEn.toLowerCase().includes(q) ||
          m.businessNameKm.toLowerCase().includes(q) ||
          m.ownerNameEn.toLowerCase().includes(q) ||
          m.ownerNameKm.toLowerCase().includes(q) ||
          m.street.toLowerCase().includes(q) ||
          m.phone.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });

    const mult = sortDir === 'asc' ? 1 : -1;
    return filtered.sort((a, b) => {
      let va = '';
      let vb = '';
      if (sortKey === 'businessName') {
        va = lang === 'km' ? a.businessNameKm : a.businessNameEn;
        vb = lang === 'km' ? b.businessNameKm : b.businessNameEn;
      } else if (sortKey === 'ownerName') {
        va = lang === 'km' ? a.ownerNameKm : a.ownerNameEn;
        vb = lang === 'km' ? b.ownerNameKm : b.ownerNameEn;
      } else {
        va = String(a[sortKey] ?? '');
        vb = String(b[sortKey] ?? '');
      }
      return va.localeCompare(vb) * mult;
    });
  }, [members, search, categoryFilter, districtFilter, communeFilter, statusFilter, gpsFilter, sortKey, sortDir, lang]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedRows = filteredAndSorted.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const allVisibleSelected =
    pagedRows.length > 0 && pagedRows.every((r) => selectedIds.includes(r.id));

  const handleToggleAllVisible = () => {
    if (allVisibleSelected) {
      const visibleSet = new Set(pagedRows.map((r) => r.id));
      setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      const next = new Set(selectedIds);
      pagedRows.forEach((r) => next.add(r.id));
      setSelectedIds(Array.from(next));
    }
  };

  const handleExportCsv = () => {
    const header = [
      'Member ID',
      'Business Name (EN)',
      'Business Name (KM)',
      'Owner (EN)',
      'Category',
      'Phone',
      'District (Khan)',
      'Commune (Sangkat)',
      'Street',
      'House No',
      'Registration Date',
      'Status',
      'GPS Status',
      'Latitude',
      'Longitude',
    ];
    const rows = filteredAndSorted.slice(0, 1000).map((m) => [
      m.id,
      `"${m.businessNameEn.replace(/"/g, '""')}"`,
      `"${m.businessNameKm.replace(/"/g, '""')}"`,
      `"${m.ownerNameEn.replace(/"/g, '""')}"`,
      m.category,
      `"${m.phone}"`,
      `"${DISTRICT_BY_ID[m.districtId]?.nameEn ?? m.districtId}"`,
      `"${COMMUNE_BY_ID[m.communeId]?.nameEn ?? m.communeId}"`,
      `"${m.street.replace(/"/g, '""')}"`,
      `"${m.houseNo}"`,
      m.registrationDate,
      m.status,
      m.gpsStatus,
      m.lat ?? '',
      m.lng ?? '',
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'phnom_penh_association_members_export.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleRefresh = () => {
    setIsSimLoading(true);
    window.setTimeout(() => setIsSimLoading(false), 450);
  };

  const handleReset = () => {
    setSearch('');
    setCategoryFilter('all');
    setDistrictFilter('all');
    setCommuneFilter('all');
    setStatusFilter('all');
    setGpsFilter('all');
    setPage(1);
    setSelectedIds([]);
  };

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-[#17365D] tracking-tight">
            {t.members.title}
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">
            {t.members.subtitle}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            className="h-9 px-3 rounded-md border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-xs font-medium text-[#1F2937] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            {t.common.exportCsv}
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingMember(null);
              setModalOpen(true);
            }}
            className="h-9 px-3.5 rounded-md bg-[#17365D] hover:bg-[#244B75] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            {t.members.addMember}
          </button>
        </div>
      </div>

      {/* Filters & Toolbar */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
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
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value as BusinessCategoryId | 'all');
              setPage(1);
            }}
            aria-label={t.common.category}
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
            value={districtFilter}
            onChange={(e) => {
              setDistrictFilter(e.target.value);
              setCommuneFilter('all');
              setPage(1);
            }}
            aria-label={t.common.district}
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
            value={communeFilter}
            disabled={districtFilter === 'all'}
            onChange={(e) => {
              setCommuneFilter(e.target.value);
              setPage(1);
            }}
            aria-label={t.common.commune}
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
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as MembershipStatus | 'all');
              setPage(1);
            }}
            aria-label={t.common.status}
            className="h-9 px-2.5 text-xs bg-white border border-[#E2E8F0] rounded-md text-[#1F2937]"
          >
            <option value="all">{t.map.allStatuses}</option>
            <option value="active">{t.common.active}</option>
            <option value="pending">{t.common.pending}</option>
            <option value="inactive">{t.common.inactive}</option>
            <option value="suspended">{t.common.suspended}</option>
            <option value="expired">{t.common.expired}</option>
          </select>

          <select
            value={gpsFilter}
            onChange={(e) => {
              setGpsFilter(e.target.value as GpsStatus | 'all');
              setPage(1);
            }}
            aria-label={t.common.gpsStatus}
            className="h-9 px-2.5 text-xs bg-white border border-[#E2E8F0] rounded-md text-[#1F2937]"
          >
            <option value="all">{t.map.allGps}</option>
            <option value="verified">{t.common.verified}</option>
            <option value="unverified">{t.common.unverified}</option>
            <option value="missing">{t.common.missing}</option>
            <option value="invalid">{t.common.invalid}</option>
          </select>

          <div className="flex items-center gap-2 ml-auto">
            {/* Column visibility toggle */}
            <div ref={colMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setColMenuOpen((v) => !v)}
                className="h-9 px-3 rounded-md border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-xs font-medium text-[#1F2937] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Columns3 className="w-3.5 h-3.5" />
                {t.members.columns}
              </button>
              {colMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-44 bg-white border border-[#E2E8F0] rounded-md shadow-xl p-2 z-30 space-y-1 text-xs">
                  {(
                    [
                      ['owner', t.common.owner],
                      ['category', t.common.category],
                      ['phone', t.common.phone],
                      ['district', t.common.district],
                      ['date', t.members.membershipDate],
                      ['status', t.common.status],
                      ['gps', t.common.gpsStatus],
                    ] as const
                  ).map(([key, label]) => (
                    <label
                      key={key}
                      className="flex items-center gap-2 px-2 py-1 rounded hover:bg-[#F3F5F8] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={visibleCols[key]}
                        onChange={() =>
                          setVisibleCols((prev) => ({...prev, [key]: !prev[key]}))
                        }
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              title={t.members.simulateLoading}
              className="h-9 w-9 rounded-md border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] flex items-center justify-center text-[#64748B] hover:text-[#17365D] cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSimLoading ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={handleReset}
              title={t.common.resetFilters}
              className="h-9 px-2.5 rounded-md border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-xs text-[#64748B] hover:text-[#17365D] inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Bulk Action Bar */}
        {selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2 rounded-md bg-[#17365D]/5 border border-[#17365D]/20 text-xs">
            <span className="font-semibold text-[#17365D] tabular-nums">
              {selectedIds.length} {t.members.selectedCount}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setBulkConfirm('active')}
                className="px-3 py-1.5 rounded bg-emerald-700 hover:bg-emerald-800 text-white font-medium cursor-pointer"
              >
                {t.members.activateSelected}
              </button>
              <button
                type="button"
                onClick={() => setBulkConfirm('inactive')}
                className="px-3 py-1.5 rounded bg-slate-700 hover:bg-slate-800 text-white font-medium cursor-pointer"
              >
                {t.members.deactivateSelected}
              </button>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="px-2.5 py-1.5 rounded text-[#64748B] hover:text-[#1F2937] cursor-pointer"
              >
                {t.common.cancel}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Data Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#64748B] uppercase tracking-wider">
                <th className="py-3 pl-4 pr-2 w-10">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={handleToggleAllVisible}
                    aria-label="Select all visible rows"
                  />
                </th>
                <th className="py-3 px-3 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleSort('id')}
                    className="inline-flex items-center gap-1 hover:text-[#17365D] cursor-pointer"
                  >
                    {t.common.memberId}
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleSort('businessName')}
                    className="inline-flex items-center gap-1 hover:text-[#17365D] cursor-pointer"
                  >
                    {t.common.businessName}
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                {visibleCols.owner && (
                  <th className="py-3 px-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleSort('ownerName')}
                      className="inline-flex items-center gap-1 hover:text-[#17365D] cursor-pointer"
                    >
                      {t.common.owner}
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                )}
                {visibleCols.category && (
                  <th className="py-3 px-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleSort('category')}
                      className="inline-flex items-center gap-1 hover:text-[#17365D] cursor-pointer"
                    >
                      {t.common.category}
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                )}
                {visibleCols.phone && (
                  <th className="py-3 px-3 whitespace-nowrap">{t.common.phone}</th>
                )}
                {visibleCols.district && (
                  <th className="py-3 px-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleSort('districtId')}
                      className="inline-flex items-center gap-1 hover:text-[#17365D] cursor-pointer"
                    >
                      {t.common.district}
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                )}
                {visibleCols.date && (
                  <th className="py-3 px-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleSort('registrationDate')}
                      className="inline-flex items-center gap-1 hover:text-[#17365D] cursor-pointer"
                    >
                      {t.members.membershipDate}
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                )}
                {visibleCols.status && (
                  <th className="py-3 px-3 whitespace-nowrap">{t.common.status}</th>
                )}
                {visibleCols.gps && (
                  <th className="py-3 px-3 whitespace-nowrap">{t.common.gpsStatus}</th>
                )}
                <th className="py-3 px-4 text-right whitespace-nowrap">
                  {t.common.actions}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-xs">
              {isSimLoading ? (
                Array.from({length: 8}).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={11} className="py-3.5 px-4">
                      <div className="h-3.5 bg-slate-200 rounded w-full" />
                    </td>
                  </tr>
                ))
              ) : pagedRows.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-14 text-center">
                    <p className="text-sm font-semibold text-[#17365D]">
                      {t.members.emptyTitle}
                    </p>
                    <p className="text-xs text-[#64748B] mt-1">
                      {t.members.emptyDesc}
                    </p>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="mt-3 px-3.5 py-1.5 rounded-md border border-[#E2E8F0] text-xs font-medium text-[#17365D] hover:bg-[#F3F5F8] cursor-pointer"
                    >
                      {t.common.resetFilters}
                    </button>
                  </td>
                </tr>
              ) : (
                pagedRows.map((m) => {
                  const checked = selectedIds.includes(m.id);
                  return (
                    <tr
                      key={m.id}
                      className={`hover:bg-[#F8FAFC] transition-colors ${
                        checked ? 'bg-[#F3F5F8]' : ''
                      }`}
                    >
                      <td className="py-2.5 pl-4 pr-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setSelectedIds((prev) =>
                              prev.includes(m.id)
                                ? prev.filter((id) => id !== m.id)
                                : [...prev, m.id],
                            )
                          }
                          aria-label={`Select ${m.id}`}
                        />
                      </td>
                      <td className="py-2.5 px-3 font-mono font-medium text-[#17365D] tabular-nums whitespace-nowrap">
                        {m.id}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-[#1F2937] whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onSelectMemberProfile(m)}
                          className="hover:text-[#17365D] hover:underline text-left cursor-pointer"
                        >
                          {lang === 'km' ? m.businessNameKm : m.businessNameEn}
                        </button>
                      </td>
                      {visibleCols.owner && (
                        <td className="py-2.5 px-3 text-[#475569] whitespace-nowrap">
                          {lang === 'km' ? m.ownerNameKm : m.ownerNameEn}
                        </td>
                      )}
                      {visibleCols.category && (
                        <td className="py-2.5 px-3">
                          <CategoryTag category={m.category} lang={lang} />
                        </td>
                      )}
                      {visibleCols.phone && (
                        <td className="py-2.5 px-3 font-mono text-[#475569] tabular-nums whitespace-nowrap">
                          {m.phone}
                        </td>
                      )}
                      {visibleCols.district && (
                        <td className="py-2.5 px-3 text-[#475569] whitespace-nowrap">
                          {lang === 'km'
                            ? DISTRICT_BY_ID[m.districtId]?.nameKm
                            : DISTRICT_BY_ID[m.districtId]?.nameEn}
                        </td>
                      )}
                      {visibleCols.date && (
                        <td className="py-2.5 px-3 font-mono text-[#64748B] tabular-nums whitespace-nowrap">
                          {m.registrationDate}
                        </td>
                      )}
                      {visibleCols.status && (
                        <td className="py-2.5 px-3">
                          <StatusTag status={m.status} t={t} />
                        </td>
                      )}
                      {visibleCols.gps && (
                        <td className="py-2.5 px-3">
                          <GpsTag status={m.gpsStatus} t={t} />
                        </td>
                      )}
                      <td className="py-2.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onSelectMemberProfile(m)}
                            title={t.common.viewProfile}
                            aria-label={t.common.viewProfile}
                            className="p-1.5 rounded text-[#64748B] hover:text-[#17365D] hover:bg-[#E2E8F0]/60 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingMember(m);
                              setModalOpen(true);
                            }}
                            title={t.common.edit}
                            aria-label={t.common.edit}
                            className="p-1.5 rounded text-[#64748B] hover:text-[#17365D] hover:bg-[#E2E8F0]/60 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-4 py-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 text-xs text-[#64748B] tabular-nums">
          <div className="flex items-center gap-3">
            <span>
              {t.common.showing}{' '}
              <strong className="text-[#1F2937]">
                {filteredAndSorted.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
                {Math.min(safePage * pageSize, filteredAndSorted.length)}
              </strong>{' '}
              {t.common.of}{' '}
              <strong className="text-[#1F2937]">
                {filteredAndSorted.length.toLocaleString()}
              </strong>
            </span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              aria-label="Rows per page"
              className="h-7 px-2 rounded border border-[#E2E8F0] bg-white text-xs text-[#1F2937]"
            >
              <option value={15}>15 / page</option>
              <option value={25}>25 / page</option>
              <option value={50}>50 / page</option>
            </select>
          </div>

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

      {/* Add / Edit Member Modal */}
      {modalOpen && (
        <MemberFormModal
          initial={editingMember}
          lang={lang}
          t={t}
          onClose={() => {
            setModalOpen(false);
            setEditingMember(null);
          }}
          onSave={(data, existingId) => {
            if (existingId && editingMember) {
              onUpdateMember({...editingMember, ...data, id: existingId});
            } else {
              onCreateMember(data);
            }
            setModalOpen(false);
            setEditingMember(null);
          }}
        />
      )}

      {/* Bulk Action Confirmation Dialog */}
      {bulkConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setBulkConfirm(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-lg border border-[#E2E8F0] shadow-2xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-semibold text-[#17365D]">
              {t.members.bulkConfirmTitle}
            </h3>
            <p className="text-xs text-[#475569] leading-relaxed">
              {t.members.bulkConfirmDesc} ({selectedIds.length} →{' '}
              <strong>
                {bulkConfirm === 'active' ? t.common.active : t.common.inactive}
              </strong>
              )
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => setBulkConfirm(null)}
                className="h-9 px-4 rounded-md border border-[#E2E8F0] text-xs font-medium text-[#475569] cursor-pointer"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  onBulkUpdateStatus(selectedIds, bulkConfirm);
                  setSelectedIds([]);
                  setBulkConfirm(null);
                }}
                className="h-9 px-4 rounded-md bg-[#17365D] hover:bg-[#244B75] text-white text-xs font-medium cursor-pointer"
              >
                {t.common.confirmDelete}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
