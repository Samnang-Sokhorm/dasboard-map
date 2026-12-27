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
  AlertTriangle,
  BarChart3,
  Crosshair,
  Info,
  Layers,
  List,
  Map as MapIcon,
  MapPin,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  RefreshCw,
  RotateCcw,
  Satellite,
  Search,
  SlidersHorizontal,
  Tag,
  X,
} from 'lucide-react';
import {
  BUSINESS_CATEGORIES,
  CATEGORY_BY_ID,
  COMMUNE_BY_ID,
  DISTRICT_BY_ID,
  PHNOM_PENH_CITY,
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
import type {JobPost, StaffRequest} from '../types/recruitment';
import {CategoryTag, GpsTag, StatusTag} from './CategoryBadge';
import {pickLang} from './RecruitmentBadges';
import {
  ClusterCountBubble,
  computeDistrictZoneSummaries,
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
  isRegisteredEligiblePartner,
  PARTNER_ONLY_MAP_STYLES,
  PartnerMapMarker,
  PartnerPinDot,
  PP_CENTER,
  PP_ZOOM,
  SelectedDistrictSummaryPanel,
  useGmpRuntimeError,
  useMapViewportAndResize,
} from './googleMapsShared';

interface PartnerMapViewProps {
  members: PartnerMember[];
  jobs?: JobPost[];
  staffRequests?: StaffRequest[];
  lang: Language;
  t: Translations;
  selectedDistrictId?: string | null;
  onSelectDistrictId?: (id: string | null) => void;
  onSelectMemberProfile: (member: PartnerMember) => void;
  focusMember?: PartnerMember | null;
  onClearFocusMember?: () => void;
  initialCategory?: BusinessCategoryId | null;
  onClearInitialCategory?: () => void;
  onRefreshMockData?: () => void;
}

type MapLayerKey =
  | 'all'
  | 'restaurant'
  | 'cafe'
  | 'nightlife'
  | 'shop'
  | 'hiring'
  | 'active_jobs'
  | 'staff_requests';

const MAP_LAYERS: Array<{key: MapLayerKey; en: string; km: string; zh: string}> = [
  {key: 'all', en: 'All Partners', km: 'ដៃគូទាំងអស់', zh: '全部商户'},
  {key: 'restaurant', en: 'Restaurants', km: 'ភោជនីយដ្ឋាន', zh: '餐厅'},
  {key: 'cafe', en: 'Cafes', km: 'ហាងកាហ្វេ', zh: '咖啡厅'},
  {key: 'nightlife', en: 'KTV / Pubs / Clubs', km: 'KTV / ផាប់ / ក្លឹប', zh: 'KTV/酒吧/俱乐部'},
  {key: 'shop', en: 'Retail Shops', km: 'ហាងលក់រាយ', zh: '零售店'},
  {key: 'hiring', en: 'Partners Hiring', km: 'ដៃគូកំពុងជ្រើសរើស', zh: '正在招聘商户'},
  {key: 'active_jobs', en: 'Active Job Locations', km: 'ទីតាំងការងារសកម្ម', zh: '在招职位地点'},
  {key: 'staff_requests', en: 'Staff Requests', km: 'សំណើបុគ្គលិក', zh: '用人申请商户'},
];

interface FilterState {
  searchQuery: string;
  districtId: string;
  communeId: string;
  category: BusinessCategoryId | 'all';
  status: MembershipStatus | 'all';
  gpsStatus: GpsStatus | 'all';
}

const DEFAULT_FILTERS: FilterState = {
  searchQuery: '',
  districtId: 'all',
  communeId: 'all',
  category: 'all',
  status: 'all',
  gpsStatus: 'all',
};

interface MemberPointProps {
  memberId: string;
  category: BusinessCategoryId;
}



function filtersEqual(a: FilterState, b: FilterState): boolean {
  return (
    a.searchQuery === b.searchQuery &&
    a.districtId === b.districtId &&
    a.communeId === b.communeId &&
    a.category === b.category &&
    a.status === b.status &&
    a.gpsStatus === b.gpsStatus
  );
}

interface MapBridgeProps {
  mapInstanceRef: React.MutableRefObject<google.maps.Map | null>;
  wrapperRef: React.RefObject<HTMLDivElement | null>;
  districtSummaries: DistrictZoneSummary[];
  selectedDistrictId: string | null;
  showZoneLabels: boolean;
  onSelectDistrict: (districtId: string) => void;
  clusterIndex: Supercluster<MemberPointProps>;
  memberById: Record<string, PartnerMember>;
  selectedMember: PartnerMember | null;
  onSelectMember: (member: PartnerMember) => void;
  mapType: 'roadmap' | 'satellite';
  lang: Language;
  t: Translations;
  onStatusUpdate: (info: {
    zoom: number;
    centerLat: number;
    centerLng: number;
    renderedCount: number;
  }) => void;
  onApiStatusChange: (status: APILoadingStatus) => void;
}

const GoogleMapBridge: React.FC<MapBridgeProps> = ({
  mapInstanceRef,
  wrapperRef,
  districtSummaries,
  selectedDistrictId,
  showZoneLabels,
  onSelectDistrict,
  clusterIndex,
  memberById,
  selectedMember,
  onSelectMember,
  mapType,
  lang,
  t,
  onStatusUpdate,
  onApiStatusChange,
}) => {
  const map = useMap();
  const apiStatus = useApiLoadingStatus();
  const statusCallbackRef = useRef(onStatusUpdate);
  const apiStatusCallbackRef = useRef(onApiStatusChange);

  useEffect(() => {
    statusCallbackRef.current = onStatusUpdate;
  }, [onStatusUpdate]);

  useEffect(() => {
    apiStatusCallbackRef.current = onApiStatusChange;
  }, [onApiStatusChange]);

  useEffect(() => {
    apiStatusCallbackRef.current(apiStatus);
  }, [apiStatus]);

  const viewport = useMapViewportAndResize(wrapperRef, PP_ZOOM, mapInstanceRef);

  // Sync Map / Satellite mode cleanly
  useEffect(() => {
    if (!map) return;
    map.setMapTypeId(mapType);
  }, [map, mapType]);

  const hasSelectedDistrict = Boolean(selectedDistrictId && selectedDistrictId !== 'all');
  const shouldShowClusters =
    hasSelectedDistrict || viewport.zoom >= 13 || !showZoneLabels;

  const clusters = useMemo(() => {
    if (!shouldShowClusters) return [];
    return clusterIndex.getClusters(viewport.bbox, viewport.zoom);
  }, [clusterIndex, viewport.bbox, viewport.zoom, shouldShowClusters]);

  useEffect(() => {
    statusCallbackRef.current({
      zoom: viewport.zoom,
      centerLat: viewport.centerLat,
      centerLng: viewport.centerLng,
      renderedCount: clusters.length,
    });
  }, [clusters.length, viewport.centerLat, viewport.centerLng, viewport.zoom]);

  const handleClusterClick = useCallback(
    (clusterId: number, lat: number, lng: number) => {
      if (!map) return;
      const expansionZoom = Math.min(
        clusterIndex.getClusterExpansionZoom(clusterId),
        19,
      );
      map.panTo({lat, lng});
      map.setZoom(expansionZoom);
    },
    [clusterIndex, map],
  );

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
      />
      {shouldShowClusters &&
        clusters.map((feature) => {
          const [lng, lat] = feature.geometry.coordinates;
          const props = feature.properties as
            | {cluster: true; cluster_id: number; point_count: number}
            | (MemberPointProps & {cluster?: false});

          if ('cluster' in props && props.cluster) {
            const count = props.point_count;
            return (
              <PartnerMapMarker
                key={`cluster-${props.cluster_id}`}
                position={{lat, lng}}
                zIndex={100 + Math.min(count, 200)}
                onClick={() => handleClusterClick(props.cluster_id, lat, lng)}
                title={`${count.toLocaleString()} registered partners`}
              >
                <ClusterCountBubble count={count} />
              </PartnerMapMarker>
            );
          }

          const memberId = (props as MemberPointProps).memberId;
          const member = memberById[memberId];
          if (!member || !isPartnerMarkerEligible(member)) return null;
          const catColor = CATEGORY_BY_ID[member.category]?.color ?? '#17365D';
          const isSelected = selectedMember?.id === member.id;
          const isUnverified = member.gpsStatus === 'unverified';

          return (
            <PartnerMapMarker
              key={member.id}
              position={{lat, lng}}
              zIndex={isSelected ? 600 : 20}
              onClick={() => onSelectMember(member)}
              title={`${member.businessNameEn}${isUnverified ? ' (Unverified GPS)' : ''}`}
            >
              <PartnerPinDot
                color={catColor}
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

export const PartnerMapView: React.FC<PartnerMapViewProps> = ({
  members,
  jobs = [],
  staffRequests = [],
  lang,
  t,
  selectedDistrictId: externalSelectedDistrictId,
  onSelectDistrictId,
  onSelectMemberProfile,
  focusMember,
  onClearFocusMember,
  initialCategory,
  onClearInitialCategory,
  onRefreshMockData,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const mapWrapperRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const hasFittedInitialDistrictRef = useRef(false);

  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [activeLayer, setActiveLayer] = useState<MapLayerKey>('all');
  const [filtersOpen, setFiltersOpen] = useState(true);
  const [showDistrictAnalytics, setShowDistrictAnalytics] = useState(false);
  const [legendVisible, setLegendVisible] = useState(true);
  const [showZoneLabels, setShowZoneLabels] = useState(true);
  const [mapType, setMapType] = useState<'roadmap' | 'satellite'>('roadmap');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [mapRetryNonce, setMapRetryNonce] = useState(0);

  // Staged vs Applied filters (Apply Filters button commits draft -> applied)
  const [draftFilters, setDraftFilters] = useState<FilterState>(() => ({
    ...DEFAULT_FILTERS,
    districtId: externalSelectedDistrictId ?? 'all',
  }));
  const [appliedFilters, setAppliedFilters] = useState<FilterState>(() => ({
    ...DEFAULT_FILTERS,
    districtId: externalSelectedDistrictId ?? 'all',
  }));
  const [listPage, setListPage] = useState(1);

  const [selectedPopupMember, setSelectedPopupMember] =
    useState<PartnerMember | null>(null);

  // Google Maps SDK & runtime error tracking
  const [apiLoadingStatus, setApiLoadingStatus] = useState<APILoadingStatus>(
    APILoadingStatus.NOT_LOADED,
  );
  const [runtimeError, setRuntimeError] = useGmpRuntimeError();
  const [mapStatus, setMapStatus] = useState({
    zoom: PP_ZOOM,
    centerLat: PP_CENTER.lat,
    centerLng: PP_CENTER.lng,
    renderedCount: 0,
  });

  useEffect(() => {
    if (apiLoadingStatus === APILoadingStatus.FAILED) {
      setRuntimeError((prev) => prev ?? 'load');
    } else if (apiLoadingStatus === APILoadingStatus.AUTH_FAILURE) {
      setRuntimeError('auth');
    }
  }, [apiLoadingStatus]);

  const memberById = useMemo(() => {
    const lookup: Record<string, PartnerMember> = {};
    for (const m of members) lookup[m.id] = m;
    return lookup;
  }, [members]);

  // Base eligible member counts per district (shared authoritative helper)
  const baseDistrictSummaries = useMemo(
    () => computeDistrictZoneSummaries(members),
    [members],
  );

  const districtCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const s of baseDistrictSummaries) {
      counts[s.district.id] = s.total;
    }
    return counts;
  }, [baseDistrictSummaries]);

  const sortedDistricts = useMemo(() => {
    return [...PHNOM_PENH_DISTRICTS].sort(
      (a, b) => (districtCounts[b.id] ?? 0) - (districtCounts[a.id] ?? 0),
    );
  }, [districtCounts]);

  const maxDistrictCount = useMemo(() => {
    return Math.max(
      1,
      ...PHNOM_PENH_DISTRICTS.map((d) => districtCounts[d.id] ?? 0),
    );
  }, [districtCounts]);

  const availableDraftCommunes = useMemo(() => {
    if (draftFilters.districtId === 'all') return [];
    return DISTRICT_BY_ID[draftFilters.districtId]?.communes ?? [];
  }, [draftFilters.districtId]);

  const selectedDistrictObj =
    appliedFilters.districtId !== 'all'
      ? DISTRICT_BY_ID[appliedFilters.districtId] ?? null
      : null;

  // Live recruitment indices keyed by partnerId
  const recruitmentByPartner = useMemo(() => {
    const map: Record<
      string,
      {activeJobs: JobPost[]; openVacancies: number; openRequests: number}
    > = {};
    for (const j of jobs) {
      if (j.archived || j.status !== 'published') continue;
      if (!map[j.partnerId]) {
        map[j.partnerId] = {activeJobs: [], openVacancies: 0, openRequests: 0};
      }
      map[j.partnerId].activeJobs.push(j);
      map[j.partnerId].openVacancies += Math.max(0, j.staffRequired - j.hiredCount);
    }
    for (const r of staffRequests) {
      if (r.status === 'fulfilled' || r.status === 'cancelled') continue;
      if (!map[r.partnerId]) {
        map[r.partnerId] = {activeJobs: [], openVacancies: 0, openRequests: 0};
      }
      map[r.partnerId].openRequests += Math.max(0, r.staffRequired - r.hiredCount);
    }
    return map;
  }, [jobs, staffRequests]);

  // Filtered dataset excluding districtId so all 14 zone polygons stay populated
  const zoneBaseMembers = useMemo(() => {
    const q = appliedFilters.searchQuery.trim().toLowerCase();
    return members.filter((m) => {
      if (!isRegisteredEligiblePartner(m)) return false;

      // Apply selectable 8-layer filter
      if (activeLayer === 'restaurant' && m.category !== 'restaurant') return false;
      if (activeLayer === 'cafe' && m.category !== 'cafe') return false;
      if (
        activeLayer === 'nightlife' &&
        m.category !== 'ktv' &&
        m.category !== 'pub' &&
        m.category !== 'club'
      ) {
        return false;
      }
      if (activeLayer === 'shop' && m.category !== 'shop') return false;
      if (activeLayer === 'hiring') {
        const rec = recruitmentByPartner[m.id];
        if (!rec || rec.activeJobs.length === 0) return false;
      }
      if (activeLayer === 'active_jobs') {
        const rec = recruitmentByPartner[m.id];
        if (!rec || rec.openVacancies <= 0) return false;
      }
      if (activeLayer === 'staff_requests') {
        const rec = recruitmentByPartner[m.id];
        if (!rec || rec.openRequests <= 0) return false;
      }

      if (
        appliedFilters.category !== 'all' &&
        m.category !== appliedFilters.category
      ) {
        return false;
      }
      if (
        appliedFilters.status !== 'all' &&
        m.status !== appliedFilters.status
      ) {
        return false;
      }
      if (
        appliedFilters.gpsStatus !== 'all' &&
        m.gpsStatus !== appliedFilters.gpsStatus
      ) {
        return false;
      }
      if (q) {
        const hit =
          m.id.toLowerCase().includes(q) ||
          m.businessNameEn.toLowerCase().includes(q) ||
          m.businessNameKm.toLowerCase().includes(q) ||
          m.ownerNameEn.toLowerCase().includes(q) ||
          m.ownerNameKm.toLowerCase().includes(q) ||
          m.street.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [
    members,
    activeLayer,
    recruitmentByPartner,
    appliedFilters.searchQuery,
    appliedFilters.category,
    appliedFilters.status,
    appliedFilters.gpsStatus,
  ]);

  const districtSummaries = useMemo(
    () => computeDistrictZoneSummaries(zoneBaseMembers),
    [zoneBaseMembers],
  );

  const selectedDistrictSummary = useMemo(
    () =>
      appliedFilters.districtId !== 'all'
        ? districtSummaries.find(
            (s) => s.district.id === appliedFilters.districtId,
          ) ?? null
        : null,
    [districtSummaries, appliedFilters.districtId],
  );

  // Strict filtered dataset: when a district is selected, ONLY that district's partners appear
  const filteredMembers = useMemo(() => {
    return zoneBaseMembers.filter((m) => {
      if (
        appliedFilters.districtId !== 'all' &&
        m.districtId !== appliedFilters.districtId
      ) {
        return false;
      }
      if (
        appliedFilters.communeId !== 'all' &&
        m.communeId !== appliedFilters.communeId
      ) {
        return false;
      }
      return true;
    });
  }, [zoneBaseMembers, appliedFilters.districtId, appliedFilters.communeId]);

  const mappableMembers = useMemo(
    () => filteredMembers.filter(isPartnerMarkerEligible),
    [filteredMembers],
  );

  const excludedCount = filteredMembers.length - mappableMembers.length;

  const clusterIndex = useMemo(() => {
    const index = new Supercluster<MemberPointProps>({
      radius: 58,
      maxZoom: 18,
      minPoints: 3,
    });
    const features = mappableMembers.map((m) => ({
      type: 'Feature' as const,
      properties: {
        memberId: m.id,
        category: m.category,
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [m.lng as number, m.lat as number] as [number, number],
      },
    }));
    index.load(features);
    return index;
  }, [mappableMembers]);

  const panToFilters = useCallback((next: FilterState) => {
    const map = mapInstanceRef.current;
    if (!map) return;
    if (next.communeId !== 'all') {
      const com = COMMUNE_BY_ID[next.communeId];
      if (com) {
        map.panTo({lat: com.lat, lng: com.lng});
        map.setZoom(15);
        return;
      }
    }
    if (next.districtId !== 'all') {
      fitMapToDistrictBounds(map, next.districtId, PP_ZOOM, 48);
      return;
    }
    fitMapToDistrictBounds(map, null, PP_ZOOM, 48);
  }, []);

  // Frame externally selected district (e.g. navigated from Dashboard) once map finishes loading
  useEffect(() => {
    if (
      hasFittedInitialDistrictRef.current ||
      !externalSelectedDistrictId ||
      apiLoadingStatus !== APILoadingStatus.LOADED
    ) {
      return;
    }
    const timer = window.setTimeout(() => {
      if (mapInstanceRef.current) {
        fitMapToDistrictBounds(
          mapInstanceRef.current,
          externalSelectedDistrictId,
          PP_ZOOM,
          48,
        );
        hasFittedInitialDistrictRef.current = true;
      }
    }, 120);
    return () => window.clearTimeout(timer);
  }, [apiLoadingStatus, externalSelectedDistrictId]);

  const handleApplyFilters = useCallback(() => {
    setAppliedFilters(draftFilters);
    setListPage(1);
    setSelectedPopupMember(null);
    onSelectDistrictId?.(
      draftFilters.districtId === 'all' ? null : draftFilters.districtId,
    );
    panToFilters(draftFilters);
  }, [draftFilters, panToFilters, onSelectDistrictId]);

  const handleResetFilters = useCallback(() => {
    setDraftFilters(DEFAULT_FILTERS);
    setAppliedFilters(DEFAULT_FILTERS);
    setListPage(1);
    setSelectedPopupMember(null);
    onSelectDistrictId?.(null);
    fitMapToDistrictBounds(mapInstanceRef.current, null, PP_ZOOM, 48);
  }, [onSelectDistrictId]);

  const handleSelectDistrictImmediate = useCallback(
    (districtId: string) => {
      const normalized = !districtId || districtId === 'all' ? 'all' : districtId;
      const next: FilterState = {
        ...appliedFilters,
        districtId: normalized,
        communeId: 'all',
      };
      setDraftFilters(next);
      setAppliedFilters(next);
      setListPage(1);
      setSelectedPopupMember(null);
      hasFittedInitialDistrictRef.current = true;
      onSelectDistrictId?.(normalized === 'all' ? null : normalized);
      panToFilters(next);
    },
    [appliedFilters, panToFilters, onSelectDistrictId],
  );

  const handleQuickCategoryToggle = useCallback(
    (catId: BusinessCategoryId) => {
      const nextCat = appliedFilters.category === catId ? 'all' : catId;
      const next: FilterState = {...appliedFilters, category: nextCat};
      setDraftFilters(next);
      setAppliedFilters(next);
      setListPage(1);
    },
    [appliedFilters],
  );

  const handleResetMapView = useCallback(() => {
    fitMapToDistrictBounds(
      mapInstanceRef.current,
      appliedFilters.districtId === 'all' ? null : appliedFilters.districtId,
      PP_ZOOM,
      48,
    );
  }, [appliedFilters.districtId]);

  const handleZoomIn = useCallback(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.setZoom(Math.min(20, (map.getZoom() ?? PP_ZOOM) + 1));
  }, []);

  const handleZoomOut = useCallback(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.setZoom(Math.max(10, (map.getZoom() ?? PP_ZOOM) - 1));
  }, []);

  const handleRefreshData = useCallback(() => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    setSelectedPopupMember(null);
    window.setTimeout(() => {
      onRefreshMockData?.();
      setIsRefreshing(false);
    }, 350);
  }, [isRefreshing, onRefreshMockData]);

  const handleRetryMap = useCallback(() => {
    if (!GOOGLE_MAPS_API_KEY) {
      setRuntimeError('missing');
      return;
    }
    setRuntimeError(null);
    setApiLoadingStatus(APILoadingStatus.NOT_LOADED);
    setMapRetryNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!focusMember) return;
    if (isPartnerMarkerEligible(focusMember)) {
      setViewMode('map');
      setSelectedPopupMember(focusMember);
      hasFittedInitialDistrictRef.current = true;
      setDraftFilters((prev) =>
        prev.districtId !== 'all' && prev.districtId !== focusMember.districtId
          ? {...prev, districtId: focusMember.districtId, communeId: 'all'}
          : prev,
      );
      setAppliedFilters((prev) =>
        prev.districtId !== 'all' && prev.districtId !== focusMember.districtId
          ? {...prev, districtId: focusMember.districtId, communeId: 'all'}
          : prev,
      );
      if (
        externalSelectedDistrictId &&
        externalSelectedDistrictId !== focusMember.districtId
      ) {
        onSelectDistrictId?.(focusMember.districtId);
      }
      const map = mapInstanceRef.current;
      if (map) {
        map.panTo({lat: focusMember.lat as number, lng: focusMember.lng as number});
        map.setZoom(16);
      }
      onClearFocusMember?.();
    }
  }, [focusMember, onClearFocusMember, externalSelectedDistrictId, onSelectDistrictId]);

  useEffect(() => {
    if (!initialCategory) return;
    const next: FilterState = {...DEFAULT_FILTERS, category: initialCategory};
    setDraftFilters(next);
    setAppliedFilters(next);
    onSelectDistrictId?.(null);
    setViewMode('map');
    onClearInitialCategory?.();
  }, [initialCategory, onClearInitialCategory, onSelectDistrictId]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleToggleFullscreen = () => {
    if (!rootRef.current) return;
    if (!document.fullscreenElement) {
      void rootRef.current.requestFullscreen?.().catch(() => {});
    } else {
      void document.exitFullscreen?.().catch(() => {});
    }
  };

  const hasDirtyFilters = !filtersEqual(draftFilters, appliedFilters);
  const hasActiveFilters = !filtersEqual(appliedFilters, DEFAULT_FILTERS);

  const listPageSize = 15;
  const listTotalPages = Math.max(
    1,
    Math.ceil(filteredMembers.length / listPageSize),
  );
  const pagedList = filteredMembers.slice(
    (listPage - 1) * listPageSize,
    listPage * listPageSize,
  );

  const isMapLoading =
    Boolean(GOOGLE_MAPS_API_KEY) &&
    !runtimeError &&
    apiLoadingStatus !== APILoadingStatus.LOADED &&
    apiLoadingStatus !== APILoadingStatus.FAILED &&
    apiLoadingStatus !== APILoadingStatus.AUTH_FAILURE;

  const renderMapErrorOverlay = () => (
    <GoogleMapErrorOverlay
      errorKind={runtimeError}
      t={t}
      onRetry={handleRetryMap}
      onOpenFallback={() => setViewMode('list')}
      fallbackLabel={t.map.switchToListView}
    />
  );

  return (
    <div
      ref={rootRef}
      className="relative flex flex-col flex-1 min-h-0 w-full h-full bg-[#F3F5F8] overflow-hidden"
    >
      {/* Top Map Header Bar */}
      <div className="bg-white border-b border-[#E2E8F0] px-4 py-2.5 z-20 shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="hidden lg:flex items-center gap-2 pr-3 border-r border-[#E2E8F0] shrink-0">
              <MapPin className="w-4 h-4 text-[#C6A15B]" />
              <span className="text-sm font-semibold text-[#17365D] whitespace-nowrap">
                {t.map.title}
              </span>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleApplyFilters();
              }}
              className="relative w-full max-w-xs"
            >
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={draftFilters.searchQuery}
                onChange={(e) =>
                  setDraftFilters((prev) => ({
                    ...prev,
                    searchQuery: e.target.value,
                  }))
                }
                placeholder={t.map.searchPlaceholder}
                className="w-full h-9 pl-9 pr-3 text-xs bg-[#F3F5F8] border border-[#E2E8F0] rounded-md text-[#1F2937] focus:outline-none focus:bg-white focus:border-[#17365D]"
              />
            </form>

            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              className={`h-9 px-3 rounded-md border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                filtersOpen
                  ? 'bg-[#17365D] border-[#17365D] text-white'
                  : 'bg-white border-[#E2E8F0] text-[#1F2937] hover:bg-[#F3F5F8]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {filtersOpen ? t.map.hideFilters : t.map.showFilters}
            </button>

            <div className="hidden xl:flex items-center gap-2 text-xs text-[#64748B] tabular-nums pl-2 border-l border-[#E2E8F0]">
              <span className="font-semibold text-[#17365D]">
                {filteredMembers.length.toLocaleString()}
              </span>
              <span>{t.map.filteredCount}</span>
              {selectedDistrictObj && (
                <span className="px-2 py-0.5 rounded bg-[#17365D] text-white border border-[#C6A15B] font-medium inline-flex items-center gap-1.5 whitespace-nowrap">
                  <span>
                    {t.map.selectedDistrictLabel}:{' '}
                    {lang === 'km'
                      ? selectedDistrictObj.nameKm
                      : selectedDistrictObj.nameEn}{' '}
                    ·{' '}
                    {(
                      selectedDistrictSummary?.total ??
                      districtCounts[selectedDistrictObj.id] ??
                      0
                    ).toLocaleString()}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSelectDistrictImmediate('all')}
                    aria-label={t.map.clearDistrictSelection}
                    className="hover:text-[#E5C98B] cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleRefreshData}
              disabled={isRefreshing}
              className="h-9 px-2.5 rounded-md border border-[#E2E8F0] bg-white text-xs font-medium text-[#1F2937] hover:bg-[#F3F5F8] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-60"
              title={t.map.refreshData}
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#17365D] ${
                  isRefreshing ? 'animate-spin' : ''
                }`}
              />
              <span className="hidden sm:inline">
                {isRefreshing ? t.map.refreshingData : t.map.refreshData}
              </span>
            </button>

            <div className="inline-flex items-center p-0.5 bg-[#F3F5F8] border border-[#E2E8F0] rounded-md">
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`h-8 px-2.5 rounded text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  viewMode === 'map'
                    ? 'bg-white text-[#17365D] shadow-sm'
                    : 'text-[#64748B] hover:text-[#1F2937]'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" />
                {t.map.mapView}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`h-8 px-2.5 rounded text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  viewMode === 'list'
                    ? 'bg-white text-[#17365D] shadow-sm'
                    : 'text-[#64748B] hover:text-[#1F2937]'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                {t.map.listView}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 8 Selectable Integrated Map Layer Pills (list view keeps inline bar) */}
      {viewMode !== 'map' && (
        <div className="bg-[#F8FAFB] border-b border-[#E6EBF0] px-4 py-1.5 flex items-center gap-1.5 overflow-x-auto scrollbar-hide shrink-0 z-10">
          <span className="text-[11px] font-semibold text-[#64748B] whitespace-nowrap mr-1 inline-flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-[#0D8A7E]" />
            {pickLang(lang, 'Layers:', 'ស្រទាប់:', '图层:')}
          </span>
          {MAP_LAYERS.map((layer) => {
            const active = activeLayer === layer.key;
            return (
              <button
                key={layer.key}
                type="button"
                onClick={() => {
                  setActiveLayer(layer.key);
                  setListPage(1);
                  setSelectedPopupMember(null);
                }}
                className={`h-7 px-3 rounded-full text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer border ${
                  active
                    ? 'bg-[#0D8A7E] text-white border-[#0D8A7E] shadow-sm'
                    : 'bg-white text-[#475569] border-[#E6EBF0] hover:border-[#0D8A7E]/50 hover:text-[#0D8A7E]'
                }`}
              >
                {pickLang(lang, layer.en, layer.km, layer.zh)}
              </button>
            );
          })}
        </div>
      )}

      {/* Main Content: Full-Screen Google Map OR Synchronized List View */}
      {viewMode === 'map' ? (
        <div
          ref={mapWrapperRef}
          className="relative flex-1 w-full min-h-0 overflow-hidden bg-[#E5EAF0]"
        >
          {/* Floating Glassmorphic Layer Controls */}
          {!runtimeError && (
            <div
              className={`absolute top-3 right-14 z-20 pointer-events-none transition-all ${
                filtersOpen ? 'left-[314px] max-sm:left-3 max-sm:hidden' : 'left-3'
              }`}
            >
              <div className="pointer-events-auto inline-flex max-w-full items-center gap-1.5 overflow-x-auto scrollbar-hide rounded-2xl bg-white/90 backdrop-blur-md shadow-md border border-[#E6EBF0] p-1.5">
                <span className="text-[11px] font-semibold text-[#134052] whitespace-nowrap pl-1.5 pr-1 inline-flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5 text-[#0D8A7E]" />
                  <span className="hidden sm:inline">{pickLang(lang, 'Layers', 'ស្រទាប់', '图层')}</span>
                </span>
                {MAP_LAYERS.map((layer) => {
                  const active = activeLayer === layer.key;
                  return (
                    <button
                      key={layer.key}
                      type="button"
                      onClick={() => {
                        setActiveLayer(layer.key);
                        setListPage(1);
                        setSelectedPopupMember(null);
                      }}
                      className={`h-7 px-3 rounded-xl text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer border ${
                        active
                          ? 'bg-[#0D8A7E] text-white border-[#0D8A7E] shadow-sm'
                          : 'bg-white/80 text-[#475569] border-[#E6EBF0] hover:border-[#0D8A7E]/50 hover:text-[#0D8A7E]'
                      }`}
                    >
                      {pickLang(lang, layer.en, layer.km, layer.zh)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          {/* Real Google Maps Canvas */}
          {GOOGLE_MAPS_API_KEY && runtimeError !== 'missing' && (
            <APIProvider
              key={`gmp-${lang}-${mapRetryNonce}`}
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
                mapTypeId={mapType}
                gestureHandling="greedy"
                disableDefaultUI={true}
                clickableIcons={false}
                onClick={() => setSelectedPopupMember(null)}
                className="w-full h-full"
              >
                <GoogleMapBridge
                  mapInstanceRef={mapInstanceRef}
                  wrapperRef={mapWrapperRef}
                  districtSummaries={districtSummaries}
                  selectedDistrictId={
                    appliedFilters.districtId === 'all'
                      ? null
                      : appliedFilters.districtId
                  }
                  showZoneLabels={showZoneLabels}
                  onSelectDistrict={handleSelectDistrictImmediate}
                  clusterIndex={clusterIndex}
                  memberById={memberById}
                  selectedMember={selectedPopupMember}
                  onSelectMember={setSelectedPopupMember}
                  mapType={mapType}
                  lang={lang}
                  t={t}
                  onStatusUpdate={setMapStatus}
                  onApiStatusChange={setApiLoadingStatus}
                />
              </GoogleMap>
            </APIProvider>
          )}

          {/* Loading Overlay */}
          {(isMapLoading || isRefreshing) && !runtimeError && (
            <GoogleMapLoadingOverlay
              message={isRefreshing ? t.map.refreshingData : t.map.googleMapsLoading}
            />
          )}

          {/* Inline Quota Banner when Google Maps still renders partially */}
          {runtimeError === 'quota' && <GoogleMapQuotaBanner t={t} />}

          {/* Full Error Overlay for missing/auth/load failures */}
          {renderMapErrorOverlay()}

          {/* Empty Dataset or Zero Filtered Results Overlay */}
          {!runtimeError && !isMapLoading && members.length === 0 && (
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 z-20 flex justify-center px-4 pointer-events-none">
              <div className="pointer-events-auto bg-white border border-[#E2E8F0] rounded-lg shadow-lg px-5 py-4 max-w-sm text-center space-y-2.5">
                <h3 className="text-sm font-semibold text-[#17365D]">
                  {t.map.emptyDatasetTitle}
                </h3>
                <p className="text-xs text-[#64748B]">{t.map.emptyDatasetBody}</p>
                <button
                  type="button"
                  onClick={handleRefreshData}
                  className="h-8 px-3.5 rounded-md bg-[#17365D] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  {t.map.refreshData}
                </button>
              </div>
            </div>
          )}

          {!runtimeError &&
            !isMapLoading &&
            members.length > 0 &&
            mappableMembers.length === 0 && (
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 z-20 flex justify-center px-4 pointer-events-none">
                <div className="pointer-events-auto bg-white border border-[#E2E8F0] rounded-lg shadow-lg px-5 py-4 max-w-sm text-center space-y-2.5">
                  <h3 className="text-sm font-semibold text-[#17365D]">
                    {t.map.noMatchingTitle}
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    {t.map.noMatchingBody}
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="h-8 px-3.5 rounded-md bg-[#17365D] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {t.common.resetFilters}
                  </button>
                </div>
              </div>
            )}

          {/* Left Floating Filter & District Analytics Panel */}
          {filtersOpen && !runtimeError && (
            <aside className="absolute top-3 left-3 bottom-14 z-20 w-[290px] max-w-[calc(100vw-4.5rem)] bg-white/98 backdrop-blur-sm border border-[#E2E8F0] rounded-lg shadow-xl flex flex-col overflow-hidden">
              <div className="px-3.5 py-2.5 bg-[#17365D] text-white flex items-center justify-between gap-2 shrink-0 border-b-2 border-[#C6A15B]">
                <div className="flex items-center gap-2 min-w-0">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#C6A15B] shrink-0" />
                  <span className="text-xs font-semibold truncate">
                    {showDistrictAnalytics
                      ? t.map.districtAnalytics
                      : t.map.filters}
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowDistrictAnalytics((v) => !v)}
                    className={`h-6 px-2 rounded text-[10px] font-medium inline-flex items-center gap-1 cursor-pointer transition-colors ${
                      showDistrictAnalytics
                        ? 'bg-[#C6A15B] text-[#17365D]'
                        : 'bg-white/15 text-white hover:bg-white/25'
                    }`}
                  >
                    <BarChart3 className="w-3 h-3" />
                    {showDistrictAnalytics ? t.map.filters : '14'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFiltersOpen(false)}
                    aria-label={t.map.hideFilters}
                    className="p-1 rounded text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Filtered Count Summary Strip */}
              <div className="px-3.5 py-2 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between text-[11px] shrink-0">
                <span className="text-[#64748B]">{t.map.filteredCount}</span>
                <span className="font-semibold text-[#17365D] tabular-nums">
                  {filteredMembers.length.toLocaleString()} /{' '}
                  {members.length.toLocaleString()}
                </span>
              </div>

              {showDistrictAnalytics ? (
                /* 14 Phnom Penh District Analytics Selector */
                <div className="flex-1 overflow-y-auto gov-scroll p-3 space-y-1.5">
                  <button
                    type="button"
                    onClick={() => handleSelectDistrictImmediate('all')}
                    className={`w-full text-left px-2.5 py-2 rounded-md border text-xs flex items-center justify-between cursor-pointer ${
                      appliedFilters.districtId === 'all'
                        ? 'bg-[#17365D] border-[#17365D] text-white'
                        : 'bg-white border-[#E2E8F0] text-[#1F2937] hover:bg-[#F3F5F8]'
                    }`}
                  >
                    <span className="font-medium">
                      {t.map.allDistrictsSummary}
                    </span>
                    <span className="tabular-nums font-semibold">
                      {members.length.toLocaleString()}
                    </span>
                  </button>

                  {sortedDistricts.map((dist) => {
                    const count = districtCounts[dist.id] ?? 0;
                    const active = appliedFilters.districtId === dist.id;
                    const pct = Math.round((count / maxDistrictCount) * 100);
                    return (
                      <button
                        key={dist.id}
                        type="button"
                        onClick={() => handleSelectDistrictImmediate(dist.id)}
                        className={`w-full text-left px-2.5 py-2 rounded-md border cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#17365D]/8 border-[#17365D] text-[#17365D]'
                            : 'bg-white border-[#E2E8F0] text-[#1F2937] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-medium truncate">
                            {lang === 'km' ? dist.nameKm : dist.nameEn}
                          </span>
                          <span className="tabular-nums font-semibold shrink-0">
                            {count.toLocaleString()}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: active ? '#C6A15B' : '#244B75',
                            }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                /* Filter Form Controls */
                <div className="flex-1 overflow-y-auto gov-scroll p-3.5 space-y-3 text-xs">
                  {/* Fixed City Scope */}
                  <div className="px-2.5 py-1.5 rounded bg-[#F3F5F8] border border-[#E2E8F0] flex items-center justify-between">
                    <span className="text-[11px] text-[#64748B]">City</span>
                    <span className="text-[11px] font-semibold text-[#17365D]">
                      {lang === 'km'
                        ? PHNOM_PENH_CITY.nameKm
                        : PHNOM_PENH_CITY.nameEn}
                    </span>
                  </div>

                  {/* District (14 Khans) */}
                  <label className="block space-y-1">
                    <span className="text-[11px] font-medium text-[#475569]">
                      {t.common.district}
                    </span>
                    <select
                      value={draftFilters.districtId}
                      onChange={(e) =>
                        setDraftFilters((prev) => ({
                          ...prev,
                          districtId: e.target.value,
                          communeId: 'all',
                        }))
                      }
                      className="w-full h-8 px-2.5 text-xs bg-white border border-[#E2E8F0] rounded-md text-[#1F2937] focus:outline-none focus:border-[#17365D]"
                    >
                      <option value="all">{t.map.allDistricts}</option>
                      {PHNOM_PENH_DISTRICTS.map((d) => (
                        <option key={d.id} value={d.id}>
                          {lang === 'km' ? d.nameKm : d.nameEn} (
                          {(districtCounts[d.id] ?? 0).toLocaleString()})
                        </option>
                      ))}
                    </select>
                  </label>

                  {/* Commune (Sangkat) */}
                  <label className="block space-y-1">
                    <span className="text-[11px] font-medium text-[#475569]">
                      {t.common.commune}
                    </span>
                    <select
                      value={draftFilters.communeId}
                      disabled={draftFilters.districtId === 'all'}
                      onChange={(e) =>
                        setDraftFilters((prev) => ({
                          ...prev,
                          communeId: e.target.value,
                        }))
                      }
                      className="w-full h-8 px-2.5 text-xs bg-white border border-[#E2E8F0] rounded-md text-[#1F2937] disabled:bg-[#F3F5F8] disabled:text-[#94A3B8] focus:outline-none focus:border-[#17365D]"
                    >
                      <option value="all">{t.map.allCommunes}</option>
                      {availableDraftCommunes.map((c) => (
                        <option key={c.id} value={c.id}>
                          {lang === 'km' ? c.nameKm : c.nameEn}
                        </option>
                      ))}
                    </select>
                  </label>

                  {/* Business Category */}
                  <label className="block space-y-1">
                    <span className="text-[11px] font-medium text-[#475569]">
                      {t.common.category}
                    </span>
                    <select
                      value={draftFilters.category}
                      onChange={(e) =>
                        setDraftFilters((prev) => ({
                          ...prev,
                          category: e.target.value as BusinessCategoryId | 'all',
                        }))
                      }
                      className="w-full h-8 px-2.5 text-xs bg-white border border-[#E2E8F0] rounded-md text-[#1F2937] focus:outline-none focus:border-[#17365D]"
                    >
                      <option value="all">{t.map.allCategories}</option>
                      {BUSINESS_CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {lang === 'km' ? c.nameKm : c.nameEn}
                        </option>
                      ))}
                    </select>
                  </label>

                  {/* Membership Status (5 statuses) */}
                  <label className="block space-y-1">
                    <span className="text-[11px] font-medium text-[#475569]">
                      {t.common.status}
                    </span>
                    <select
                      value={draftFilters.status}
                      onChange={(e) =>
                        setDraftFilters((prev) => ({
                          ...prev,
                          status: e.target.value as MembershipStatus | 'all',
                        }))
                      }
                      className="w-full h-8 px-2.5 text-xs bg-white border border-[#E2E8F0] rounded-md text-[#1F2937] focus:outline-none focus:border-[#17365D]"
                    >
                      <option value="all">{t.map.allStatuses}</option>
                      <option value="active">{t.common.active}</option>
                      <option value="pending">{t.common.pending}</option>
                      <option value="inactive">{t.common.inactive}</option>
                      <option value="suspended">{t.common.suspended}</option>
                      <option value="expired">{t.common.expired}</option>
                    </select>
                  </label>

                  {/* GPS Verification */}
                  <label className="block space-y-1">
                    <span className="text-[11px] font-medium text-[#475569]">
                      {t.common.gpsStatus}
                    </span>
                    <select
                      value={draftFilters.gpsStatus}
                      onChange={(e) =>
                        setDraftFilters((prev) => ({
                          ...prev,
                          gpsStatus: e.target.value as GpsStatus | 'all',
                        }))
                      }
                      className="w-full h-8 px-2.5 text-xs bg-white border border-[#E2E8F0] rounded-md text-[#1F2937] focus:outline-none focus:border-[#17365D]"
                    >
                      <option value="all">{t.map.allGps}</option>
                      <option value="verified">{t.common.verified}</option>
                      <option value="unverified">{t.common.unverified}</option>
                      <option value="missing">{t.common.missing}</option>
                      <option value="invalid">{t.common.invalid}</option>
                    </select>
                  </label>

                  {hasDirtyFilters && (
                    <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded px-2.5 py-1.5">
                      {t.map.pendingChangesHint}
                    </p>
                  )}

                  {excludedCount > 0 && (
                    <div className="text-[11px] text-[#64748B] flex items-center gap-1.5 pt-0.5">
                      <Info className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>
                        {excludedCount.toLocaleString()}{' '}
                        {t.map.invalidCoordsExcluded}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Filter Action Footer */}
              <div className="p-3 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleApplyFilters}
                  className="flex-1 h-8 rounded-md bg-[#17365D] hover:bg-[#244B75] text-white text-xs font-medium cursor-pointer transition-colors"
                >
                  {t.map.applyFilters}
                </button>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  disabled={!hasActiveFilters && !hasDirtyFilters}
                  className="h-8 px-2.5 rounded-md border border-[#E2E8F0] bg-white hover:bg-[#F3F5F8] text-[#475569] text-xs font-medium cursor-pointer disabled:opacity-40 inline-flex items-center gap-1"
                  title={t.common.resetFilters}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </aside>
          )}

          {/* Right Floating Google Map Toolbar */}
          {!runtimeError && (
            <div className="absolute top-3 right-3 z-20 flex flex-col gap-2 items-end">
              {/* Map / Satellite Segmented Toggle */}
              <div className="bg-white border border-[#E2E8F0] rounded-md shadow-md p-0.5 inline-flex items-center">
                <button
                  type="button"
                  onClick={() => setMapType('roadmap')}
                  className={`h-8 px-2.5 rounded text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer ${
                    mapType === 'roadmap'
                      ? 'bg-[#17365D] text-white'
                      : 'text-[#475569] hover:bg-[#F3F5F8]'
                  }`}
                >
                  <MapIcon className="w-3.5 h-3.5" />
                  {t.map.mapTypeMap}
                </button>
                <button
                  type="button"
                  onClick={() => setMapType('satellite')}
                  className={`h-8 px-2.5 rounded text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer ${
                    mapType === 'satellite'
                      ? 'bg-[#17365D] text-white'
                      : 'text-[#475569] hover:bg-[#F3F5F8]'
                  }`}
                >
                  <Satellite className="w-3.5 h-3.5" />
                  {t.map.mapTypeSatellite}
                </button>
              </div>

              {/* Zoom Controls */}
              <div className="bg-white border border-[#E2E8F0] rounded-md shadow-md overflow-hidden flex flex-col">
                <button
                  type="button"
                  onClick={handleZoomIn}
                  title={t.map.zoomIn}
                  aria-label={t.map.zoomIn}
                  className="w-9 h-9 flex items-center justify-center text-[#1F2937] hover:bg-[#F3F5F8] border-b border-[#E2E8F0] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleZoomOut}
                  title={t.map.zoomOut}
                  aria-label={t.map.zoomOut}
                  className="w-9 h-9 flex items-center justify-center text-[#1F2937] hover:bg-[#F3F5F8] cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
              </div>

              {/* Reset View */}
              <button
                type="button"
                onClick={handleResetMapView}
                title={t.map.resetMapView}
                aria-label={t.map.resetMapView}
                className="w-9 h-9 rounded-md bg-white border border-[#E2E8F0] shadow-md flex items-center justify-center text-[#1F2937] hover:bg-[#F3F5F8] cursor-pointer"
              >
                <Crosshair className="w-4 h-4" />
              </button>

              {/* Fullscreen */}
              <button
                type="button"
                onClick={handleToggleFullscreen}
                title={isFullscreen ? t.map.exitFullscreen : t.map.fullscreen}
                aria-label={
                  isFullscreen ? t.map.exitFullscreen : t.map.fullscreen
                }
                className="w-9 h-9 rounded-md bg-white border border-[#E2E8F0] shadow-md flex items-center justify-center text-[#1F2937] hover:bg-[#F3F5F8] cursor-pointer"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>

              {/* Zone Labels Toggle */}
              <button
                type="button"
                onClick={() => setShowZoneLabels((v) => !v)}
                title={t.map.showZoneLabels}
                aria-label={t.map.showZoneLabels}
                className={`w-9 h-9 rounded-md border shadow-md flex items-center justify-center cursor-pointer ${
                  showZoneLabels
                    ? 'bg-[#17365D] border-[#17365D] text-white'
                    : 'bg-white border-[#E2E8F0] text-[#1F2937] hover:bg-[#F3F5F8]'
                }`}
              >
                <Tag className="w-4 h-4" />
              </button>

              {/* Legend Toggle */}
              <button
                type="button"
                onClick={() => setLegendVisible((v) => !v)}
                title={legendVisible ? t.map.hideLegend : t.map.showLegend}
                aria-label={legendVisible ? t.map.hideLegend : t.map.showLegend}
                className={`w-9 h-9 rounded-md border shadow-md flex items-center justify-center cursor-pointer ${
                  legendVisible
                    ? 'bg-[#17365D] border-[#17365D] text-white'
                    : 'bg-white border-[#E2E8F0] text-[#1F2937] hover:bg-[#F3F5F8]'
                }`}
              >
                <Layers className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Selected District Zone Summary Panel (when no individual partner popup is open) */}
          {!selectedPopupMember && selectedDistrictSummary && !runtimeError && (
            <SelectedDistrictSummaryPanel
              summary={selectedDistrictSummary}
              lang={lang}
              t={t}
              onClear={() => handleSelectDistrictImmediate('all')}
              className="absolute bottom-14 right-3 z-30"
            />
          )}

          {/* Selected Partner Info Popup */}
          {selectedPopupMember && !runtimeError && (
            <div className="absolute bottom-14 right-3 z-30 w-[340px] max-w-[calc(100vw-1.5rem)] bg-white border border-[#E2E8F0] rounded-lg shadow-2xl overflow-hidden">
              <div
                className="px-4 py-3 text-white flex items-start justify-between gap-2"
                style={{
                  backgroundColor: '#17365D',
                  borderBottom: `3px solid ${
                    CATEGORY_BY_ID[selectedPopupMember.category]?.color ??
                    '#C6A15B'
                  }`,
                }}
              >
                <div className="min-w-0">
                  <div className="text-[11px] text-[#C6A15B] font-mono tabular-nums">
                    {selectedPopupMember.id}
                  </div>
                  <h3 className="text-sm font-semibold text-white leading-snug truncate">
                    {lang === 'km'
                      ? selectedPopupMember.businessNameKm
                      : selectedPopupMember.businessNameEn}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPopupMember(null)}
                  aria-label={t.common.close}
                  className="p-1 rounded text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <CategoryTag
                    category={selectedPopupMember.category}
                    lang={lang}
                  />
                  <StatusTag status={selectedPopupMember.status} t={t} />
                </div>

                <div className="grid grid-cols-[84px_1fr] gap-y-1.5 gap-x-2 text-xs pt-2 border-t border-[#E2E8F0]">
                  <span className="text-[#64748B]">{t.common.owner}</span>
                  <span className="font-medium text-[#1F2937] truncate">
                    {lang === 'km'
                      ? selectedPopupMember.ownerNameKm
                      : selectedPopupMember.ownerNameEn}
                  </span>
                  <span className="text-[#64748B]">{t.common.phone}</span>
                  <span className="font-mono text-[#1F2937] tabular-nums">
                    {selectedPopupMember.phone}
                  </span>
                  <span className="text-[#64748B]">{t.common.district}</span>
                  <span className="text-[#1F2937]">
                    {lang === 'km'
                      ? DISTRICT_BY_ID[selectedPopupMember.districtId]?.nameKm
                      : DISTRICT_BY_ID[selectedPopupMember.districtId]?.nameEn}
                  </span>
                  <span className="text-[#64748B]">{t.common.address}</span>
                  <span className="text-[#1F2937] leading-snug">
                    {lang === 'km'
                      ? selectedPopupMember.addressKm
                      : selectedPopupMember.addressEn}
                  </span>
                  <span className="text-[#64748B]">{t.common.gpsStatus}</span>
                  <GpsTag status={selectedPopupMember.gpsStatus} t={t} />
                </div>

                {/* Live Recruitment Summary for Selected Partner */}
                {(() => {
                  const rec = recruitmentByPartner[selectedPopupMember.id];
                  const activeCount = rec?.activeJobs.length ?? 0;
                  const vacancies = rec?.openVacancies ?? 0;
                  const openReqs = rec?.openRequests ?? 0;
                  return (
                    <div className="p-2.5 rounded-xl bg-[#F8FAFB] border border-[#E2E8F0] space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-[#17365D]">
                          {pickLang(lang, 'Recruitment Status', 'ស្ថានភាពជ្រើសរើសបុគ្គលិក', '招聘状态')}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            activeCount > 0 || openReqs > 0
                              ? 'bg-[#0D8A7E]/12 text-[#0D8A7E]'
                              : 'bg-slate-200/70 text-slate-600'
                          }`}
                        >
                          {activeCount > 0 || openReqs > 0
                            ? pickLang(lang, 'Actively Hiring', 'កំពុងជ្រើសរើស', '正在招聘')
                            : pickLang(lang, 'Not Hiring', 'មិនទាន់ជ្រើសរើស', '暂未招聘')}
                        </span>
                      </div>
                      {(activeCount > 0 || openReqs > 0) && (
                        <div className="text-[11px] text-[#475569] space-y-0.5">
                          <div>
                            {pickLang(lang, 'Active vacancies:', 'មុខតំណែងទំនេរ:', '在招人数:')}{' '}
                            <strong className="text-[#0D8A7E] tabular-nums">{vacancies}</strong>
                            {openReqs > 0 && (
                              <span className="ml-2">
                                · {pickLang(lang, 'Requests:', 'សំណើ:', '用人申请:')}{' '}
                                <strong className="tabular-nums">{openReqs}</strong>
                              </span>
                            )}
                          </div>
                          {rec?.activeJobs.slice(0, 2).map((job) => (
                            <div key={job.id} className="truncate text-[10.5px] text-[#17365D]">
                              • {pickLang(lang, job.titleEn, job.titleKm, job.titleEn)}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}

                <div className="pt-2 flex items-center gap-2 border-t border-[#E2E8F0]">
                  <button
                    type="button"
                    onClick={() => onSelectMemberProfile(selectedPopupMember)}
                    className="flex-1 h-8 rounded-md bg-[#17365D] hover:bg-[#244B75] text-white text-xs font-medium transition-colors cursor-pointer"
                  >
                    {t.common.viewProfile}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPopupMember(null)}
                    className="h-8 px-3 rounded-md border border-[#E2E8F0] text-[#64748B] hover:text-[#1F2937] text-xs cursor-pointer"
                  >
                    {t.common.close}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Bottom Legend & Map Status Bar */}
          <div className="absolute bottom-0 inset-x-0 z-20 bg-white/95 backdrop-blur-sm border-t border-[#E2E8F0] px-4 py-1.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[11px]">
            {legendVisible ? (
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-semibold text-[#17365D] whitespace-nowrap">
                  {t.map.legend}:
                </span>
                {BUSINESS_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleQuickCategoryToggle(cat.id)}
                    className={`inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-opacity ${
                      appliedFilters.category !== 'all' &&
                      appliedFilters.category !== cat.id
                        ? 'opacity-40'
                        : 'opacity-100'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{backgroundColor: cat.color}}
                    />
                    <span className="text-[#1F2937]">
                      {lang === 'km' ? cat.nameKm : cat.nameEn}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <span className="text-[#64748B]">{t.map.demoCoordNote}</span>
            )}

            <div className="flex items-center gap-3 text-[#64748B] tabular-nums ml-auto">
              <span className="px-1.5 py-0.5 rounded bg-[#17365D]/8 text-[#17365D] font-semibold whitespace-nowrap">
                {t.map.partnerOnlyBadge}
              </span>
              <span className="hidden xl:inline text-[10.5px] text-amber-700">
                {t.map.unverifiedPinNote}
              </span>
              <span className="hidden lg:inline text-[10px] text-[#64748B] whitespace-nowrap">
                {t.map.boundaryAttribution}
              </span>
              <span className="hidden sm:inline font-mono">
                {t.map.mapStatusCenter}: {mapStatus.centerLat.toFixed(4)},{' '}
                {mapStatus.centerLng.toFixed(4)}
              </span>
              <span className="font-mono">Z{mapStatus.zoom}</span>
              <span className="font-semibold text-[#17365D]">
                {mappableMembers.length.toLocaleString()} /{' '}
                {filteredMembers.length.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      ) : (
        /* Synchronized Partner List View (Fallback & Inspection) */
        <div className="flex-1 overflow-auto gov-scroll p-4 sm:p-6">
          <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
            <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-[#475569]">
                <span className="font-semibold text-[#17365D] tabular-nums">
                  {filteredMembers.length.toLocaleString()}
                </span>
                <span>{t.map.filteredCount}</span>
              </div>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-xs font-medium text-[#17365D] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {t.common.resetFilters}
                </button>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#64748B] uppercase tracking-wider">
                    <th className="py-3 px-4 whitespace-nowrap">
                      {t.common.memberId}
                    </th>
                    <th className="py-3 px-4 whitespace-nowrap">
                      {t.common.businessName}
                    </th>
                    <th className="py-3 px-4 whitespace-nowrap">
                      {t.common.category}
                    </th>
                    <th className="py-3 px-4 whitespace-nowrap">
                      {t.common.district}
                    </th>
                    <th className="py-3 px-4 whitespace-nowrap">
                      {t.common.commune}
                    </th>
                    <th className="py-3 px-4 whitespace-nowrap">
                      {t.common.status}
                    </th>
                    <th className="py-3 px-4 whitespace-nowrap">
                      {t.common.gpsStatus}
                    </th>
                    <th className="py-3 px-4 text-right whitespace-nowrap">
                      {t.common.actions}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-xs">
                  {pagedList.map((m) => (
                    <tr
                      key={m.id}
                      className="hover:bg-[#F8FAFC] transition-colors"
                    >
                      <td className="py-2.5 px-4 font-mono text-[#17365D] font-medium tabular-nums whitespace-nowrap">
                        {m.id}
                      </td>
                      <td className="py-2.5 px-4 font-medium text-[#1F2937]">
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
                      <td className="py-2.5 px-4 text-[#475569] whitespace-nowrap">
                        {lang === 'km'
                          ? COMMUNE_BY_ID[m.communeId]?.nameKm
                          : COMMUNE_BY_ID[m.communeId]?.nameEn}
                      </td>
                      <td className="py-2.5 px-4">
                        <StatusTag status={m.status} t={t} />
                      </td>
                      <td className="py-2.5 px-4">
                        <GpsTag status={m.gpsStatus} t={t} />
                      </td>
                      <td className="py-2.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onSelectMemberProfile(m)}
                          className="text-xs font-medium text-[#17365D] hover:underline cursor-pointer"
                        >
                          {t.common.viewProfile}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {pagedList.length === 0 && (
                    <tr>
                      <td
                        colSpan={8}
                        className="py-12 text-center text-sm text-[#64748B]"
                      >
                        {t.common.noResults}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="px-4 py-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#64748B] tabular-nums">
              <span>
                {t.common.showing}{' '}
                {filteredMembers.length === 0
                  ? 0
                  : (listPage - 1) * listPageSize + 1}
                –
                {Math.min(listPage * listPageSize, filteredMembers.length)}{' '}
                {t.common.of} {filteredMembers.length.toLocaleString()}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={listPage <= 1}
                  onClick={() => setListPage((p) => p - 1)}
                  className="px-3 py-1.5 rounded border border-[#E2E8F0] bg-white hover:bg-[#F3F5F8] disabled:opacity-40 cursor-pointer"
                >
                  {t.common.previous}
                </button>
                <span>
                  {t.common.page} {listPage} / {listTotalPages}
                </span>
                <button
                  type="button"
                  disabled={listPage >= listTotalPages}
                  onClick={() => setListPage((p) => p + 1)}
                  className="px-3 py-1.5 rounded border border-[#E2E8F0] bg-white hover:bg-[#F3F5F8] disabled:opacity-40 cursor-pointer"
                >
                  {t.common.next}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
