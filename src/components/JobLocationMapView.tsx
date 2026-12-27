import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  APIProvider,
  APILoadingStatus,
  Map as GoogleMap,
  useApiLoadingStatus,
  useMap,
} from '@vis.gl/react-google-maps';
import {
  Award,
  Briefcase,
  Clock,
  Crosshair,
  MapPin,
  Minus,
  Navigation,
  Phone,
  Plus,
  Store,
  Tag,
  X,
} from 'lucide-react';
import {
  BUSINESS_CATEGORIES,
  CATEGORY_BY_ID,
  DISTRICT_BY_ID,
  PHNOM_PENH_DISTRICTS,
} from '../data/cambodiaLocations';
import {DISTRICT_BOUNDARY_BY_ID} from '../data/phnomPenhDistrictBoundaries';
import type {Translations} from '../data/i18n';
import type {BusinessCategoryId, Language, PartnerMember} from '../types/apmp';
import type {JobPost} from '../types/recruitment';
import {CategoryTag} from './CategoryBadge';
import {
  DistrictZonePolygonLayer,
  type DistrictZoneSummary,
  fitMapToDistrictBounds,
  GMP_ATTRIBUTION_IDS,
  GOOGLE_CLOUD_MAP_ID,
  GOOGLE_MAPS_API_KEY,
  GoogleMapErrorOverlay,
  GoogleMapLoadingOverlay,
  GoogleMapQuotaBanner,
  HAS_CLOUD_MAP_ID,
  isPartnerMarkerEligible,
  PARTNER_ONLY_MAP_STYLES,
  PartnerMapMarker,
  PP_CENTER,
  PP_ZOOM,
  useGmpRuntimeError,
  useMapViewportAndResize,
} from './googleMapsShared';
import type {SkillAssessment, TestCenter, TestSchedule} from '../types/skillTest';
import {
  DemoDataBadge,
  EMPLOYMENT_TYPE_LABELS,
  formatSalaryRange,
  pickLang,
} from './RecruitmentBadges';

type UnifiedMapLayer = 'all_partners' | 'hiring' | 'jobs' | 'test_centers';

interface JobLocationMapViewProps {
  members: PartnerMember[];
  jobs: JobPost[];
  testCenters?: TestCenter[];
  skillAssessments?: SkillAssessment[];
  testSchedules?: TestSchedule[];
  lang: Language;
  t: Translations;
  selectedDistrictId?: string | null;
  onSelectDistrictId?: (id: string | null) => void;
  onOpenJob?: (job: JobPost) => void;
  onBookTestAtCenter?: (center: TestCenter) => void;
  compact?: boolean;
  userLocation?: {lat: number; lng: number} | null;
  onRequestUserLocation?: () => void;
  locationNotice?: string;
}

interface ShopVacancyGroup {
  partner: PartnerMember;
  jobs: JobPost[];
  totalVacancies: number;
}

interface JobMapBridgeProps {
  wrapperRef: React.RefObject<HTMLDivElement | null>;
  mapInstanceRef: React.MutableRefObject<google.maps.Map | null>;
  districtSummaries: DistrictZoneSummary[];
  shopGroups: ShopVacancyGroup[];
  allPartnerPins: PartnerMember[];
  testCenters: TestCenter[];
  activeLayer: UnifiedMapLayer;
  selectedDistrictId: string | null;
  selectedShopId: string | null;
  selectedCenterId: string | null;
  showZoneLabels: boolean;
  userLocation?: {lat: number; lng: number} | null;
  lang: Language;
  t: Translations;
  onSelectDistrict: (id: string) => void;
  onSelectShop: (group: ShopVacancyGroup) => void;
  onSelectCenter: (center: TestCenter) => void;
  onZoomChange: (zoom: number) => void;
  onApiStatusChange: (status: APILoadingStatus) => void;
}

const JobMapBridge: React.FC<JobMapBridgeProps> = ({
  wrapperRef,
  mapInstanceRef,
  districtSummaries,
  shopGroups,
  allPartnerPins,
  testCenters,
  activeLayer,
  selectedDistrictId,
  selectedShopId,
  selectedCenterId,
  showZoneLabels,
  userLocation,
  lang,
  t,
  onSelectDistrict,
  onSelectShop,
  onSelectCenter,
  onZoomChange,
  onApiStatusChange,
}) => {
  const apiStatus = useApiLoadingStatus();
  const map = useMap();

  useEffect(() => {
    onApiStatusChange(apiStatus);
  }, [apiStatus, onApiStatusChange]);

  const viewport = useMapViewportAndResize(wrapperRef, PP_ZOOM, mapInstanceRef);

  useEffect(() => {
    onZoomChange(viewport.zoom);
  }, [viewport.zoom, onZoomChange]);

  useEffect(() => {
    if (map && userLocation) {
      map.panTo(userLocation);
      map.setZoom(14);
    }
  }, [map, userLocation]);

  const showShopPins = Boolean(selectedDistrictId) || viewport.zoom >= 13;

  return (
    <>
      <DistrictZonePolygonLayer
        summaries={districtSummaries}
        selectedDistrictId={selectedDistrictId}
        zoom={viewport.zoom}
        lang={lang}
        t={t}
        showLabels={showZoneLabels}
        onSelectDistrict={onSelectDistrict}
        compactLabels
      />

      {/* Partner-only dots when All Partners layer selected at zoomed-in level */}
      {activeLayer === 'all_partners' &&
        showShopPins &&
        allPartnerPins.map((p) => (
          <PartnerMapMarker
            key={`all-p-${p.id}`}
            position={{lat: p.lat as number, lng: p.lng as number}}
            zIndex={150}
            title={p.businessNameEn}
          >
            <div
              className="w-3 h-3 rounded-full border-2 border-white shadow"
              style={{backgroundColor: CATEGORY_BY_ID[p.category]?.color ?? '#17365D'}}
            />
          </PartnerMapMarker>
        ))}

      {/* Teal / white job location & hiring partner markers */}
      {(activeLayer === 'jobs' || activeLayer === 'hiring') &&
        showShopPins &&
        shopGroups.map((group) => {
          const {partner, totalVacancies} = group;
          const isSelected = selectedShopId === partner.id;
          return (
            <PartnerMapMarker
              key={`job-shop-${partner.id}`}
              position={{lat: partner.lat as number, lng: partner.lng as number}}
              zIndex={isSelected ? 600 : 220 + Math.min(totalVacancies, 50)}
              onClick={() => onSelectShop(group)}
              title={`${partner.businessNameEn} · ${totalVacancies} vacancies`}
            >
              <button
                type="button"
                className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold shadow-md cursor-pointer transition-transform hover:scale-110 tabular-nums whitespace-nowrap ${
                  activeLayer === 'jobs'
                    ? 'bg-[#0D8A7E] text-white border-2 border-white'
                    : 'bg-white text-[#0D8A7E] border-2 border-[#0D8A7E]'
                } ${isSelected ? 'ring-2 ring-[#EAB85E] scale-110' : ''}`}
              >
                {activeLayer === 'jobs' ? (
                  <Briefcase className="w-2.5 h-2.5 shrink-0" />
                ) : (
                  <Store className="w-2.5 h-2.5 shrink-0" />
                )}
                <span>{totalVacancies}</span>
              </button>
            </PartnerMapMarker>
          );
        })}

      {/* Amber Test Center Markers with Award icon (always visible on test_centers layer) */}
      {(activeLayer === 'test_centers' || activeLayer === 'all_partners') &&
        testCenters
          .filter((tc) => tc.active)
          .map((tc) => {
            const isSelected = selectedCenterId === tc.id;
            return (
              <PartnerMapMarker
                key={`tc-pin-${tc.id}`}
                position={{lat: tc.lat, lng: tc.lng}}
                zIndex={isSelected ? 700 : 350}
                onClick={() => onSelectCenter(tc)}
                title={tc.nameEn}
              >
                <button
                  type="button"
                  className={`flex items-center gap-1 px-2 py-1 rounded-full bg-[#EAB85E] text-[#17365D] border-2 border-white text-[10.5px] font-bold shadow-lg cursor-pointer transition-transform hover:scale-110 whitespace-nowrap ${
                    isSelected ? 'ring-2 ring-[#0D8A7E] scale-110' : ''
                  }`}
                >
                  <Award className="w-3 h-3 shrink-0" />
                  <span>{tc.branchCode}</span>
                </button>
              </PartnerMapMarker>
            );
          })}

      {/* Private local browser location marker (never sent or exposed to shops) */}
      {userLocation && (
        <PartnerMapMarker
          position={userLocation}
          zIndex={500}
          title={lang === 'km' ? 'ទីតាំងបច្ចុប្បន្នរបស់អ្នក (ឯកជន)' : 'Your location (private)'}
        >
          <div className="w-4 h-4 rounded-full bg-[#3277D5] border-2 border-white shadow-lg ring-4 ring-[#3277D5]/30" />
        </PartnerMapMarker>
      )}
    </>
  );
};

export const JobLocationMapView: React.FC<JobLocationMapViewProps> = ({
  members,
  jobs,
  testCenters = [],
  skillAssessments = [],
  testSchedules = [],
  lang,
  t,
  selectedDistrictId: externalDistrictId,
  onSelectDistrictId,
  onOpenJob,
  onBookTestAtCenter,
  compact = false,
  userLocation,
  onRequestUserLocation,
  locationNotice,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);

  const [localDistrictId, setLocalDistrictId] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<BusinessCategoryId | 'all'>('all');
  const [activeLayer, setActiveLayer] = useState<UnifiedMapLayer>('jobs');
  const [showZoneLabels, setShowZoneLabels] = useState(true);
  const [selectedShop, setSelectedShop] = useState<ShopVacancyGroup | null>(null);
  const [selectedCenter, setSelectedCenter] = useState<TestCenter | null>(null);
  const [currentZoom, setCurrentZoom] = useState(PP_ZOOM);
  const [mapRetryNonce, setMapRetryNonce] = useState(0);

  const [apiLoadingStatus, setApiLoadingStatus] = useState<APILoadingStatus>(
    APILoadingStatus.NOT_LOADED,
  );
  const [runtimeError, setRuntimeError] = useGmpRuntimeError();

  useEffect(() => {
    if (apiLoadingStatus === APILoadingStatus.FAILED) {
      setRuntimeError((prev) => prev ?? 'load');
    } else if (apiLoadingStatus === APILoadingStatus.AUTH_FAILURE) {
      setRuntimeError('auth');
    }
  }, [apiLoadingStatus, setRuntimeError]);

  const effectiveDistrictId =
    externalDistrictId !== undefined ? externalDistrictId : localDistrictId;

  const setDistrictSelection = useCallback(
    (id: string | null) => {
      const normalized = !id || id === 'all' ? null : id;
      if (onSelectDistrictId) onSelectDistrictId(normalized);
      else setLocalDistrictId(normalized);
    },
    [onSelectDistrictId],
  );

  const memberById = useMemo(() => {
    const map: Record<string, PartnerMember> = {};
    for (const m of members) map[m.id] = m;
    return map;
  }, [members]);

  // Only published jobs belonging to officially registered, eligible partner shops
  const publishedEligibleJobs = useMemo(() => {
    return jobs.filter((job) => {
      if (job.status !== 'published') return false;
      const partner = memberById[job.partnerId];
      if (!partner || !isPartnerMarkerEligible(partner)) return false;
      if (categoryFilter !== 'all' && partner.category !== categoryFilter) return false;
      return true;
    });
  }, [jobs, memberById, categoryFilter]);

  // Compute authoritative 14-district VACANCY totals (strictly from published job posts)
  const districtSummaries = useMemo<DistrictZoneSummary[]>(() => {
    const agg: Record<string, DistrictZoneSummary> = {};
    for (const district of PHNOM_PENH_DISTRICTS) {
      const boundary = DISTRICT_BOUNDARY_BY_ID[district.id];
      if (!boundary) continue;
      agg[district.id] = {
        district,
        boundary,
        total: 0, // Active vacancy count (sum of remaining openings)
        active: 0, // Published job post count
        gpsVerified: 0,
        categoriesCount: 0,
        byCategory: {restaurant: 0, cafe: 0, ktv: 0, pub: 0, club: 0, shop: 0},
      };
    }

    for (const job of publishedEligibleJobs) {
      const s = agg[job.districtId];
      if (!s) continue;
      const openSlots = Math.max(0, job.staffRequired - job.hiredCount);
      s.total += openSlots;
      s.active += 1;
      s.byCategory[job.businessCategory] += openSlots;
    }

    return PHNOM_PENH_DISTRICTS.map((d) => {
      const s = agg[d.id];
      if (!s) return null;
      s.categoriesCount = BUSINESS_CATEGORIES.filter((c) => s.byCategory[c.id] > 0).length;
      return s;
    }).filter((s): s is DistrictZoneSummary => s !== null);
  }, [publishedEligibleJobs]);

  const filteredDistrictJobs = useMemo(() => {
    if (!effectiveDistrictId) return publishedEligibleJobs;
    return publishedEligibleJobs.filter((j) => j.districtId === effectiveDistrictId);
  }, [publishedEligibleJobs, effectiveDistrictId]);

  const shopGroups = useMemo<ShopVacancyGroup[]>(() => {
    const byShop: Record<string, ShopVacancyGroup> = {};
    for (const job of filteredDistrictJobs) {
      const partner = memberById[job.partnerId];
      if (!partner) continue;
      if (!byShop[partner.id]) {
        byShop[partner.id] = {partner, jobs: [], totalVacancies: 0};
      }
      byShop[partner.id].jobs.push(job);
      byShop[partner.id].totalVacancies += Math.max(0, job.staffRequired - job.hiredCount);
    }
    return Object.values(byShop);
  }, [filteredDistrictJobs, memberById]);

  const allPartnerPins = useMemo(
    () =>
      members
        .filter((m) => {
          if (!isPartnerMarkerEligible(m)) return false;
          if (effectiveDistrictId && m.districtId !== effectiveDistrictId) return false;
          if (categoryFilter !== 'all' && m.category !== categoryFilter) return false;
          return true;
        })
        .slice(0, 120),
    [members, effectiveDistrictId, categoryFilter],
  );

  const totalOpenVacancies = useMemo(
    () =>
      filteredDistrictJobs.reduce(
        (sum, j) => sum + Math.max(0, j.staffRequired - j.hiredCount),
        0,
      ),
    [filteredDistrictJobs],
  );

  const handleSelectDistrict = useCallback(
    (districtId: string) => {
      const normalized = !districtId || districtId === 'all' ? null : districtId;
      setDistrictSelection(normalized);
      setSelectedShop(null);
      fitMapToDistrictBounds(mapInstanceRef.current, normalized, PP_ZOOM, 36);
    },
    [setDistrictSelection],
  );

  const selectedDistrictObj = effectiveDistrictId
    ? DISTRICT_BY_ID[effectiveDistrictId] ?? null
    : null;

  const isMapLoading =
    Boolean(GOOGLE_MAPS_API_KEY) &&
    !runtimeError &&
    apiLoadingStatus !== APILoadingStatus.LOADED &&
    apiLoadingStatus !== APILoadingStatus.FAILED &&
    apiLoadingStatus !== APILoadingStatus.AUTH_FAILURE;

  const mapTranslations = useMemo<Translations>(
    () => ({
      ...t,
      map: {
        ...t.map,
        partnersShort: lang === 'km' ? 'មុខតំណែង' : 'Vacancies',
      },
    }),
    [t, lang],
  );

  return (
    <div
      className={`flex flex-col bg-white border border-[#E2E8F0] rounded-lg overflow-hidden ${
        compact ? 'h-[520px]' : 'h-[calc(100vh-11rem)] min-h-[540px]'
      }`}
    >
      {/* Map Header */}
      <div className="px-4 py-3 border-b border-[#E2E8F0] bg-white flex flex-wrap items-center justify-between gap-2.5 shrink-0">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <MapPin className="w-4 h-4 text-[#C6A15B] shrink-0" />
            <h2 className="text-sm font-semibold text-[#17365D]">
              {lang === 'km' ? 'ផែនទីទីតាំងការងារ រាជធានីភ្នំពេញ' : 'Phnom Penh Job Location Map'}
            </h2>
            <DemoDataBadge lang={lang} />
            {selectedDistrictObj && (
              <span className="px-2 py-0.5 rounded bg-[#17365D] text-white border border-[#C6A15B] text-[11px] font-medium inline-flex items-center gap-1.5">
                {lang === 'km' ? selectedDistrictObj.nameKm : selectedDistrictObj.nameEn}
                <button
                  type="button"
                  onClick={() => handleSelectDistrict('all')}
                  aria-label="Clear district"
                  className="hover:text-[#E5C98B] cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>
          <p className="text-[11px] text-[#64748B] mt-0.5 tabular-nums">
            {lang === 'km'
              ? `បង្ហាញតែហាងដៃគូផ្លូវការ · ${totalOpenVacancies} មុខតំណែងទំនេរ · ${shopGroups.length} ហាង · ${t.map.zoneClickHint}`
              : `Registered partners only · ${totalOpenVacancies} open vacancies · ${shopGroups.length} hiring shops · Z${currentZoom}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value as BusinessCategoryId | 'all');
              setSelectedShop(null);
            }}
            className="h-8 px-2.5 text-xs bg-[#F3F5F8] border border-[#E2E8F0] rounded-md text-[#1F2937] focus:outline-none focus:border-[#17365D]"
          >
            <option value="all">{t.map.allCategories}</option>
            {BUSINESS_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {lang === 'km' ? c.nameKm : c.nameEn}
              </option>
            ))}
          </select>

          <select
            value={effectiveDistrictId ?? 'all'}
            onChange={(e) => handleSelectDistrict(e.target.value)}
            className="h-8 px-2.5 text-xs bg-[#F3F5F8] border border-[#E2E8F0] rounded-md text-[#1F2937] focus:outline-none focus:border-[#17365D]"
          >
            <option value="all">{t.map.allDistricts}</option>
            {PHNOM_PENH_DISTRICTS.map((d) => {
              const count = districtSummaries.find((s) => s.district.id === d.id)?.total ?? 0;
              return (
                <option key={d.id} value={d.id}>
                  {lang === 'km' ? d.nameKm : d.nameEn} ({count})
                </option>
              );
            })}
          </select>

          {onRequestUserLocation && (
            <button
              type="button"
              onClick={onRequestUserLocation}
              className="h-8 px-2.5 rounded-md border border-[#17365D] text-[#17365D] hover:bg-[#17365D] hover:text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Navigation className="w-3.5 h-3.5" />
              {lang === 'km' ? 'នៅជិតខ្ញុំ' : 'Near Me'}
            </button>
          )}
        </div>
      </div>

      {locationNotice && (
        <div className="px-4 py-1.5 bg-blue-50 border-b border-blue-200 text-[11px] text-blue-900">
          {locationNotice}
        </div>
      )}

      {/* Map Viewport */}
      <div ref={wrapperRef} className="relative flex-1 min-h-0 bg-[#E5EAF0] overflow-hidden">
        {/* Floating Glassmorphic Layer Controls */}
        {!runtimeError && (
          <div className="absolute top-3 left-3 right-14 z-20 pointer-events-none">
            <div className="pointer-events-auto inline-flex max-w-full items-center gap-1.5 overflow-x-auto scrollbar-hide rounded-2xl bg-white/90 backdrop-blur-md shadow-md border border-[#E6EBF0] p-1.5">
              {(
                [
                  {id: 'all_partners', en: 'All Partners', km: 'ដៃគូទាំងអស់', zh: '全部商户'},
                  {id: 'hiring', en: 'Partners Hiring', km: 'កំពុងជ្រើសរើស', zh: '正在招聘'},
                  {id: 'jobs', en: 'Job Locations', km: 'ទីតាំងការងារ', zh: '职位地点'},
                  {id: 'test_centers', en: 'Test Center Locations', km: 'មជ្ឈមណ្ឌលប្រឡង', zh: '考评中心'},
                ] as const
              ).map((layer) => (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => {
                    setActiveLayer(layer.id);
                    setSelectedShop(null);
                    setSelectedCenter(null);
                  }}
                  className={`h-7 px-3 rounded-xl text-[11px] font-semibold whitespace-nowrap cursor-pointer transition-colors inline-flex items-center gap-1.5 border ${
                    activeLayer === layer.id
                      ? layer.id === 'test_centers'
                        ? 'bg-[#EAB85E] text-[#134052] border-[#EAB85E]'
                        : 'bg-[#0D8A7E] text-white border-[#0D8A7E] shadow-sm'
                      : 'bg-white/80 border-[#E6EBF0] text-[#475569] hover:border-[#0D8A7E]'
                  }`}
                >
                  {layer.id === 'test_centers' && <Award className="w-3 h-3" />}
                  {pickLang(lang, layer.en, layer.km, layer.zh)}
                  {layer.id === 'test_centers' && (
                    <span className="font-mono text-[10px] opacity-80">({testCenters.filter((c) => c.active).length})</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
        {GOOGLE_MAPS_API_KEY && runtimeError !== 'missing' && (
          <APIProvider
            key={`job-gmp-${lang}-${mapRetryNonce}`}
            apiKey={GOOGLE_MAPS_API_KEY}
            language={lang === 'km' ? 'km' : lang === 'zh' ? 'zh-CN' : 'en'}
            region="KH"
          >
            <GoogleMap
              {...(HAS_CLOUD_MAP_ID
                ? {mapId: GOOGLE_CLOUD_MAP_ID}
                : {styles: PARTNER_ONLY_MAP_STYLES})}
              internalUsageAttributionIds={GMP_ATTRIBUTION_IDS}
              defaultCenter={PP_CENTER}
              defaultZoom={PP_ZOOM}
              minZoom={10}
              maxZoom={20}
              gestureHandling="greedy"
              disableDefaultUI={true}
              clickableIcons={false}
              onClick={() => {
                setSelectedShop(null);
                setSelectedCenter(null);
              }}
              className="w-full h-full"
            >
              <JobMapBridge
                wrapperRef={wrapperRef}
                mapInstanceRef={mapInstanceRef}
                districtSummaries={districtSummaries}
                shopGroups={shopGroups}
                allPartnerPins={allPartnerPins}
                testCenters={testCenters}
                activeLayer={activeLayer}
                selectedDistrictId={effectiveDistrictId}
                selectedShopId={selectedShop?.partner.id ?? null}
                selectedCenterId={selectedCenter?.id ?? null}
                showZoneLabels={showZoneLabels}
                userLocation={userLocation}
                lang={lang}
                t={mapTranslations}
                onSelectDistrict={handleSelectDistrict}
                onSelectShop={(g) => {
                  setSelectedCenter(null);
                  setSelectedShop(g);
                }}
                onSelectCenter={(c) => {
                  setSelectedShop(null);
                  setSelectedCenter(c);
                }}
                onZoomChange={setCurrentZoom}
                onApiStatusChange={setApiLoadingStatus}
              />
            </GoogleMap>
          </APIProvider>
        )}

        {isMapLoading && !runtimeError && (
          <GoogleMapLoadingOverlay message={t.map.googleMapsLoading} />
        )}
        {runtimeError === 'quota' && <GoogleMapQuotaBanner t={t} />}
        <GoogleMapErrorOverlay
          errorKind={runtimeError}
          t={t}
          compact={compact}
          onRetry={() => {
            setRuntimeError(null);
            setMapRetryNonce((n) => n + 1);
          }}
        />

        {/* Right Controls */}
        {!runtimeError && (
          <div className="absolute top-3 right-3 z-20 flex flex-col gap-1.5">
            <div className="bg-white border border-[#E2E8F0] rounded-md shadow-md overflow-hidden flex flex-col">
              <button
                type="button"
                onClick={() =>
                  mapInstanceRef.current?.setZoom(
                    Math.min(20, (mapInstanceRef.current.getZoom() ?? PP_ZOOM) + 1),
                  )
                }
                aria-label={t.map.zoomIn}
                className="w-8 h-8 flex items-center justify-center text-[#1F2937] hover:bg-[#F3F5F8] border-b border-[#E2E8F0] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  mapInstanceRef.current?.setZoom(
                    Math.max(10, (mapInstanceRef.current.getZoom() ?? PP_ZOOM) - 1),
                  )
                }
                aria-label={t.map.zoomOut}
                className="w-8 h-8 flex items-center justify-center text-[#1F2937] hover:bg-[#F3F5F8] cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={() =>
                fitMapToDistrictBounds(mapInstanceRef.current, effectiveDistrictId, PP_ZOOM, 36)
              }
              aria-label={t.map.resetMapView}
              className="w-8 h-8 rounded-md bg-white border border-[#E2E8F0] shadow-md flex items-center justify-center text-[#1F2937] hover:bg-[#F3F5F8] cursor-pointer"
            >
              <Crosshair className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setShowZoneLabels((v) => !v)}
              title={t.map.showZoneLabels}
              className={`w-8 h-8 rounded-md border shadow-md flex items-center justify-center cursor-pointer ${
                showZoneLabels
                  ? 'bg-[#17365D] border-[#17365D] text-white'
                  : 'bg-white border-[#E2E8F0] text-[#1F2937]'
              }`}
            >
              <Tag className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Active Job Posts Popup for Clicked Shop */}
        {selectedShop && !runtimeError && (
          <div className="absolute bottom-3 left-3 z-30 w-[330px] max-w-[calc(100%-1.5rem)] bg-white border border-[#E2E8F0] rounded-lg shadow-2xl overflow-hidden">
            <div className="px-3.5 py-2.5 bg-[#17365D] border-b-2 border-[#C6A15B] text-white flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[10px] font-mono text-[#E5C98B]">
                  {selectedShop.partner.id}
                </div>
                <div className="text-sm font-semibold truncate">
                  {lang === 'km'
                    ? selectedShop.partner.businessNameKm
                    : selectedShop.partner.businessNameEn}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedShop(null)}
                aria-label={t.common.close}
                className="p-0.5 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 space-y-2.5 max-h-[260px] overflow-y-auto gov-scroll">
              <div className="flex items-center justify-between text-xs">
                <CategoryTag category={selectedShop.partner.category} lang={lang} />
                <span className="text-[#64748B] font-medium tabular-nums">
                  {selectedShop.totalVacancies}{' '}
                  {lang === 'km' ? 'មុខតំណែងទំនេរ' : 'openings'}
                </span>
              </div>
              <div className="divide-y divide-[#E2E8F0] border-t border-[#E2E8F0]">
                {selectedShop.jobs.map((job) => (
                  <div key={job.id} className="py-2.5 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-semibold text-[#17365D]">
                        {lang === 'km' ? job.titleKm : job.titleEn}
                      </span>
                      <span className="text-[10.5px] font-semibold text-emerald-700 whitespace-nowrap tabular-nums">
                        {formatSalaryRange(job.salaryMin, job.salaryMax, job.salaryType, lang)}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#64748B] flex items-center justify-between gap-2">
                      <span>
                        {lang === 'km'
                          ? EMPLOYMENT_TYPE_LABELS[job.employmentType].km
                          : EMPLOYMENT_TYPE_LABELS[job.employmentType].en}
                      </span>
                      <span>
                        {lang === 'km' ? 'ត្រូវការ' : 'Open'}:{' '}
                        {Math.max(0, job.staffRequired - job.hiredCount)}
                      </span>
                    </div>
                    {onOpenJob && (
                      <button
                        type="button"
                        onClick={() => onOpenJob(job)}
                        className="mt-1 h-7 px-2.5 rounded bg-[#17365D] hover:bg-[#244B75] text-white text-[11px] font-medium cursor-pointer"
                      >
                        {lang === 'km' ? 'មើលព័ត៌មាន & ដាក់ពាក្យ' : 'View Details'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Test Center Marker Popup */}
        {selectedCenter && !runtimeError && (
          <div className="absolute bottom-3 left-3 z-30 w-[340px] max-w-[calc(100%-1.5rem)] bg-white border border-[#EAB85E] rounded-[20px] shadow-2xl overflow-hidden text-xs">
            <div className="px-4 py-3 bg-[#17365D] border-b-4 border-[#EAB85E] text-white flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[10.5px] font-mono text-[#F7E5BA]">
                  <Award className="w-3.5 h-3.5 text-[#EAB85E]" />
                  {selectedCenter.branchCode} · Skill Test Center
                </div>
                <div className="text-sm font-semibold leading-snug mt-0.5">
                  {pickLang(lang, selectedCenter.nameEn, selectedCenter.nameKm, selectedCenter.nameZh)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCenter(null)}
                aria-label={t.common.close}
                className="p-0.5 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3.5 space-y-2.5 max-h-[280px] overflow-y-auto gov-scroll">
              <p className="text-[#475569]">
                {pickLang(lang, selectedCenter.addressEn, selectedCenter.addressKm, selectedCenter.addressZh)}
              </p>
              <div className="grid grid-cols-1 gap-1 text-[11px] text-[#475569] bg-[#F8FAFB] rounded-xl p-2.5 border border-[#E6ECEF]">
                <div className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#0D8A7E]" />
                  {selectedCenter.openingHours} ({selectedCenter.availableDays.join(', ')})
                </div>
                <div className="inline-flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#0D8A7E]" />
                  {selectedCenter.phone}
                </div>
              </div>
              <div>
                <div className="text-[10.5px] font-semibold text-[#64748B] mb-1">
                  {pickLang(lang, 'Supported Skill Tests', 'ជំនាញដែលអាចប្រឡងបាន', '支持测评项目')}
                </div>
                <div className="flex flex-wrap gap-1">
                  {selectedCenter.supportedAssessmentIds.map((aid) => {
                    const a = skillAssessments.find((x) => x.id === aid);
                    return (
                      <span
                        key={aid}
                        className="px-2 py-0.5 rounded-full bg-[#EAB85E]/20 text-[#7A5D23] text-[10.5px] font-semibold"
                      >
                        {a ? pickLang(lang, a.nameEn, a.nameKm, a.nameZh) : aid}
                      </span>
                    );
                  })}
                </div>
              </div>
              <div>
                <div className="text-[10.5px] font-semibold text-[#64748B] mb-1">
                  {pickLang(lang, 'Next Available Slots', 'ម៉ោងទំនេរឆាប់ៗ', '近期可约时段')}
                </div>
                <div className="space-y-1">
                  {testSchedules
                    .filter((s) => s.centerId === selectedCenter.id && s.bookedCount < s.capacity)
                    .slice(0, 3)
                    .map((s) => (
                      <div key={s.id} className="flex justify-between text-[11px] bg-[#F8FAFB] px-2 py-1 rounded-lg border border-[#E2E8F0]">
                        <span className="font-mono">{s.date} · {s.startTime}–{s.endTime}</span>
                        <span className="font-semibold text-[#0D8A7E]">{s.capacity - s.bookedCount} left</span>
                      </div>
                    ))}
                </div>
              </div>
              {onBookTestAtCenter && (
                <button
                  type="button"
                  onClick={() => onBookTestAtCenter(selectedCenter)}
                  className="w-full h-9 rounded-xl bg-[#0D8A7E] hover:bg-[#0A6F65] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5 text-[#EAB85E]" />
                  {pickLang(lang, 'Book Test at This Branch', 'កក់ប្រឡងនៅសាខានេះ', '在此中心预约考评')}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer Attribution */}
      <div className="px-4 py-1.5 bg-[#F8FAFC] border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-[#64748B] shrink-0">
        <span>{t.map.partnerOnlyBadge}</span>
        <span>{t.map.boundaryAttribution}</span>
      </div>
    </div>
  );
};
