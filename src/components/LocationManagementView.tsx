import React, {useEffect, useMemo, useState} from 'react';
import {
  APIProvider,
  APILoadingStatus,
  Map as GoogleMap,
  type MapMouseEvent,
  useApiLoadingStatus,
  useMap,
} from '@vis.gl/react-google-maps';
import {CheckCircle2, MapPin, Search} from 'lucide-react';
import {
  COMMUNE_BY_ID,
  DISTRICT_BY_ID,
  formatPhnomPenhAddress,
  PHNOM_PENH_CITY,
  PHNOM_PENH_DISTRICTS,
} from '../data/cambodiaLocations';
import type {Translations} from '../data/i18n';
import type {
  GpsStatus,
  Language,
  LocationUpdatePayload,
  PartnerMember,
  VerificationHistoryEntry,
} from '../types/apmp';
import {CategoryTag, GpsTag} from './CategoryBadge';
import {
  GMP_ATTRIBUTION_IDS,
  GOOGLE_CLOUD_MAP_ID,
  GOOGLE_MAPS_API_KEY,
  GoogleMapErrorOverlay,
  GoogleMapLoadingOverlay,
  HAS_CLOUD_MAP_ID,
  PARTNER_ONLY_MAP_STYLES,
  PartnerMapMarker,
  useGmpRuntimeError,
} from './googleMapsShared';

interface LocationManagementViewProps {
  members: PartnerMember[];
  history: VerificationHistoryEntry[];
  lang: Language;
  t: Translations;
  onVerifyLocation: (payload: LocationUpdatePayload) => void;
}

const PickerMapInner: React.FC<{
  lat: number;
  lng: number;
  onApiStatusChange: (status: APILoadingStatus) => void;
}> = ({lat, lng, onApiStatusChange}) => {
  const map = useMap();
  const apiStatus = useApiLoadingStatus();

  useEffect(() => {
    onApiStatusChange(apiStatus);
  }, [apiStatus, onApiStatusChange]);

  useEffect(() => {
    if (map) {
      map.panTo({lat, lng});
    }
  }, [map, lat, lng]);

  return (
    <PartnerMapMarker position={{lat, lng}} zIndex={100} title={`${lat.toFixed(6)}, ${lng.toFixed(6)}`}>
      <div className="w-5 h-5 rounded-full bg-[#17365D] border-[3px] border-[#C6A15B] shadow-lg" />
    </PartnerMapMarker>
  );
};

const PickerMap: React.FC<{
  lat: number;
  lng: number;
  lang: Language;
  t: Translations;
  onPick: (lat: number, lng: number) => void;
}> = ({lat, lng, lang, t, onPick}) => {
  const [apiLoadingStatus, setApiLoadingStatus] = useState<APILoadingStatus>(
    APILoadingStatus.NOT_LOADED,
  );
  const [runtimeError, setRuntimeError] = useGmpRuntimeError();
  const [retryNonce, setRetryNonce] = useState(0);

  useEffect(() => {
    if (apiLoadingStatus === APILoadingStatus.FAILED) {
      setRuntimeError((prev) => prev ?? 'load');
    } else if (apiLoadingStatus === APILoadingStatus.AUTH_FAILURE) {
      setRuntimeError('auth');
    }
  }, [apiLoadingStatus, setRuntimeError]);

  const isLoading =
    Boolean(GOOGLE_MAPS_API_KEY) &&
    !runtimeError &&
    apiLoadingStatus !== APILoadingStatus.LOADED &&
    apiLoadingStatus !== APILoadingStatus.FAILED &&
    apiLoadingStatus !== APILoadingStatus.AUTH_FAILURE;

  const handleMapClick = (e: MapMouseEvent) => {
    const coords = e.detail.latLng;
    if (!coords) return;
    onPick(Number(coords.lat.toFixed(6)), Number(coords.lng.toFixed(6)));
  };

  return (
    <div className="relative w-full h-60 rounded-md border border-[#E2E8F0] overflow-hidden bg-[#E5EAF0]">
      {GOOGLE_MAPS_API_KEY && runtimeError !== 'missing' && (
        <APIProvider
          key={`picker-gmp-${lang}-${retryNonce}`}
          apiKey={GOOGLE_MAPS_API_KEY}
          language={lang === 'km' ? 'km' : 'en'}
          region="KH"
        >
          <GoogleMap
            {...(HAS_CLOUD_MAP_ID
              ? {mapId: GOOGLE_CLOUD_MAP_ID}
              : {styles: PARTNER_ONLY_MAP_STYLES})}
            internalUsageAttributionIds={GMP_ATTRIBUTION_IDS}
            defaultCenter={{lat, lng}}
            defaultZoom={14}
            minZoom={10}
            maxZoom={20}
            gestureHandling="greedy"
            disableDefaultUI={false}
            streetViewControl={false}
            fullscreenControl={false}
            mapTypeControl={true}
            clickableIcons={false}
            onClick={handleMapClick}
            className="w-full h-full"
          >
            <PickerMapInner lat={lat} lng={lng} onApiStatusChange={setApiLoadingStatus} />
          </GoogleMap>
        </APIProvider>
      )}
      {isLoading && <GoogleMapLoadingOverlay message={t.map.googleMapsLoading} />}
      <GoogleMapErrorOverlay
        errorKind={runtimeError}
        t={t}
        compact
        onRetry={() => {
          setRuntimeError(null);
          setRetryNonce((n) => n + 1);
        }}
      />
    </div>
  );
};

export const LocationManagementView: React.FC<LocationManagementViewProps> = ({
  members,
  history,
  lang,
  t,
  onVerifyLocation,
}) => {
  const [tab, setTab] = useState<GpsStatus | 'all'>('invalid');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [districtId, setDistrictId] = useState(PHNOM_PENH_DISTRICTS[0].id);
  const [communeId, setCommuneId] = useState(PHNOM_PENH_DISTRICTS[0].communes[0].id);
  const [street, setStreet] = useState('');
  const [houseNo, setHouseNo] = useState('');
  const [latInput, setLatInput] = useState(String(PHNOM_PENH_CITY.center[0]));
  const [lngInput, setLngInput] = useState(String(PHNOM_PENH_CITY.center[1]));
  const [gpsStatus, setGpsStatus] = useState<GpsStatus>('verified');
  const [toast, setToast] = useState(false);

  const counts = useMemo(() => {
    const c = {all: members.length, verified: 0, unverified: 0, missing: 0, invalid: 0};
    for (const m of members) c[m.gpsStatus]++;
    return c;
  }, [members]);

  const queue = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members
      .filter((m) => {
        if (tab !== 'all' && m.gpsStatus !== tab) return false;
        if (q) {
          return (
            m.id.toLowerCase().includes(q) ||
            m.businessNameEn.toLowerCase().includes(q) ||
            m.businessNameKm.toLowerCase().includes(q) ||
            m.street.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .slice(0, 40);
  }, [members, tab, search]);

  const selectedMember = useMemo(
    () => members.find((m) => m.id === selectedId) ?? queue[0] ?? null,
    [members, selectedId, queue],
  );

  const availableCommunes = useMemo(
    () => DISTRICT_BY_ID[districtId]?.communes ?? [],
    [districtId],
  );

  useEffect(() => {
    if (!selectedMember) return;
    const dist = DISTRICT_BY_ID[selectedMember.districtId] ?? PHNOM_PENH_DISTRICTS[0];
    const com = COMMUNE_BY_ID[selectedMember.communeId] ?? dist.communes[0];
    const {minLat, maxLat, minLng, maxLng} = PHNOM_PENH_CITY.bounds;
    const safeLat =
      selectedMember.lat !== null &&
      selectedMember.lat >= minLat &&
      selectedMember.lat <= maxLat
        ? selectedMember.lat
        : com.lat;
    const safeLng =
      selectedMember.lng !== null &&
      selectedMember.lng >= minLng &&
      selectedMember.lng <= maxLng
        ? selectedMember.lng
        : com.lng;

    setDistrictId(dist.id);
    setCommuneId(com.id);
    setStreet(selectedMember.street);
    setHouseNo(selectedMember.houseNo);
    setLatInput(safeLat.toFixed(6));
    setLngInput(safeLng.toFixed(6));
    setGpsStatus(
      selectedMember.gpsStatus === 'missing' || selectedMember.gpsStatus === 'invalid'
        ? 'verified'
        : selectedMember.gpsStatus,
    );
  }, [selectedMember?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const numericLat = Number.isFinite(Number(latInput))
    ? Number(latInput)
    : PHNOM_PENH_CITY.center[0];
  const numericLng = Number.isFinite(Number(lngInput))
    ? Number(lngInput)
    : PHNOM_PENH_CITY.center[1];

  const previewAddr = useMemo(
    () => formatPhnomPenhAddress(houseNo, street, communeId, districtId),
    [houseNo, street, communeId, districtId],
  );

  const handleConfirm = () => {
    if (!selectedMember) return;
    const isMissing = gpsStatus === 'missing';
    onVerifyLocation({
      memberId: selectedMember.id,
      districtId,
      communeId,
      street: street.trim(),
      houseNo: houseNo.trim(),
      lat: isMissing ? null : numericLat,
      lng: isMissing ? null : numericLng,
      gpsStatus,
      addressEn: previewAddr.addressEn,
      addressKm: previewAddr.addressKm,
    });
    setToast(true);
    window.setTimeout(() => setToast(false), 2600);
  };

  const tabItems: Array<{id: GpsStatus | 'all'; label: string; count: number}> = [
    {id: 'all', label: t.locations.allRecords, count: counts.all},
    {id: 'verified', label: t.locations.verified, count: counts.verified},
    {id: 'unverified', label: t.locations.unverified, count: counts.unverified},
    {id: 'missing', label: t.locations.missing, count: counts.missing},
    {id: 'invalid', label: t.locations.invalid, count: counts.invalid},
  ];

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-[1600px] mx-auto">
      <div>
        <h1 className="text-xl sm:text-2xl font-semibold text-[#17365D] tracking-tight">
          {t.locations.title}
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B] mt-1">
          {t.locations.subtitle}
        </p>
      </div>

      {/* Status Queue Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E2E8F0] pb-3">
        {tabItems.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setSelectedId(null);
              }}
              className={`h-9 px-3.5 rounded-md text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer tabular-nums ${
                active
                  ? 'bg-[#17365D] text-white'
                  : 'bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#17365D]'
              }`}
            >
              <span>{item.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded text-[11px] ${
                  active ? 'bg-white/20 text-white' : 'bg-[#F3F5F8] text-[#64748B]'
                }`}
              >
                {item.count.toLocaleString()}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left Queue */}
        <div className="xl:col-span-5 bg-white border border-[#E2E8F0] rounded-lg overflow-hidden flex flex-col max-h-[680px]">
          <div className="p-3 border-b border-[#E2E8F0]">
            <div className="relative">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.header.searchPlaceholder}
                className="w-full h-9 pl-9 pr-3 text-xs bg-[#F3F5F8] border border-[#E2E8F0] rounded-md focus:outline-none focus:bg-white focus:border-[#17365D]"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto gov-scroll divide-y divide-[#E2E8F0]">
            {queue.map((m) => {
              const active = selectedMember?.id === m.id;
              const dist = DISTRICT_BY_ID[m.districtId];
              const com = COMMUNE_BY_ID[m.communeId];
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedId(m.id)}
                  className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                    active ? 'bg-[#17365D]/5' : 'hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#17365D] tabular-nums">
                      {m.id}
                    </span>
                    <GpsTag status={m.gpsStatus} t={t} />
                  </div>
                  <div className="text-xs font-semibold text-[#1F2937] mt-1 truncate">
                    {lang === 'km' ? m.businessNameKm : m.businessNameEn}
                  </div>
                  <div className="text-[11px] text-[#64748B] truncate mt-0.5">
                    {lang === 'km'
                      ? `${com?.nameKm ?? ''} · ខណ្ឌ${dist?.nameKm ?? ''}`
                      : `${com?.nameEn ?? ''}, ${dist?.nameEn ?? ''}`}
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-[#64748B]">
                    <CategoryTag category={m.category} lang={lang} />
                    <span className="font-mono tabular-nums">
                      {m.lat !== null && m.lng !== null
                        ? `${m.lat.toFixed(4)}, ${m.lng.toFixed(4)}`
                        : '—'}
                    </span>
                  </div>
                </button>
              );
            })}
            {queue.length === 0 && (
              <div className="py-12 text-center text-xs text-[#64748B]">
                {t.common.noResults}
              </div>
            )}
          </div>
        </div>

        {/* Right Structured Phnom Penh Location Editor */}
        <div className="xl:col-span-7 space-y-5">
          {selectedMember ? (
            <div className="bg-white border border-[#E2E8F0] rounded-lg p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-3">
                <div>
                  <div className="font-mono text-xs text-[#64748B] tabular-nums">
                    {selectedMember.id}
                  </div>
                  <h2 className="text-base font-semibold text-[#17365D]">
                    {lang === 'km'
                      ? selectedMember.businessNameKm
                      : selectedMember.businessNameEn}
                  </h2>
                </div>
                <GpsTag status={selectedMember.gpsStatus} t={t} />
              </div>

              <div className="text-xs text-[#64748B] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#17365D]" />
                {t.locations.clickMapHint}
              </div>

              <PickerMap
                lat={numericLat}
                lng={numericLng}
                lang={lang}
                t={t}
                onPick={(nextLat, nextLng) => {
                  setLatInput(String(nextLat));
                  setLngInput(String(nextLng));
                }}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="font-medium text-[#1F2937]">{t.common.district}</span>
                  <select
                    value={districtId}
                    onChange={(e) => {
                      const nextDist = DISTRICT_BY_ID[e.target.value];
                      if (!nextDist) return;
                      setDistrictId(nextDist.id);
                      const firstCom = nextDist.communes[0];
                      setCommuneId(firstCom.id);
                      setLatInput(firstCom.lat.toFixed(6));
                      setLngInput(firstCom.lng.toFixed(6));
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
                    onChange={(e) => {
                      const nextCom = COMMUNE_BY_ID[e.target.value];
                      setCommuneId(e.target.value);
                      if (nextCom) {
                        setLatInput(nextCom.lat.toFixed(6));
                        setLngInput(nextCom.lng.toFixed(6));
                      }
                    }}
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
                  <span className="font-medium text-[#1F2937]">{t.locations.latLabel}</span>
                  <input
                    value={latInput}
                    onChange={(e) => setLatInput(e.target.value)}
                    className="w-full h-9 px-3 font-mono border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#17365D]"
                  />
                </label>

                <label className="space-y-1">
                  <span className="font-medium text-[#1F2937]">{t.locations.lngLabel}</span>
                  <input
                    value={lngInput}
                    onChange={(e) => setLngInput(e.target.value)}
                    className="w-full h-9 px-3 font-mono border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#17365D]"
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

                <div className="sm:col-span-2 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] p-3 text-[11px] space-y-1">
                  <div className="font-semibold text-[#17365D]">
                    {t.common.address}
                  </div>
                  <div className="text-[#1F2937]">{previewAddr.addressEn}</div>
                  <div className="text-[#475569]">{previewAddr.addressKm}</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E2E8F0]">
                {toast ? (
                  <span className="text-xs font-medium text-emerald-700 inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    {t.locations.savedSuccess}
                  </span>
                ) : (
                  <span className="text-[11px] text-[#64748B]">
                    {t.map.demoCoordNote}
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleConfirm}
                  className="h-9 px-4 rounded-md bg-[#17365D] hover:bg-[#244B75] text-white text-xs font-medium cursor-pointer"
                >
                  {t.locations.confirmLocation}
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-[#E2E8F0] rounded-lg p-12 text-center text-sm text-[#64748B]">
              {t.locations.selectPartnerPrompt}
            </div>
          )}

          {/* Verification History Log */}
          <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E2E8F0] text-xs font-semibold text-[#17365D]">
              {t.locations.verificationHistory}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] text-[#64748B]">
                    <th className="py-2 px-4">{t.common.memberId}</th>
                    <th className="py-2 px-4">{t.common.businessName}</th>
                    <th className="py-2 px-4">{t.common.gpsStatus}</th>
                    <th className="py-2 px-4">{t.common.date}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {history.slice(0, 6).map((h) => (
                    <tr key={h.id}>
                      <td className="py-2 px-4 font-mono text-[#17365D] tabular-nums">
                        {h.memberId}
                      </td>
                      <td className="py-2 px-4 font-medium text-[#1F2937]">
                        {h.businessName}
                      </td>
                      <td className="py-2 px-4">
                        <GpsTag status={h.newStatus} t={t} />
                      </td>
                      <td className="py-2 px-4 font-mono text-[#64748B] tabular-nums whitespace-nowrap">
                        {h.timestamp}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
