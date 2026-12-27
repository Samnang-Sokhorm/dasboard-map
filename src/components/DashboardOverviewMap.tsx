import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  APIProvider,
  APILoadingStatus,
  Map as GoogleMap,
  useApiLoadingStatus,
  useMap,
} from '@vis.gl/react-google-maps';
import Supercluster from 'supercluster';
import {
  ArrowRight,
  Crosshair,
  Minus,
  Plus,
  RotateCcw,
  Tag,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  BUSINESS_CATEGORIES,
  CATEGORY_BY_ID,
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
import {
  ClusterCountBubble,
  computeDistrictZoneSummaries,
  DistrictZonePolygonLayer,
  type DistrictZoneSummary,
  fitMapToDistrictBounds,
  formatCompactCount,
  GMP_ATTRIBUTION_IDS,
  GOOGLE_CLOUD_MAP_ID,
  GOOGLE_MAPS_API_KEY,
  GoogleMapErrorOverlay,
  GoogleMapLoadingOverlay,
  GoogleMapQuotaBanner,
  HAS_CLOUD_MAP_ID,
  isPartnerMarkerEligible,
  isRegisteredEligiblePartner,
  PARTNER_ONLY_MAP_STYLES,
  PartnerMapMarker,
  PartnerPinDot,
  PP_CENTER,
  SelectedDistrictSummaryPanel,
  useGmpRuntimeError,
  useMapViewportAndResize,
} from './googleMapsShared';

interface DashboardOverviewMapProps {
  members: PartnerMember[];
  lang: Language;
  t: Translations;
  selectedDistrictId?: string | null;
  onSelectDistrictId?: (id: string | null) => void;
  onOpenFullMap: () => void;
  onSelectMemberProfile: (member: PartnerMember) => void;
}

const INITIAL_DASHBOARD_ZOOM = 11;

interface MemberPointProps {
  memberId: string;
  category: BusinessCategoryId;
}

type PopupState =
  | {
      kind: 'categoryCluster';
      category: BusinessCategoryId;
      count: number;
      lat: number;
      lng: number;
      expansionZoom: number;
      clusterId: number;
    }
  | {kind: 'business'; member: PartnerMember}
  | null;

interface DashboardMapBridgeProps {
  wrapperRef: React.RefObject<HTMLDivElement | null>;
  mapInstanceRef: React.MutableRefObject<google.maps.Map | null>;
  districtSummaries: DistrictZoneSummary[];
  categoryIndices: Record<BusinessCategoryId, Supercluster<MemberPointProps>>;
  individualIndex: Supercluster<MemberPointProps>;
  memberById: Record<string, PartnerMember>;
  selectedDistrictId: string | null;
  showZoneLabels: boolean;
  popup: PopupState;
  lang: Language;
  t: Translations;
  onSelectDistrict: (districtId: string) => void;
  onSetPopup: (popup: PopupState) => void;
  onZoomChange: (zoom: number) => void;
  onApiStatusChange: (status: APILoadingStatus) => void;
}

const DashboardMapBridge: React.FC<DashboardMapBridgeProps> = ({
  wrapperRef,
  mapInstanceRef,
  districtSummaries,
  categoryIndices,
  individualIndex,
  memberById,
  selectedDistrictId,
  showZoneLabels,
  popup,
  lang,
  t,
  onSelectDistrict,
  onSetPopup,
  onZoomChange,
  onApiStatusChange,
}) => {
  const map = useMap();
  const apiStatus = useApiLoadingStatus();
  const apiStatusRef = useRef(onApiStatusChange);
  const zoomChangeRef = useRef(onZoomChange);

  useEffect(() => {
    apiStatusRef.current = onApiStatusChange;
  }, [onApiStatusChange]);

  useEffect(() => {
    zoomChangeRef.current = onZoomChange;
  }, [onZoomChange]);

  useEffect(() => {
    apiStatusRef.current(apiStatus);
  }, [apiStatus]);

  const viewport = useMapViewportAndResize(
    wrapperRef,
    INITIAL_DASHBOARD_ZOOM,
    mapInstanceRef,
  );

  useEffect(() => {
    zoomChangeRef.current(viewport.zoom);
  }, [viewport.zoom]);

  const hasSelection = Boolean(selectedDistrictId);

  // Level 2: Category-level geographic clusters (Zoom 13–15, or when a district is selected)
  const level2Features = useMemo(() => {
    const showL2 =
      (viewport.zoom >= 13 && viewport.zoom <= 15) ||
      (hasSelection && viewport.zoom < 13);
    if (!showL2) return [];
    const items: Array<{
      key: string;
      category: BusinessCategoryId;
      lat: number;
      lng: number;
      count: number;
      isCluster: boolean;
      clusterId: number;
      memberId?: string;
    }> = [];

    for (const cat of BUSINESS_CATEGORIES) {
      const idx = categoryIndices[cat.id];
      const results = idx.getClusters(viewport.bbox, viewport.zoom);
      for (const f of results) {
        const [lng, lat] = f.geometry.coordinates;
        const props = f.properties as
          | {cluster: true; cluster_id: number; point_count: number}
          | (MemberPointProps & {cluster?: false});
        if ('cluster' in props && props.cluster) {
          items.push({
            key: `l2-${cat.id}-c-${props.cluster_id}`,
            category: cat.id,
            lat,
            lng,
            count: props.point_count,
            isCluster: true,
            clusterId: props.cluster_id,
          });
        } else {
          items.push({
            key: `l2-${cat.id}-p-${(props as MemberPointProps).memberId}`,
            category: cat.id,
            lat,
            lng,
            count: 1,
            isCluster: false,
            clusterId: -1,
            memberId: (props as MemberPointProps).memberId,
          });
        }
      }
    }
    return items;
  }, [categoryIndices, viewport.bbox, viewport.zoom, hasSelection]);

  // Level 3: Individual business pins (Zoom 16+)
  const level3Features = useMemo(() => {
    if (viewport.zoom < 16) return [];
    return individualIndex.getClusters(viewport.bbox, viewport.zoom);
  }, [individualIndex, viewport.bbox, viewport.zoom]);

  const handleIndividualClusterClick = useCallback(
    (clusterId: number, lat: number, lng: number) => {
      if (!map) return;
      const exp = Math.min(individualIndex.getClusterExpansionZoom(clusterId), 20);
      map.panTo({lat, lng});
      map.setZoom(Math.max(exp, viewport.zoom + 1));
    },
    [individualIndex, map, viewport.zoom],
  );

  return (
    <>
      {/* Real 14-District OSM Boundary Polygon Zones + Floating Labels */}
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

      {/* LEVEL 2: District / Category Overview (Zoom 13–15, or inside selected district) */}
      {((viewport.zoom >= 13 && viewport.zoom <= 15) ||
        (hasSelection && viewport.zoom < 13)) &&
        level2Features.map((item) => {
          const catMeta = CATEGORY_BY_ID[item.category];
          const color = catMeta?.color ?? '#17365D';
          const isSelected =
            (popup?.kind === 'categoryCluster' &&
              popup.category === item.category &&
              popup.clusterId === item.clusterId &&
              item.isCluster) ||
            (popup?.kind === 'business' &&
              !item.isCluster &&
              popup.member.id === item.memberId);

          if (!item.isCluster && item.memberId) {
            const member = memberById[item.memberId];
            if (!member || !isPartnerMarkerEligible(member)) return null;
            const isUnverified = member.gpsStatus === 'unverified';
            return (
              <PartnerMapMarker
                key={item.key}
                position={{lat: item.lat, lng: item.lng}}
                zIndex={isSelected ? 500 : 30}
                onClick={() => onSetPopup({kind: 'business', member})}
                title={`${member.businessNameEn}${isUnverified ? ' (Unverified GPS)' : ''}`}
              >
                <PartnerPinDot
                  color={color}
                  selected={isSelected}
                  unverified={isUnverified}
                  label={member.businessNameEn}
                />
              </PartnerMapMarker>
            );
          }

          return (
            <PartnerMapMarker
              key={item.key}
              position={{lat: item.lat, lng: item.lng}}
              zIndex={isSelected ? 450 : 100 + Math.min(item.count, 150)}
              onClick={() => {
                const idx = categoryIndices[item.category];
                const exp = Math.min(
                  idx.getClusterExpansionZoom(item.clusterId),
                  18,
                );
                onSetPopup({
                  kind: 'categoryCluster',
                  category: item.category,
                  count: item.count,
                  lat: item.lat,
                  lng: item.lng,
                  expansionZoom: Math.max(exp, 16),
                  clusterId: item.clusterId,
                });
              }}
              title={`${catMeta?.nameEn}: ${item.count.toLocaleString()} registered partners`}
            >
              <button
                type="button"
                className="flex items-center gap-1 px-2 py-1 rounded-full text-white text-[10.5px] font-semibold tabular-nums shadow-md cursor-pointer transition-transform hover:scale-110 focus:outline-none whitespace-nowrap"
                style={{
                  backgroundColor: color,
                  border: isSelected ? '2px solid #C6A15B' : '2px solid #FFFFFF',
                  boxShadow: isSelected
                    ? '0 0 0 3px rgba(198,161,91,0.45)'
                    : '0 2px 6px rgba(15,23,42,0.32)',
                }}
              >
                <CategoryIcon category={item.category} className="w-3 h-3 shrink-0" />
                <span>{formatCompactCount(item.count)}</span>
              </button>
            </PartnerMapMarker>
          );
        })}

      {/* LEVEL 3: Individual Business Locations (Zoom 16+) */}
      {viewport.zoom >= 16 &&
        level3Features.map((feature) => {
          const [lng, lat] = feature.geometry.coordinates;
          const props = feature.properties as
            | {cluster: true; cluster_id: number; point_count: number}
            | (MemberPointProps & {cluster?: false});

          if ('cluster' in props && props.cluster) {
            return (
              <PartnerMapMarker
                key={`l3-c-${props.cluster_id}`}
                position={{lat, lng}}
                zIndex={150}
                onClick={() =>
                  handleIndividualClusterClick(props.cluster_id, lat, lng)
                }
                title={`${props.point_count.toLocaleString()} registered partners`}
              >
                <ClusterCountBubble
                  count={props.point_count}
                  sizeOverride={32}
                />
              </PartnerMapMarker>
            );
          }

          const member = memberById[(props as MemberPointProps).memberId];
          if (!member || !isPartnerMarkerEligible(member)) return null;
          const color = CATEGORY_BY_ID[member.category]?.color ?? '#17365D';
          const isSelected =
            popup?.kind === 'business' && popup.member.id === member.id;
          const isUnverified = member.gpsStatus === 'unverified';

          return (
            <PartnerMapMarker
              key={`l3-m-${member.id}`}
              position={{lat, lng}}
              zIndex={isSelected ? 600 : 25}
              onClick={() => onSetPopup({kind: 'business', member})}
              title={`${member.businessNameEn}${isUnverified ? ' (Unverified GPS)' : ''}`}
            >
              <PartnerPinDot
                color={color}
                selected={isSelected}
                unverified={isUnverified}
                label={member.businessNameEn}
              />
            </PartnerMapMarker>
          );
        })}
    </>
  );
};

export const DashboardOverviewMap: React.FC<DashboardOverviewMapProps> = ({
  members,
  lang,
  t,
  selectedDistrictId,
  onSelectDistrictId,
  onOpenFullMap,
  onSelectMemberProfile,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const hasFittedInitialRef = useRef(false);

  const [categoryFilter, setCategoryFilter] = useState<
    BusinessCategoryId | 'all'
  >('all');
  const [localDistrictId, setLocalDistrictId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<MembershipStatus | 'all'>(
    'all',
  );
  const [showZoneLabels, setShowZoneLabels] = useState(true);
  const [currentZoom, setCurrentZoom] = useState<number>(INITIAL_DASHBOARD_ZOOM);
  const [popup, setPopup] = useState<PopupState>(null);
  const [mapRetryNonce, setMapRetryNonce] = useState(0);

  const effectiveDistrictId =
    selectedDistrictId !== undefined ? selectedDistrictId : localDistrictId;
  const districtFilter = effectiveDistrictId ?? 'all';

  const setDistrictSelection = useCallback(
    (nextId: string | null) => {
      const normalized = !nextId || nextId === 'all' ? null : nextId;
      if (onSelectDistrictId) {
        onSelectDistrictId(normalized);
      } else {
        setLocalDistrictId(normalized);
      }
    },
    [onSelectDistrictId],
  );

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

  const memberById = useMemo(() => {
    const lookup: Record<string, PartnerMember> = {};
    for (const m of members) lookup[m.id] = m;
    return lookup;
  }, [members]);

  // Base filtered dataset (respects category/status, keeps all 14 districts for zone polygons)
  const zoneBaseMembers = useMemo(() => {
    return members.filter((m) => {
      if (!isRegisteredEligiblePartner(m)) return false;
      if (categoryFilter !== 'all' && m.category !== categoryFilter) {
        return false;
      }
      if (statusFilter !== 'all' && m.status !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [members, categoryFilter, statusFilter]);

  // Strict filtered dataset driving summary metrics, category clusters, and individual pins
  const filteredMembers = useMemo(() => {
    if (!effectiveDistrictId) return zoneBaseMembers;
    return zoneBaseMembers.filter((m) => m.districtId === effectiveDistrictId);
  }, [zoneBaseMembers, effectiveDistrictId]);

  const summaryStats = useMemo(() => {
    let active = 0;
    let gpsVerified = 0;
    const distSet: Record<string, boolean> = {};
    const byCategory: Record<BusinessCategoryId, number> = {
      restaurant: 0,
      cafe: 0,
      ktv: 0,
      pub: 0,
      club: 0,
      shop: 0,
    };

    for (const m of filteredMembers) {
      if (m.status === 'active') active++;
      if (m.gpsStatus === 'verified') gpsVerified++;
      distSet[m.districtId] = true;
      byCategory[m.category]++;
    }

    return {
      total: filteredMembers.length,
      districts: Object.keys(distSet).length,
      active,
      gpsVerified,
      byCategory,
    };
  }, [filteredMembers]);

  // Shared authoritative 14-district summaries for both polygons and summary card
  const districtSummaries = useMemo<DistrictZoneSummary[]>(
    () => computeDistrictZoneSummaries(zoneBaseMembers),
    [zoneBaseMembers],
  );

  const selectedDistrictSummary = useMemo(
    () =>
      effectiveDistrictId
        ? districtSummaries.find(
            (s) => s.district.id === effectiveDistrictId,
          ) ?? null
        : null,
    [districtSummaries, effectiveDistrictId],
  );

  // Mappable subset with valid Phnom Penh coordinates (excludes missing/invalid GPS)
  const mappableMembers = useMemo(
    () => filteredMembers.filter(isPartnerMarkerEligible),
    [filteredMembers],
  );

  // Level 2: Per-category Supercluster indices for real category-level aggregation
  const categoryIndices = useMemo(() => {
    const buckets: Record<BusinessCategoryId, PartnerMember[]> = {
      restaurant: [],
      cafe: [],
      ktv: [],
      pub: [],
      club: [],
      shop: [],
    };
    for (const m of mappableMembers) {
      buckets[m.category].push(m);
    }

    const result = {} as Record<
      BusinessCategoryId,
      Supercluster<MemberPointProps>
    >;
    for (const cat of BUSINESS_CATEGORIES) {
      const idx = new Supercluster<MemberPointProps>({
        radius: 68,
        maxZoom: 15,
        minPoints: 2,
      });
      idx.load(
        buckets[cat.id].map((m) => ({
          type: 'Feature' as const,
          properties: {memberId: m.id, category: m.category},
          geometry: {
            type: 'Point' as const,
            coordinates: [m.lng as number, m.lat as number] as [number, number],
          },
        })),
      );
      result[cat.id] = idx;
    }
    return result;
  }, [mappableMembers]);

  // Level 3: Combined Supercluster index that expands into individual business pins at Z16+
  const individualIndex = useMemo(() => {
    const idx = new Supercluster<MemberPointProps>({
      radius: 36,
      maxZoom: 16,
      minPoints: 3,
    });
    idx.load(
      mappableMembers.map((m) => ({
        type: 'Feature' as const,
        properties: {memberId: m.id, category: m.category},
        geometry: {
          type: 'Point' as const,
          coordinates: [m.lng as number, m.lat as number] as [number, number],
        },
      })),
    );
    return idx;
  }, [mappableMembers]);

  // Frame initially synced district once map instance becomes ready
  useEffect(() => {
    if (
      hasFittedInitialRef.current ||
      !effectiveDistrictId ||
      apiLoadingStatus !== APILoadingStatus.LOADED
    ) {
      return;
    }
    const timer = window.setTimeout(() => {
      if (mapInstanceRef.current) {
        fitMapToDistrictBounds(
          mapInstanceRef.current,
          effectiveDistrictId,
          INITIAL_DASHBOARD_ZOOM,
          28,
        );
        hasFittedInitialRef.current = true;
      }
    }, 120);
    return () => window.clearTimeout(timer);
  }, [apiLoadingStatus, effectiveDistrictId]);

  const handleDistrictChange = useCallback(
    (nextId: string) => {
      const normalized = !nextId || nextId === 'all' ? null : nextId;
      setDistrictSelection(normalized);
      setPopup(null);
      hasFittedInitialRef.current = true;
      fitMapToDistrictBounds(
        mapInstanceRef.current,
        normalized,
        INITIAL_DASHBOARD_ZOOM,
        28,
      );
    },
    [setDistrictSelection],
  );

  const handleClearDistrict = useCallback(() => {
    setDistrictSelection(null);
    setPopup(null);
    fitMapToDistrictBounds(
      mapInstanceRef.current,
      null,
      INITIAL_DASHBOARD_ZOOM,
      28,
    );
  }, [setDistrictSelection]);

  const handleReset = useCallback(() => {
    setCategoryFilter('all');
    setDistrictSelection(null);
    setStatusFilter('all');
    setPopup(null);
    fitMapToDistrictBounds(
      mapInstanceRef.current,
      null,
      INITIAL_DASHBOARD_ZOOM,
      28,
    );
  }, [setDistrictSelection]);

  const handleZoomIn = useCallback(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.setZoom(Math.min(20, (map.getZoom() ?? INITIAL_DASHBOARD_ZOOM) + 1));
  }, []);

  const handleZoomOut = useCallback(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.setZoom(Math.max(10, (map.getZoom() ?? INITIAL_DASHBOARD_ZOOM) - 1));
  }, []);

  const handleResetCamera = useCallback(() => {
    setPopup(null);
    fitMapToDistrictBounds(
      mapInstanceRef.current,
      effectiveDistrictId,
      INITIAL_DASHBOARD_ZOOM,
      28,
    );
  }, [effectiveDistrictId]);

  const handleRetryMap = useCallback(() => {
    if (!GOOGLE_MAPS_API_KEY) {
      setRuntimeError('missing');
      return;
    }
    setRuntimeError(null);
    setApiLoadingStatus(APILoadingStatus.NOT_LOADED);
    setMapRetryNonce((n) => n + 1);
  }, [setRuntimeError]);

  const hasActiveFilters =
    categoryFilter !== 'all' ||
    districtFilter !== 'all' ||
    statusFilter !== 'all';

  const activeLevelInfo =
    currentZoom <= 12
      ? {level: 1, label: t.dashboard.mapLevelDistrict}
      : currentZoom <= 15
        ? {level: 2, label: t.dashboard.mapLevelCategory}
        : {level: 3, label: t.dashboard.mapLevelBusiness};

  const isMapLoading =
    Boolean(GOOGLE_MAPS_API_KEY) &&
    !runtimeError &&
    apiLoadingStatus !== APILoadingStatus.LOADED &&
    apiLoadingStatus !== APILoadingStatus.FAILED &&
    apiLoadingStatus !== APILoadingStatus.AUTH_FAILURE;

  return (
    <section className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      {/* Card Header */}
      <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-sm sm:text-base font-semibold text-[#17365D]">
              {t.dashboard.mapCardTitle}
            </h2>
            <span className="px-2 py-0.5 rounded text-[10.5px] font-medium bg-[#17365D]/8 text-[#17365D] border border-[#17365D]/15 tabular-nums whitespace-nowrap">
              Z{currentZoom} · {activeLevelInfo.label}
            </span>
            {selectedDistrictSummary && (
              <span className="px-2 py-0.5 rounded text-[10.5px] font-semibold bg-[#17365D] text-white border border-[#C6A15B] inline-flex items-center gap-1.5 tabular-nums whitespace-nowrap">
                <span>
                  {t.map.selectedDistrictLabel}:{' '}
                  {lang === 'km'
                    ? selectedDistrictSummary.district.nameKm
                    : selectedDistrictSummary.district.nameEn}{' '}
                  · {selectedDistrictSummary.total.toLocaleString()}
                </span>
                <button
                  type="button"
                  onClick={handleClearDistrict}
                  aria-label={t.map.clearDistrictSelection}
                  className="hover:text-[#E5C98B] cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>
          <p className="text-xs text-[#64748B] mt-0.5">
            {t.dashboard.mapCardSubtitle} · {t.map.zoneClickHint}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenFullMap}
          className="h-8 px-3 rounded-md border border-[#17365D] text-[#17365D] hover:bg-[#17365D] hover:text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
        >
          {t.dashboard.openFullMap}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Synchronized Compact Summary Metrics + Inline Filters */}
      <div className="px-5 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs tabular-nums">
          <div>
            <span className="text-[#64748B] mr-1.5">
              {t.dashboard.statTotalBusinesses}:
            </span>
            <span className="font-bold text-[#17365D]">
              {summaryStats.total.toLocaleString()}
            </span>
          </div>
          <div>
            <span className="text-[#64748B] mr-1.5">
              {t.dashboard.statTotalDistricts}:
            </span>
            <span className="font-bold text-[#17365D]">
              {summaryStats.districts}
            </span>
          </div>
          <div>
            <span className="text-[#64748B] mr-1.5">
              {t.dashboard.statActiveMembers}:
            </span>
            <span className="font-bold text-[#279B68]">
              {summaryStats.active.toLocaleString()}
            </span>
          </div>
          <div>
            <span className="text-[#64748B] mr-1.5">
              {t.dashboard.statGpsVerified}:
            </span>
            <span className="font-bold text-[#3277D5]">
              {summaryStats.gpsVerified.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value as BusinessCategoryId | 'all');
              setPopup(null);
            }}
            aria-label={t.common.category}
            className="h-8 px-2.5 text-xs bg-white border border-[#E2E8F0] rounded-md text-[#1F2937] focus:outline-none focus:border-[#17365D]"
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
            onChange={(e) => handleDistrictChange(e.target.value)}
            aria-label={t.common.district}
            className="h-8 px-2.5 text-xs bg-white border border-[#E2E8F0] rounded-md text-[#1F2937] focus:outline-none focus:border-[#17365D]"
          >
            <option value="all">{t.map.allDistricts}</option>
            {PHNOM_PENH_DISTRICTS.map((d) => (
              <option key={d.id} value={d.id}>
                {lang === 'km' ? d.nameKm : d.nameEn}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as MembershipStatus | 'all');
              setPopup(null);
            }}
            aria-label={t.common.status}
            className="h-8 px-2.5 text-xs bg-white border border-[#E2E8F0] rounded-md text-[#1F2937] focus:outline-none focus:border-[#17365D]"
          >
            <option value="all">{t.map.allStatuses}</option>
            <option value="active">{t.common.active}</option>
            <option value="pending">{t.common.pending}</option>
            <option value="inactive">{t.common.inactive}</option>
            <option value="suspended">{t.common.suspended}</option>
            <option value="expired">{t.common.expired}</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="h-8 px-2.5 rounded-md border border-[#E2E8F0] bg-white hover:bg-[#F3F5F8] text-xs text-[#475569] inline-flex items-center gap-1 cursor-pointer"
              title={t.common.resetFilters}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Interactive Real Google Map Viewport (320–360px height) */}
      <div
        ref={wrapperRef}
        className="relative w-full h-[320px] md:h-[360px] bg-[#E5EAF0] overflow-hidden"
      >
        {GOOGLE_MAPS_API_KEY && runtimeError !== 'missing' && (
          <APIProvider
            key={`dash-gmp-${lang}-${mapRetryNonce}`}
            apiKey={GOOGLE_MAPS_API_KEY}
            language={lang === 'km' ? 'km' : 'en'}
            region="KH"
          >
            <GoogleMap
              {...(HAS_CLOUD_MAP_ID
                ? {mapId: GOOGLE_CLOUD_MAP_ID}
                : {styles: PARTNER_ONLY_MAP_STYLES})}
              internalUsageAttributionIds={GMP_ATTRIBUTION_IDS}
              defaultCenter={PP_CENTER}
              defaultZoom={INITIAL_DASHBOARD_ZOOM}
              minZoom={10}
              maxZoom={20}
              gestureHandling="cooperative"
              disableDefaultUI={true}
              clickableIcons={false}
              onClick={() => setPopup(null)}
              className="w-full h-full"
            >
              <DashboardMapBridge
                wrapperRef={wrapperRef}
                mapInstanceRef={mapInstanceRef}
                districtSummaries={districtSummaries}
                categoryIndices={categoryIndices}
                individualIndex={individualIndex}
                memberById={memberById}
                selectedDistrictId={effectiveDistrictId}
                showZoneLabels={showZoneLabels}
                popup={popup}
                lang={lang}
                t={t}
                onSelectDistrict={handleDistrictChange}
                onSetPopup={setPopup}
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
          compact
          onRetry={handleRetryMap}
          onOpenFallback={onOpenFullMap}
          fallbackLabel={t.dashboard.openFullMap}
        />

        {/* Compact Zoom / Reset Toolbar */}
        {!runtimeError && (
          <div className="absolute top-3 right-3 z-20 flex flex-col gap-1.5">
            <div className="bg-white border border-[#E2E8F0] rounded-md shadow-md overflow-hidden flex flex-col">
              <button
                type="button"
                onClick={handleZoomIn}
                title={t.map.zoomIn}
                aria-label={t.map.zoomIn}
                className="w-8 h-8 flex items-center justify-center text-[#1F2937] hover:bg-[#F3F5F8] border-b border-[#E2E8F0] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleZoomOut}
                title={t.map.zoomOut}
                aria-label={t.map.zoomOut}
                className="w-8 h-8 flex items-center justify-center text-[#1F2937] hover:bg-[#F3F5F8] cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={handleResetCamera}
              title={t.dashboard.resetView}
              aria-label={t.dashboard.resetView}
              className="w-8 h-8 rounded-md bg-white border border-[#E2E8F0] shadow-md flex items-center justify-center text-[#1F2937] hover:bg-[#F3F5F8] cursor-pointer"
            >
              <Crosshair className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setShowZoneLabels((v) => !v)}
              title={t.map.showZoneLabels}
              aria-label={t.map.showZoneLabels}
              className={`w-8 h-8 rounded-md border shadow-md flex items-center justify-center cursor-pointer ${
                showZoneLabels
                  ? 'bg-[#17365D] border-[#17365D] text-white'
                  : 'bg-white border-[#E2E8F0] text-[#1F2937] hover:bg-[#F3F5F8]'
              }`}
            >
              <Tag className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Selected District Summary Panel (compact, corporate) */}
        {!popup && selectedDistrictSummary && !runtimeError && (
          <SelectedDistrictSummaryPanel
            summary={selectedDistrictSummary}
            lang={lang}
            t={t}
            onClear={handleClearDistrict}
            compact
            className="absolute bottom-3 left-3 z-30"
          />
        )}

        {/* Contextual Hierarchy Popup (Category Cluster / Individual Business) */}
        {popup && !runtimeError && (
          <div className="absolute bottom-3 left-3 z-30 w-[300px] max-w-[calc(100%-3.5rem)] bg-white border border-[#E2E8F0] rounded-lg shadow-xl overflow-hidden text-xs">
            {popup.kind === 'categoryCluster' && (
              <>
                <div
                  className="px-3.5 py-2.5 text-white flex items-center justify-between gap-2"
                  style={{
                    backgroundColor:
                      CATEGORY_BY_ID[popup.category]?.color ?? '#17365D',
                  }}
                >
                  <span className="font-semibold inline-flex items-center gap-1.5">
                    <CategoryIcon category={popup.category} className="w-3.5 h-3.5" />
                    {lang === 'km'
                      ? CATEGORY_BY_ID[popup.category]?.nameKm
                      : CATEGORY_BY_ID[popup.category]?.nameEn}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPopup(null)}
                    aria-label={t.common.close}
                    className="p-0.5 rounded text-white/80 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="p-3 space-y-2.5">
                  <div className="text-xs text-[#475569] tabular-nums">
                    <span className="text-lg font-bold text-[#17365D] mr-1.5">
                      {popup.count.toLocaleString()}
                    </span>
                    {t.dashboard.businessesInCluster}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const {lat, lng, expansionZoom} = popup;
                      setPopup(null);
                      mapInstanceRef.current?.panTo({lat, lng});
                      mapInstanceRef.current?.setZoom(expansionZoom);
                    }}
                    className="w-full h-7 rounded bg-[#17365D] hover:bg-[#244B75] text-white text-[11px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ZoomIn className="w-3 h-3" />
                    {t.dashboard.zoomToBusinesses}
                  </button>
                </div>
              </>
            )}

            {popup.kind === 'business' && (
              <>
                <div
                  className="px-3.5 py-2.5 bg-[#17365D] text-white flex items-start justify-between gap-2"
                  style={{
                    borderBottom: `3px solid ${
                      CATEGORY_BY_ID[popup.member.category]?.color ?? '#C6A15B'
                    }`,
                  }}
                >
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono text-[#C6A15B]">
                      {popup.member.id}
                    </div>
                    <div className="font-semibold truncate">
                      {lang === 'km'
                        ? popup.member.businessNameKm
                        : popup.member.businessNameEn}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPopup(null)}
                    aria-label={t.common.close}
                    className="p-0.5 rounded text-slate-300 hover:text-white cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <CategoryTag category={popup.member.category} lang={lang} />
                    <StatusTag status={popup.member.status} t={t} />
                  </div>
                  <div className="text-[11px] text-[#475569] space-y-1 pt-1 border-t border-[#E2E8F0]">
                    <div>
                      <span className="text-[#64748B]">{t.common.district}: </span>
                      <span className="font-medium text-[#1F2937]">
                        {lang === 'km'
                          ? DISTRICT_BY_ID[popup.member.districtId]?.nameKm
                          : DISTRICT_BY_ID[popup.member.districtId]?.nameEn}
                      </span>
                    </div>
                    <div className="line-clamp-2">
                      {lang === 'km'
                        ? popup.member.addressKm
                        : popup.member.addressEn}
                    </div>
                    <GpsTag status={popup.member.gpsStatus} t={t} />
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectMemberProfile(popup.member)}
                    className="w-full h-7 rounded bg-[#17365D] hover:bg-[#244B75] text-white text-[11px] font-medium cursor-pointer"
                  >
                    {t.common.viewProfile}
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Interactive 6-Category Legend Bar */}
      <div className="px-5 py-2.5 bg-white border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-[11.5px]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {BUSINESS_CATEGORIES.map((cat) => {
            const active = categoryFilter === cat.id;
            const dimmed = categoryFilter !== 'all' && !active;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setCategoryFilter((prev) => (prev === cat.id ? 'all' : cat.id));
                  setPopup(null);
                }}
                className={`inline-flex items-center gap-1.5 cursor-pointer transition-opacity tabular-nums ${
                  dimmed ? 'opacity-40' : 'opacity-100'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{backgroundColor: cat.color}}
                />
                <span className="text-[#1F2937] font-medium">
                  {lang === 'km' ? cat.nameKm : cat.nameEn}
                </span>
                <span className="text-[#64748B]">
                  ({summaryStats.byCategory[cat.id].toLocaleString()})
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 ml-auto">
          <span className="px-1.5 py-0.5 rounded bg-[#17365D]/8 text-[#17365D] font-semibold text-[10.5px] whitespace-nowrap">
            {t.map.partnerOnlyBadge}
          </span>
          <span className="hidden lg:inline text-[10.5px] text-amber-700 whitespace-nowrap">
            {t.map.unverifiedPinNote}
          </span>
          <span className="text-[10px] text-[#64748B] whitespace-nowrap">
            {t.map.boundaryAttribution}
          </span>
        </div>
      </div>
    </section>
  );
};
