import React, {useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {AdvancedMarker, useMap} from '@vis.gl/react-google-maps';
import type {BBox} from 'geojson';
import {
  AlertTriangle,
  Info,
  KeyRound,
  List,
  Loader2,
  Map as MapIcon,
  RefreshCw,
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
import {
  DISTRICT_BOUNDARY_BY_ID,
  type DistrictBoundaryFeature,
} from '../data/phnomPenhDistrictBoundaries';
import type {Translations} from '../data/i18n';
import type {
  BusinessCategoryId,
  DistrictDef,
  Language,
  MembershipStatus,
  PartnerMember,
} from '../types/apmp';

export const GOOGLE_MAPS_API_KEY = (
  import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined
)?.trim();

/**
 * Optional Cloud-styled Map ID configured in Google Cloud Console with
 * business POIs hidden. When unset, maps use raster mode with
 * PARTNER_ONLY_MAP_STYLES so all non-partner POIs are hidden immediately.
 */
export const GOOGLE_CLOUD_MAP_ID = (
  import.meta.env.VITE_GOOGLE_MAPS_MAP_ID as string | undefined
)?.trim() || undefined;

export const HAS_CLOUD_MAP_ID = Boolean(GOOGLE_CLOUD_MAP_ID);

export const GMP_ATTRIBUTION_IDS: string[] = ['gmp_mcp_codeassist_v1_aistudio'];

export const PP_CENTER = {
  lat: PHNOM_PENH_CITY.center[0],
  lng: PHNOM_PENH_CITY.center[1],
};

export const PP_ZOOM = PHNOM_PENH_CITY.defaultZoom;

export const QUOTA_GUIDE_URL =
  'https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors';

/**
 * Strict Partner-Only base map style:
 * Hides non-partner business POIs, public place icons, transit clutter, and
 * unnecessary labels while keeping essential roads, district boundaries,
 * parks, waterways, and Phnom Penh geographic context readable.
 */
export const PARTNER_ONLY_MAP_STYLES: google.maps.MapTypeStyle[] = [
  {
    featureType: 'poi.business',
    stylers: [{visibility: 'off'}],
  },
  {
    featureType: 'poi.attraction',
    stylers: [{visibility: 'off'}],
  },
  {
    featureType: 'poi.medical',
    stylers: [{visibility: 'off'}],
  },
  {
    featureType: 'poi.place_of_worship',
    stylers: [{visibility: 'off'}],
  },
  {
    featureType: 'poi.school',
    stylers: [{visibility: 'off'}],
  },
  {
    featureType: 'poi.sports_complex',
    stylers: [{visibility: 'off'}],
  },
  {
    featureType: 'poi.government',
    elementType: 'labels.icon',
    stylers: [{visibility: 'off'}],
  },
  {
    featureType: 'poi.government',
    elementType: 'labels.text',
    stylers: [{visibility: 'off'}],
  },
  {
    featureType: 'poi.park',
    elementType: 'labels',
    stylers: [{visibility: 'off'}],
  },
  {
    featureType: 'poi',
    elementType: 'labels.icon',
    stylers: [{visibility: 'off'}],
  },
  {
    featureType: 'transit',
    stylers: [{visibility: 'off'}],
  },
  {
    featureType: 'road',
    elementType: 'labels.icon',
    stylers: [{visibility: 'off'}],
  },
  {
    featureType: 'administrative.land_parcel',
    elementType: 'labels',
    stylers: [{visibility: 'off'}],
  },
  {
    featureType: 'landscape.natural',
    elementType: 'geometry.fill',
    stylers: [{color: '#f1f5f9'}],
  },
  {
    featureType: 'water',
    elementType: 'geometry.fill',
    stylers: [{color: '#cfe0ef'}],
  },
];

export const ALLOWED_MAP_MEMBERSHIP_STATUSES: ReadonlySet<MembershipStatus> =
  new Set<MembershipStatus>([
    'active',
    'pending',
    'inactive',
    'suspended',
    'expired',
  ]);

const PHNOM_PENH_BOUNDS = {
  minLat: 11.35,
  maxLat: 11.82,
  minLng: 104.68,
  maxLng: 105.15,
};

export type GmpErrorKind = 'missing' | 'auth' | 'quota' | 'load' | null;

export function isValidCoordinate(
  lat: number | null,
  lng: number | null,
): boolean {
  if (lat === null || lng === null) return false;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return false;
  return true;
}

export function isPartnerInPhnomPenhBounds(
  lat: number | null,
  lng: number | null,
): boolean {
  if (!isValidCoordinate(lat, lng)) return false;
  const latNum = lat as number;
  const lngNum = lng as number;
  return (
    latNum >= PHNOM_PENH_BOUNDS.minLat &&
    latNum <= PHNOM_PENH_BOUNDS.maxLat &&
    lngNum >= PHNOM_PENH_BOUNDS.minLng &&
    lngNum <= PHNOM_PENH_BOUNDS.maxLng
  );
}

/**
 * Verifies a record is an officially registered, non-deleted, non-archived
 * association partner belonging to a valid Phnom Penh district/commune and
 * category with an allowed membership status.
 */
export function isRegisteredEligiblePartner(member: PartnerMember): boolean {
  if (!member || typeof member.id !== 'string' || !member.id.trim()) {
    return false;
  }
  const maybeFlags = member as PartnerMember & {
    isDeleted?: boolean;
    isArchived?: boolean;
  };
  if (maybeFlags.isDeleted === true || maybeFlags.isArchived === true) {
    return false;
  }
  if (!member.licenseNo || !member.licenseNo.trim()) return false;
  if (!member.businessNameEn?.trim() && !member.businessNameKm?.trim()) {
    return false;
  }
  if (!CATEGORY_BY_ID[member.category]) return false;
  if (!ALLOWED_MAP_MEMBERSHIP_STATUSES.has(member.status)) return false;
  if (!DISTRICT_BY_ID[member.districtId]) return false;
  const commune = COMMUNE_BY_ID[member.communeId];
  if (!commune || commune.districtId !== member.districtId) return false;
  return true;
}

/**
 * Verifies a registered partner is eligible to render as a geographic marker
 * inside Phnom Penh bounds. Unverified GPS records are still distinguishable
 * via isVerifiedGpsPartner().
 */
export function isPartnerMarkerEligible(member: PartnerMember): boolean {
  if (!isRegisteredEligiblePartner(member)) return false;
  if (member.gpsStatus !== 'verified' && member.gpsStatus !== 'unverified') {
    return false;
  }
  return isPartnerInPhnomPenhBounds(member.lat, member.lng);
}

export function isVerifiedGpsPartner(member: PartnerMember): boolean {
  return isPartnerMarkerEligible(member) && member.gpsStatus === 'verified';
}

export function formatCompactCount(count: number): string {
  if (count >= 1000) {
    const val = count / 1000;
    return `${val >= 10 ? val.toFixed(0) : val.toFixed(1)}K`;
  }
  return count.toLocaleString();
}

export function useGmpRuntimeError(): [
  GmpErrorKind,
  React.Dispatch<React.SetStateAction<GmpErrorKind>>,
] {
  const [runtimeError, setRuntimeError] = useState<GmpErrorKind>(
    GOOGLE_MAPS_API_KEY ? null : 'missing',
  );

  useEffect(() => {
    if (!GOOGLE_MAPS_API_KEY) {
      setRuntimeError('missing');
      return;
    }
    const handler = (event: Event) => {
      const custom = event as CustomEvent<{type?: GmpErrorKind}>;
      if (custom.detail?.type) {
        setRuntimeError(custom.detail.type);
      }
    };
    window.addEventListener('gmp-runtime-error', handler);
    return () => window.removeEventListener('gmp-runtime-error', handler);
  }, []);

  return [runtimeError, setRuntimeError];
}

export interface MapViewportState {
  bbox: BBox;
  zoom: number;
  centerLat: number;
  centerLng: number;
}

export function useMapViewportAndResize(
  wrapperRef: React.RefObject<HTMLDivElement | null>,
  defaultZoom: number,
  mapInstanceRef?: React.MutableRefObject<google.maps.Map | null>,
): MapViewportState {
  const map = useMap();
  const [viewport, setViewport] = useState<MapViewportState>({
    bbox: [104.72, 11.4, 105.12, 11.73],
    zoom: defaultZoom,
    centerLat: PP_CENTER.lat,
    centerLng: PP_CENTER.lng,
  });

  useEffect(() => {
    if (mapInstanceRef) {
      mapInstanceRef.current = map ?? null;
    }
    if (!map) return;

    const readViewport = () => {
      const bounds = map.getBounds();
      const zoom = map.getZoom() ?? defaultZoom;
      const center = map.getCenter();
      if (!bounds) {
        if (center) {
          setViewport((prev) => ({
            ...prev,
            zoom: Math.round(zoom),
            centerLat: center.lat(),
            centerLng: center.lng(),
          }));
        }
        return;
      }
      const sw = bounds.getSouthWest();
      const ne = bounds.getNorthEast();
      const pad = (360 / (Math.pow(2, zoom) * 256)) * 48;
      setViewport({
        bbox: [
          sw.lng() - pad,
          Math.max(-90, sw.lat() - pad),
          ne.lng() + pad,
          Math.min(90, ne.lat() + pad),
        ],
        zoom: Math.round(zoom),
        centerLat: center?.lat() ?? PP_CENTER.lat,
        centerLng: center?.lng() ?? PP_CENTER.lng,
      });
    };

    const idleListener = map.addListener('idle', readViewport);
    readViewport();

    const el = wrapperRef.current;
    let ro: ResizeObserver | null = null;
    if (el && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        if (window.google?.maps?.event) {
          window.google.maps.event.trigger(map, 'resize');
        }
      });
      ro.observe(el);
    }

    return () => {
      idleListener.remove();
      ro?.disconnect();
      if (mapInstanceRef && mapInstanceRef.current === map) {
        mapInstanceRef.current = null;
      }
    };
  }, [map, wrapperRef, defaultZoom, mapInstanceRef]);

  return viewport;
}

/**
 * Custom HTML marker overlay backed by google.maps.OverlayView when rendering
 * in raster partner-only styled mode (without a Cloud Map ID). Ensures zero
 * deprecated google.maps.Marker usage while immediately applying
 * PARTNER_ONLY_MAP_STYLES to hide all non-partner business POIs.
 */
interface PartnerMapMarkerProps {
  position: {lat: number; lng: number};
  zIndex?: number;
  title?: string;
  onClick?: () => void;
  children: React.ReactNode;
}

const RasterOverlayMarker: React.FC<PartnerMapMarkerProps> = ({
  position,
  zIndex = 10,
  title,
  onClick,
  children,
}) => {
  const map = useMap();
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const overlayRef = useRef<google.maps.OverlayView | null>(null);
  const posRef = useRef(position);
  const onClickRef = useRef(onClick);

  useEffect(() => {
    posRef.current = position;
    overlayRef.current?.draw();
  }, [position.lat, position.lng, position]);

  useEffect(() => {
    onClickRef.current = onClick;
  }, [onClick]);

  useEffect(() => {
    if (!map || !window.google?.maps?.OverlayView) return;

    const div = document.createElement('div');
    div.style.position = 'absolute';
    div.style.transform = 'translate(-50%, -50%)';
    div.style.cursor = 'pointer';
    div.style.zIndex = String(zIndex);
    if (title) div.title = title;

    const handleClick = (e: MouseEvent) => {
      e.stopPropagation();
      onClickRef.current?.();
    };
    div.addEventListener('click', handleClick);

    class HtmlOverlay extends window.google.maps.OverlayView {
      onAdd() {
        const panes = this.getPanes();
        panes?.overlayMouseTarget.appendChild(div);
        setContainer(div);
      }
      draw() {
        const projection = this.getProjection();
        if (!projection) return;
        const point = projection.fromLatLngToDivPixel(
          new window.google.maps.LatLng(posRef.current.lat, posRef.current.lng),
        );
        if (!point) return;
        div.style.left = `${point.x}px`;
        div.style.top = `${point.y}px`;
      }
      onRemove() {
        div.removeEventListener('click', handleClick);
        div.remove();
        setContainer(null);
      }
    }

    const overlay = new HtmlOverlay();
    overlay.setMap(map);
    overlayRef.current = overlay;

    return () => {
      overlay.setMap(null);
      overlayRef.current = null;
    };
  }, [map, title, zIndex]);

  useEffect(() => {
    if (container) {
      container.style.zIndex = String(zIndex);
      if (title) container.title = title;
    }
  }, [container, zIndex, title]);

  return container ? createPortal(children, container) : null;
};

export const PartnerMapMarker: React.FC<PartnerMapMarkerProps> = (props) => {
  if (HAS_CLOUD_MAP_ID) {
    return (
      <AdvancedMarker
        position={props.position}
        zIndex={props.zIndex}
        title={props.title}
        onClick={props.onClick}
      >
        {props.children}
      </AdvancedMarker>
    );
  }
  return <RasterOverlayMarker {...props} />;
};

export const DistrictHighlightCircle: React.FC<{
  district: DistrictDef | null;
}> = ({district}) => {
  const map = useMap();
  const circleRef = useRef<google.maps.Circle | null>(null);

  useEffect(() => {
    if (circleRef.current) {
      circleRef.current.setMap(null);
      circleRef.current = null;
    }
    if (!map || !district || !window.google?.maps?.Circle) return;

    const radiusMeters = Math.min(
      4600,
      Math.max(1250, Math.sqrt(district.areaKm2 / Math.PI) * 760),
    );
    const circle = new window.google.maps.Circle({
      map,
      center: {lat: district.lat, lng: district.lng},
      radius: radiusMeters,
      strokeColor: '#17365D',
      strokeOpacity: 0.85,
      strokeWeight: 2,
      fillColor: '#244B75',
      fillOpacity: 0.11,
      clickable: false,
      zIndex: 1,
    });
    circleRef.current = circle;

    return () => {
      circle.setMap(null);
      if (circleRef.current === circle) {
        circleRef.current = null;
      }
    };
  }, [map, district]);

  return null;
};

export const PartnerPinDot: React.FC<{
  color: string;
  selected?: boolean;
  unverified?: boolean;
  label: string;
}> = ({color, selected = false, unverified = false, label}) => {
  const size = selected ? 22 : 16;
  const border = selected
    ? '3px solid #C6A15B'
    : unverified
      ? '2px dashed #FEF08A'
      : '2px solid #FFFFFF';

  return (
    <button
      type="button"
      className="rounded-full cursor-pointer transition-transform hover:scale-125 focus:outline-none flex items-center justify-center"
      style={{
        width: size,
        height: size,
        backgroundColor: color,
        opacity: unverified && !selected ? 0.85 : 1,
        border,
        boxShadow: selected
          ? '0 0 0 4px rgba(198,161,91,0.35), 0 4px 10px rgba(23,54,93,0.45)'
          : '0 2px 5px rgba(15,23,42,0.35)',
      }}
      aria-label={label}
    />
  );
};

export const ClusterCountBubble: React.FC<{
  count: number;
  ringColor?: string;
  coreColor?: string;
  borderColor?: string;
  sizeOverride?: number;
}> = ({count, ringColor, coreColor, borderColor, sizeOverride}) => {
  const outerSize =
    sizeOverride ??
    (count >= 1000 ? 52 : count >= 250 ? 44 : count >= 50 ? 38 : 32);
  const innerSize = outerSize - 8;
  const resolvedCore = coreColor ?? (count >= 500 ? '#17365D' : '#244B75');
  const resolvedRing =
    ringColor ??
    (count >= 500
      ? 'rgba(198, 161, 91, 0.30)'
      : 'rgba(36, 75, 117, 0.20)');
  const resolvedBorder =
    borderColor ?? (count >= 500 ? '#C6A15B' : '#FFFFFF');

  return (
    <button
      type="button"
      className="flex items-center justify-center rounded-full cursor-pointer transition-transform hover:scale-110 focus:outline-none"
      style={{
        width: outerSize,
        height: outerSize,
        backgroundColor: resolvedRing,
      }}
    >
      <span
        className="flex items-center justify-center rounded-full text-white font-semibold tabular-nums shadow-md"
        style={{
          width: innerSize,
          height: innerSize,
          backgroundColor: resolvedCore,
          border: `2px solid ${resolvedBorder}`,
          fontSize: count >= 1000 ? 11.5 : 11,
        }}
      >
        {formatCompactCount(count)}
      </span>
    </button>
  );
};

export const GoogleMapLoadingOverlay: React.FC<{message: string}> = ({
  message,
}) => (
  <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#F3F5F8]/75 backdrop-blur-[1px] pointer-events-none">
    <div className="bg-white border border-[#E2E8F0] rounded-lg shadow-lg px-5 py-3.5 flex items-center gap-3">
      <Loader2 className="w-4 h-4 text-[#17365D] animate-spin" />
      <span className="text-xs font-medium text-[#17365D]">{message}</span>
    </div>
  </div>
);

export const GoogleMapQuotaBanner: React.FC<{t: Translations}> = ({t}) => (
  <div className="absolute top-3 left-1/2 -translate-x-1/2 z-40 bg-amber-50 border border-amber-300 text-amber-900 rounded-md shadow-md px-3.5 py-2 flex items-center gap-2 text-xs max-w-[92%]">
    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
    <span className="font-medium truncate">{t.map.quotaErrorTitle}:</span>
    <a
      href={QUOTA_GUIDE_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="underline font-semibold whitespace-nowrap"
    >
      {t.map.quotaErrorLinkLabel}
    </a>
  </div>
);

export const GoogleMapErrorOverlay: React.FC<{
  errorKind: GmpErrorKind;
  t: Translations;
  compact?: boolean;
  onRetry?: () => void;
  onOpenFallback?: () => void;
  fallbackLabel?: string;
}> = ({errorKind, t, compact = false, onRetry, onOpenFallback, fallbackLabel}) => {
  if (!errorKind) return null;

  const cfg =
    errorKind === 'missing'
      ? {
          icon: KeyRound,
          title: t.map.missingApiKeyTitle,
          body: t.map.missingApiKeyBody,
          hint: t.map.missingApiKeyHint,
          accent: 'text-[#17365D]',
          bg: 'bg-[#17365D]/10',
        }
      : errorKind === 'quota'
        ? {
            icon: AlertTriangle,
            title: t.map.quotaErrorTitle,
            body: t.map.quotaErrorBody,
            hint: '',
            accent: 'text-amber-700',
            bg: 'bg-amber-50',
          }
        : errorKind === 'auth'
          ? {
              icon: AlertTriangle,
              title: t.map.authErrorTitle,
              body: t.map.authErrorBody,
              hint: t.map.missingApiKeyHint,
              accent: 'text-red-700',
              bg: 'bg-red-50',
            }
          : {
              icon: AlertTriangle,
              title: t.map.loadErrorTitle,
              body: t.map.loadErrorBody,
              hint: '',
              accent: 'text-red-700',
              bg: 'bg-red-50',
            };

  const Icon = cfg.icon;

  return (
    <div
      className={`absolute inset-0 z-30 flex items-center justify-center bg-[#F3F5F8]/95 backdrop-blur-sm ${
        compact ? 'p-3' : 'p-6'
      }`}
    >
      <div className="w-full max-w-lg bg-white border border-[#E2E8F0] rounded-lg shadow-xl overflow-hidden">
        {!compact && (
          <div className="px-5 py-3.5 bg-[#17365D] border-b-2 border-[#C6A15B] flex items-center gap-2.5 text-white">
            <MapIcon className="w-4 h-4 text-[#C6A15B] shrink-0" />
            <span className="text-sm font-semibold">{t.map.title}</span>
          </div>
        )}
        <div className={compact ? 'p-4 space-y-3' : 'p-6 space-y-4'}>
          <div className="flex items-start gap-3">
            <div className={`p-2 rounded-lg shrink-0 ${cfg.bg}`}>
              <Icon className={`w-4 h-4 ${cfg.accent}`} />
            </div>
            <div className="space-y-1 min-w-0">
              <h3 className="text-xs sm:text-sm font-semibold text-[#1F2937]">
                {cfg.title}
              </h3>
              <p className="text-xs text-[#475569] leading-relaxed">
                {cfg.body}
              </p>
              {!compact && cfg.hint && (
                <p className="text-[11px] text-[#64748B] leading-relaxed pt-1">
                  {cfg.hint}
                </p>
              )}
            </div>
          </div>

          {errorKind === 'quota' && (
            <a
              href={QUOTA_GUIDE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#17365D] hover:underline"
            >
              <Info className="w-3.5 h-3.5" />
              {t.map.quotaErrorLinkLabel}
            </a>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E2E8F0]">
            {onOpenFallback && (
              <button
                type="button"
                onClick={onOpenFallback}
                className="h-8 px-3.5 rounded-md bg-[#17365D] hover:bg-[#244B75] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <List className="w-3.5 h-3.5" />
                {fallbackLabel ?? t.map.switchToListView}
              </button>
            )}
            {errorKind !== 'missing' && onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="h-8 px-3 rounded-md border border-[#E2E8F0] bg-white hover:bg-[#F3F5F8] text-[#1F2937] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {t.map.retryMap}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  Real OSM Phnom Penh District Zone Polygon Layer & Shared Summary Helpers  */
/* -------------------------------------------------------------------------- */

export interface DistrictZoneSummary {
  district: DistrictDef;
  boundary: DistrictBoundaryFeature;
  total: number;
  active: number;
  gpsVerified: number;
  categoriesCount: number;
  byCategory: Record<BusinessCategoryId, number>;
}

/**
 * Harmonized 14-district GIS zone palette ensuring every Phnom Penh Khan has
 * a distinct, readable translucent color and adjacent districts never share
 * the same hue. Works clearly on both Roadmap and Satellite/Hybrid base maps.
 */
export const DISTRICT_ZONE_COLORS: Readonly<Record<string, string>> = {
  'chamkar-mon': '#2563EB', // Royal Blue
  'daun-penh': '#D97706', // Heritage Amber
  'prampir-meakkakra': '#DC2626', // Civic Crimson
  'tuol-kouk': '#0D9488', // Teal
  'dangkao': '#4F46E5', // Indigo
  'mean-chey': '#059669', // Emerald
  'russey-keo': '#7C3AED', // Violet
  'sen-sok': '#0284C7', // Sky Cobalt
  'por-sen-chey': '#EA580C', // Burnt Orange
  'chroy-changvar': '#0891B2', // River Cyan
  'prek-pnov': '#65A30D', // Olive Lime
  'chbar-ampov': '#DB2777', // Rose Magenta
  'boeng-keng-kang': '#9333EA', // Royal Purple
  'kamboul': '#CA8A04', // Warm Ochre
};

const FALLBACK_ZONE_PALETTE = Object.values(DISTRICT_ZONE_COLORS);

export function getDistrictZoneColor(districtId: string, fallbackIdx = 0): string {
  return (
    DISTRICT_ZONE_COLORS[districtId] ??
    FALLBACK_ZONE_PALETTE[fallbackIdx % FALLBACK_ZONE_PALETTE.length]
  );
}

/**
 * Subtle overview-only label nudges (applied exclusively at zoom <= 12) so the
 * 5 compact central Khans never stack their labels on top of one another.
 */
const OVERVIEW_LABEL_OFFSETS: Readonly<Record<string, {dLat: number; dLng: number}>> = {
  'tuol-kouk': {dLat: 0.005, dLng: -0.011},
  'daun-penh': {dLat: 0.009, dLng: 0.01},
  'prampir-meakkakra': {dLat: 0.002, dLng: 0.002},
  'boeng-keng-kang': {dLat: -0.003, dLng: -0.008},
  'chamkar-mon': {dLat: -0.007, dLng: 0.014},
};

const EMPTY_CATEGORY_COUNTS = (): Record<BusinessCategoryId, number> => ({
  restaurant: 0,
  cafe: 0,
  ktv: 0,
  pub: 0,
  club: 0,
  shop: 0,
});

/**
 * Single authoritative district-level partner counter shared by both the
 * Dashboard Overview Map and the Full-Screen Partner Map. Strictly filters
 * via isRegisteredEligiblePartner() and always returns all 14 Phnom Penh
 * districts so every boundary polygon remains visible and clickable.
 */
export function computeDistrictZoneSummaries(
  members: PartnerMember[],
): DistrictZoneSummary[] {
  const agg: Record<string, DistrictZoneSummary> = {};

  for (const district of PHNOM_PENH_DISTRICTS) {
    const boundary = DISTRICT_BOUNDARY_BY_ID[district.id];
    if (!boundary) continue;
    agg[district.id] = {
      district,
      boundary,
      total: 0,
      active: 0,
      gpsVerified: 0,
      categoriesCount: 0,
      byCategory: EMPTY_CATEGORY_COUNTS(),
    };
  }

  for (const m of members) {
    if (!isRegisteredEligiblePartner(m)) continue;
    const s = agg[m.districtId];
    if (!s) continue;
    s.total++;
    if (m.status === 'active') s.active++;
    if (m.gpsStatus === 'verified') s.gpsVerified++;
    s.byCategory[m.category]++;
  }

  return PHNOM_PENH_DISTRICTS.map((d) => {
    const s = agg[d.id];
    if (!s) return null;
    s.categoriesCount = BUSINESS_CATEGORIES.filter(
      (c) => s.byCategory[c.id] > 0,
    ).length;
    return s;
  }).filter((s): s is DistrictZoneSummary => s !== null);
}

/**
 * Smoothly frames a selected Phnom Penh district's real boundary bounding box,
 * or returns to the city-wide overview when cleared.
 */
export function fitMapToDistrictBounds(
  map: google.maps.Map | null,
  districtId: string | null | undefined,
  defaultZoom: number,
  padding = 36,
): void {
  if (!map) return;
  if (!districtId || districtId === 'all') {
    map.panTo(PP_CENTER);
    map.setZoom(defaultZoom);
    return;
  }
  const boundary = DISTRICT_BOUNDARY_BY_ID[districtId];
  if (boundary && window.google?.maps?.LatLngBounds) {
    const {south, north, west, east} = boundary.bounds;
    const bounds = new window.google.maps.LatLngBounds(
      {lat: south, lng: west},
      {lat: north, lng: east},
    );
    map.fitBounds(bounds, padding);
    return;
  }
  const district = DISTRICT_BY_ID[districtId];
  if (district) {
    map.panTo({lat: district.lat, lng: district.lng});
    map.setZoom(13);
  }
}

export interface DistrictZonePolygonLayerProps {
  summaries: DistrictZoneSummary[];
  selectedDistrictId: string | null;
  zoom: number;
  lang: Language;
  t: Translations;
  showLabels?: boolean;
  onSelectDistrict: (districtId: string) => void;
  compactLabels?: boolean;
}

export const DistrictZonePolygonLayer: React.FC<DistrictZonePolygonLayerProps> = ({
  summaries,
  selectedDistrictId,
  zoom,
  lang,
  t,
  showLabels = true,
  onSelectDistrict,
  compactLabels = false,
}) => {
  const map = useMap();
  const polygonsRef = useRef<Record<string, google.maps.Polygon>>({});
  const onSelectRef = useRef(onSelectDistrict);
  const [hoveredDistrictId, setHoveredDistrictId] = useState<string | null>(
    null,
  );
  const [isSatellite, setIsSatellite] = useState(false);

  useEffect(() => {
    onSelectRef.current = onSelectDistrict;
  }, [onSelectDistrict]);

  // Adapt zone contrast automatically when user toggles Roadmap vs Satellite/Hybrid
  useEffect(() => {
    if (!map) return;
    const syncMapType = () => {
      const mt = map.getMapTypeId();
      setIsSatellite(mt === 'satellite' || mt === 'hybrid');
    };
    syncMapType();
    const listener = map.addListener('maptypeid_changed', syncMapType);
    return () => {
      listener.remove();
    };
  }, [map]);

  // Create real OSM boundary polygons once per map instance
  useEffect(() => {
    if (!map || !window.google?.maps?.Polygon) return;

    const created: Record<string, google.maps.Polygon> = {};
    const listeners: google.maps.MapsEventListener[] = [];

    summaries.forEach((summary, idx) => {
      const id = summary.district.id;
      const baseColor = getDistrictZoneColor(id, idx);
      const polygon = new window.google.maps.Polygon({
        map,
        paths: summary.boundary.rings,
        fillColor: baseColor,
        fillOpacity: 0.22,
        strokeColor: baseColor,
        strokeOpacity: 0.88,
        strokeWeight: 2,
        clickable: true,
        zIndex: 10,
      });

      listeners.push(
        polygon.addListener('click', () => {
          onSelectRef.current(id);
        }),
      );
      listeners.push(
        polygon.addListener('mouseover', () => {
          setHoveredDistrictId(id);
        }),
      );
      listeners.push(
        polygon.addListener('mouseout', () => {
          setHoveredDistrictId((prev) => (prev === id ? null : prev));
        }),
      );

      created[id] = polygon;
    });

    polygonsRef.current = created;

    return () => {
      for (const l of listeners) l.remove();
      for (const poly of Object.values(created)) {
        poly.setMap(null);
      }
      polygonsRef.current = {};
    };
    // Intentionally recreate only when map instance changes; styles update below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map]);

  // Dynamically restyle polygons for base map type, density, hover, selection, and zoom
  useEffect(() => {
    const polys = polygonsRef.current;
    if (Object.keys(polys).length === 0) return;

    const maxTotal = Math.max(1, ...summaries.map((s) => s.total));
    const hasSelection = Boolean(selectedDistrictId && selectedDistrictId !== 'all');

    summaries.forEach((summary, idx) => {
      const id = summary.district.id;
      const poly = polys[id];
      if (!poly) return;

      const isSelected = hasSelection && id === selectedDistrictId;
      const isHovered = id === hoveredDistrictId;
      const baseColor = getDistrictZoneColor(id, idx);
      const densityRatio = Math.sqrt(summary.total / maxTotal);

      if (isSelected) {
        poly.setOptions({
          fillColor: baseColor,
          fillOpacity: zoom >= 14 ? 0.14 : isSatellite ? 0.36 : 0.28,
          strokeColor: isSatellite ? '#FBBF24' : '#C6A15B',
          strokeOpacity: 1,
          strokeWeight: 3.6,
          zIndex: 60,
        });
      } else if (hasSelection) {
        if (isHovered) {
          poly.setOptions({
            fillColor: baseColor,
            fillOpacity: isSatellite ? 0.3 : 0.24,
            strokeColor: isSatellite ? '#FFFFFF' : baseColor,
            strokeOpacity: 0.95,
            strokeWeight: 2.4,
            zIndex: 40,
          });
        } else {
          poly.setOptions({
            fillColor: isSatellite ? '#0F172A' : '#64748B',
            fillOpacity: isSatellite ? 0.18 : 0.06,
            strokeColor: isSatellite ? '#E2E8F0' : '#94A3B8',
            strokeOpacity: isSatellite ? 0.55 : 0.34,
            strokeWeight: 1.2,
            zIndex: 5,
          });
        }
      } else if (isHovered) {
        poly.setOptions({
          fillColor: baseColor,
          fillOpacity: isSatellite ? 0.44 : 0.34,
          strokeColor: isSatellite ? '#FDE68A' : '#17365D',
          strokeOpacity: 1,
          strokeWeight: 3,
          zIndex: 45,
        });
      } else {
        poly.setOptions({
          fillColor: baseColor,
          fillOpacity:
            zoom >= 14
              ? isSatellite
                ? 0.14
                : 0.09
              : isSatellite
                ? 0.24 + densityRatio * 0.12
                : 0.16 + densityRatio * 0.11,
          strokeColor: isSatellite ? '#FFFFFF' : baseColor,
          strokeOpacity: zoom >= 14 ? 0.65 : isSatellite ? 0.92 : 0.88,
          strokeWeight: zoom >= 14 ? 1.5 : isSatellite ? 2.1 : 1.9,
          zIndex: 10 + Math.round(densityRatio * 10),
        });
      }
    });
  }, [summaries, selectedDistrictId, hoveredDistrictId, zoom, isSatellite]);

  if (!showLabels) return null;

  const hasSelection = Boolean(selectedDistrictId && selectedDistrictId !== 'all');

  return (
    <>
      {summaries.map((summary, idx) => {
        const id = summary.district.id;
        const zoneColor = getDistrictZoneColor(id, idx);
        const isSelected = hasSelection && id === selectedDistrictId;
        const isHovered = id === hoveredDistrictId;

        // Hide central floating label on selected district when deeply zoomed in
        // so it never covers individual business pins.
        if (isSelected && zoom >= 15) return null;
        // At very deep zoom with no selection, hide tiny floating zone labels
        if (!hasSelection && zoom >= 16) return null;

        const name =
          lang === 'km' ? summary.district.nameKm : summary.district.nameEn;

        // Apply slight overview-only nudges so the 5 compact central Khans stay readable
        const offset = zoom <= 12 ? OVERVIEW_LABEL_OFFSETS[id] : undefined;
        const labelPos = offset
          ? {
              lat: summary.boundary.centroid.lat + offset.dLat,
              lng: summary.boundary.centroid.lng + offset.dLng,
            }
          : summary.boundary.centroid;

        return (
          <PartnerMapMarker
            key={`zone-lbl-${id}`}
            position={labelPos}
            zIndex={isSelected ? 340 : isHovered ? 320 : 120 + Math.min(summary.total, 150)}
            onClick={() => onSelectDistrict(id)}
            title={`${summary.district.nameEn}: ${summary.total.toLocaleString()} ${t.map.partnersShort}`}
          >
            <button
              type="button"
              onMouseEnter={() => setHoveredDistrictId(id)}
              onMouseLeave={() =>
                setHoveredDistrictId((prev) => (prev === id ? null : prev))
              }
              className={`flex items-center gap-1.5 rounded-md border text-left cursor-pointer transition-all focus:outline-none select-none ${
                compactLabels ? 'px-1.5 py-0.5' : 'px-2 py-1'
              } ${
                isSelected
                  ? 'bg-[#17365D]/96 text-white border-[#FBBF24] ring-2 ring-[#FBBF24]/45 shadow-xl scale-105'
                  : isHovered
                    ? 'bg-[#17365D]/95 text-white border-[#FDE68A] shadow-lg scale-105'
                    : hasSelection
                      ? isSatellite
                        ? 'bg-slate-900/72 text-slate-200 border-white/25 backdrop-blur-[2px] opacity-80 hover:opacity-100 hover:bg-[#17365D] hover:text-white hover:border-[#FBBF24]'
                        : 'bg-white/85 text-[#475569] border-[#CBD5E1]/90 opacity-70 hover:opacity-100 hover:bg-[#17365D] hover:text-white hover:border-[#C6A15B]'
                      : isSatellite
                        ? 'bg-slate-950/82 text-white border-white/35 shadow-md backdrop-blur-[2px] hover:bg-[#17365D] hover:border-[#FBBF24]'
                        : 'bg-white/95 text-[#17365D] border-slate-200 shadow-sm hover:bg-[#17365D] hover:text-white'
              }`}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0 ring-1 ring-white/80"
                style={{backgroundColor: zoneColor}}
              />
              <span className="flex flex-col leading-tight">
                <span
                  className={`font-semibold whitespace-nowrap ${
                    compactLabels ? 'text-[9.5px]' : 'text-[10.5px]'
                  }`}
                >
                  {name}
                </span>
                <span
                  className={`whitespace-nowrap tabular-nums font-medium ${
                    compactLabels ? 'text-[8.5px]' : 'text-[9.5px]'
                  } ${
                    isSelected || isHovered
                      ? 'text-[#FDE68A]'
                      : isSatellite
                        ? 'text-slate-200'
                        : hasSelection
                          ? 'text-[#64748B]'
                          : 'text-[#244B75]'
                  }`}
                >
                  {summary.total.toLocaleString()} {t.map.partnersShort}
                </span>
              </span>
            </button>
          </PartnerMapMarker>
        );
      })}
    </>
  );
};

export interface SelectedDistrictSummaryPanelProps {
  summary: DistrictZoneSummary;
  lang: Language;
  t: Translations;
  onClear: () => void;
  className?: string;
  compact?: boolean;
}

export const SelectedDistrictSummaryPanel: React.FC<
  SelectedDistrictSummaryPanelProps
> = ({summary, lang, t, onClear, className = '', compact = false}) => {
  const districtName =
    lang === 'km' ? summary.district.nameKm : summary.district.nameEn;

  return (
    <div
      className={`bg-white/98 backdrop-blur-sm border border-[#E2E8F0] rounded-lg shadow-xl overflow-hidden text-xs ${
        compact ? 'w-[270px]' : 'w-[300px]'
      } max-w-[calc(100%-1.5rem)] ${className}`}
    >
      <div className="px-3.5 py-2.5 bg-[#17365D] border-b-2 border-[#C6A15B] text-white flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-[#E5C98B] font-semibold">
            <span
              className="w-2 h-2 rounded-full shrink-0 ring-1 ring-white/80"
              style={{backgroundColor: getDistrictZoneColor(summary.district.id)}}
            />
            {t.map.selectedDistrictLabel}
          </div>
          <div className="text-sm font-semibold truncate leading-snug">
            {districtName}
          </div>
        </div>
        <button
          type="button"
          onClick={onClear}
          aria-label={t.map.clearDistrictSelection}
          title={t.map.clearDistrictSelection}
          className="p-1 rounded text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className={compact ? 'p-2.5 space-y-2' : 'p-3 space-y-2.5'}>
        <div className="grid grid-cols-3 gap-1.5 text-center tabular-nums">
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded px-1.5 py-1.5">
            <div className="text-sm font-bold text-[#17365D]">
              {summary.total.toLocaleString()}
            </div>
            <div className="text-[9.5px] text-[#64748B]">
              {t.map.partnersShort}
            </div>
          </div>
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded px-1.5 py-1.5">
            <div className="text-sm font-bold text-[#279B68]">
              {summary.active.toLocaleString()}
            </div>
            <div className="text-[9.5px] text-[#64748B]">
              {t.common.active}
            </div>
          </div>
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded px-1.5 py-1.5">
            <div className="text-sm font-bold text-[#3277D5]">
              {summary.gpsVerified.toLocaleString()}
            </div>
            <div className="text-[9.5px] text-[#64748B]">
              {t.common.verified}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] tabular-nums pt-1 border-t border-[#E2E8F0]">
          {BUSINESS_CATEGORIES.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center justify-between gap-1"
            >
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{backgroundColor: cat.color}}
                />
                <span className="truncate text-[#475569]">
                  {lang === 'km' ? cat.nameKm : cat.nameEn}
                </span>
              </span>
              <span className="font-semibold text-[#1F2937]">
                {summary.byCategory[cat.id].toLocaleString()}
              </span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onClear}
          className="w-full h-7 rounded-md border border-[#17365D] text-[#17365D] hover:bg-[#17365D] hover:text-white text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap px-2"
        >
          {t.map.clearDistrictSelection}
        </button>
      </div>
    </div>
  );
};

