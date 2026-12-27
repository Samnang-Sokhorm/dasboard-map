import React, {useEffect, useState} from 'react';
import {
  APIProvider,
  APILoadingStatus,
  Map as GoogleMap,
  useApiLoadingStatus,
  useMap,
} from '@vis.gl/react-google-maps';
import {
  Building2,
  Calendar,
  Edit3,
  Mail,
  MapPin,
  Phone,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  CATEGORY_BY_ID,
  COMMUNE_BY_ID,
  DISTRICT_BY_ID,
} from '../data/cambodiaLocations';
import type {Translations} from '../data/i18n';
import type {ActivityEntry, Language, PartnerMember} from '../types/apmp';
import {CategoryIcon, CategoryTag, GpsTag, StatusTag} from './CategoryBadge';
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

interface MemberProfileDrawerProps {
  member: PartnerMember | null;
  activities: ActivityEntry[];
  lang: Language;
  t: Translations;
  onClose: () => void;
  onEdit: (member: PartnerMember) => void;
  onOpenInMap: (member: PartnerMember) => void;
}

const ProfileMiniMapInner: React.FC<{
  lat: number;
  lng: number;
  color: string;
  label: string;
  onApiStatusChange: (status: APILoadingStatus) => void;
}> = ({lat, lng, color, label, onApiStatusChange}) => {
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
    <PartnerMapMarker position={{lat, lng}} zIndex={100} title={label}>
      <div
        className="w-4 h-4 rounded-full border-2 border-white shadow-md"
        style={{backgroundColor: color}}
      />
    </PartnerMapMarker>
  );
};

const ProfileMiniMap: React.FC<{
  lat: number;
  lng: number;
  color: string;
  label: string;
  lang: Language;
  t: Translations;
}> = ({lat, lng, color, label, lang, t}) => {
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

  const isLoading =
    Boolean(GOOGLE_MAPS_API_KEY) &&
    !runtimeError &&
    apiLoadingStatus !== APILoadingStatus.LOADED &&
    apiLoadingStatus !== APILoadingStatus.FAILED &&
    apiLoadingStatus !== APILoadingStatus.AUTH_FAILURE;

  return (
    <div className="relative w-full h-44 rounded-md border border-[#E2E8F0] overflow-hidden bg-[#E5EAF0]">
      {GOOGLE_MAPS_API_KEY && runtimeError !== 'missing' && (
        <APIProvider
          key={`drawer-gmp-${lang}`}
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
            defaultZoom={15}
            minZoom={10}
            maxZoom={20}
            gestureHandling="cooperative"
            disableDefaultUI={true}
            clickableIcons={false}
            className="w-full h-full"
          >
            <ProfileMiniMapInner
              lat={lat}
              lng={lng}
              color={color}
              label={label}
              onApiStatusChange={setApiLoadingStatus}
            />
          </GoogleMap>
        </APIProvider>
      )}
      {isLoading && <GoogleMapLoadingOverlay message={t.map.googleMapsLoading} />}
      <GoogleMapErrorOverlay errorKind={runtimeError} t={t} compact />
    </div>
  );
};

export const MemberProfileDrawer: React.FC<MemberProfileDrawerProps> = ({
  member,
  activities,
  lang,
  t,
  onClose,
  onEdit,
  onOpenInMap,
}) => {
  if (!member) return null;

  const cat = CATEGORY_BY_ID[member.category];
  const dist = DISTRICT_BY_ID[member.districtId];
  const com = COMMUNE_BY_ID[member.communeId];
  const hasValidCoords =
    member.lat !== null && member.lng !== null && member.gpsStatus !== 'missing';
  const memberActivities = activities.filter(
    (a) => a.memberId === member.id || a.targetName.includes(member.id),
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#F3F5F8] h-full shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Dark Navy Profile Header */}
        <div className="bg-[#17365D] text-white px-6 py-5 shrink-0 border-b-2 border-[#C6A15B]">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4 min-w-0">
              <div
                className="w-12 h-12 rounded-lg flex items-center justify-center shrink-0 border border-white/20"
                style={{backgroundColor: cat?.color ?? '#244B75'}}
              >
                <CategoryIcon category={member.category} className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-mono text-[#C6A15B] tabular-nums">
                  {member.id}
                </div>
                <h2 className="text-lg font-semibold text-white leading-snug truncate">
                  {lang === 'km' ? member.businessNameKm : member.businessNameEn}
                </h2>
                <div className="text-xs text-slate-300 mt-0.5 truncate">
                  {lang === 'km' ? member.businessNameEn : member.businessNameKm}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.common.close}
              className="p-1.5 rounded text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 flex-wrap">
              <StatusTag status={member.status} t={t} />
              <div className="bg-white/95 rounded px-2 py-0.5">
                <CategoryTag category={member.category} lang={lang} />
              </div>
            </div>
            <div className="flex items-center gap-2">
              {hasValidCoords && member.gpsStatus !== 'invalid' && (
                <button
                  type="button"
                  onClick={() => onOpenInMap(member)}
                  className="h-8 px-3 rounded bg-[#244B75] hover:bg-white/15 border border-white/20 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  {t.profile.openInMap}
                </button>
              )}
              <button
                type="button"
                onClick={() => onEdit(member)}
                className="h-8 px-3 rounded bg-[#C6A15B] hover:bg-[#b5914b] text-[#112947] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                {t.profile.editMember}
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable 6 Profile Sections */}
        <div className="flex-1 overflow-y-auto gov-scroll p-5 space-y-4">
          {/* 1. Basic Information & 2. Business Information */}
          <section className="bg-white border border-[#E2E8F0] rounded-lg p-4">
            <h3 className="text-xs font-semibold text-[#17365D] uppercase tracking-wider mb-3 pb-2 border-b border-[#E2E8F0]">
              1. {t.profile.basicInfo} & 2. {t.profile.businessInfo}
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-xs">
              <div>
                <dt className="text-[#64748B]">{t.common.memberId}</dt>
                <dd className="mt-0.5 font-mono font-semibold text-[#17365D] tabular-nums">
                  {member.id}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">{t.members.licenseNo}</dt>
                <dd className="mt-0.5 font-mono text-[#1F2937] tabular-nums">
                  {member.licenseNo}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">{t.common.category}</dt>
                <dd className="mt-0.5">
                  <CategoryTag category={member.category} lang={lang} />
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">{t.members.employees}</dt>
                <dd className="mt-0.5 text-[#1F2937] inline-flex items-center gap-1 tabular-nums">
                  <Users className="w-3.5 h-3.5 text-[#64748B]" />
                  {member.employees}
                </dd>
              </div>
              {member.notes && (
                <div className="sm:col-span-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded p-2.5 text-[#475569]">
                  {member.notes}
                </div>
              )}
            </dl>
          </section>

          {/* 3. Owner and Contact Information */}
          <section className="bg-white border border-[#E2E8F0] rounded-lg p-4">
            <h3 className="text-xs font-semibold text-[#17365D] uppercase tracking-wider mb-3 pb-2 border-b border-[#E2E8F0]">
              3. {t.profile.ownerContact}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                <User className="w-4 h-4 text-[#64748B] shrink-0" />
                <div>
                  <div className="text-[#64748B]">{t.common.owner}</div>
                  <div className="font-medium text-[#1F2937]">
                    {lang === 'km' ? member.ownerNameKm : member.ownerNameEn}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#64748B] shrink-0" />
                <div>
                  <div className="text-[#64748B]">{t.common.phone}</div>
                  <div className="font-mono font-medium text-[#1F2937] tabular-nums">
                    {member.phone}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2.5 sm:col-span-2">
                <Mail className="w-4 h-4 text-[#64748B] shrink-0" />
                <div>
                  <div className="text-[#64748B]">{t.members.email}</div>
                  <div className="font-medium text-[#1F2937]">{member.email}</div>
                </div>
              </div>
            </div>
          </section>

          {/* 4. Location and Map */}
          <section className="bg-white border border-[#E2E8F0] rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
              <h3 className="text-xs font-semibold text-[#17365D] uppercase tracking-wider">
                4. {t.profile.locationMap}
              </h3>
              <GpsTag status={member.gpsStatus} t={t} />
            </div>
            <div className="text-xs space-y-1">
              <div className="font-medium text-[#1F2937]">
                {lang === 'km' ? member.addressKm : member.addressEn}
              </div>
              <div className="text-[#64748B]">
                {lang === 'km'
                  ? `ផ្ទះលេខ ${member.houseNo}, ${member.street} · សង្កាត់${com?.nameKm ?? ''} · ខណ្ឌ${dist?.nameKm ?? ''} · រាជធានីភ្នំពេញ`
                  : `No. ${member.houseNo}, ${member.street} · Sangkat ${com?.nameEn ?? ''} · Khan ${dist?.nameEn ?? ''} · Phnom Penh`}
              </div>
              {hasValidCoords && (
                <div className="font-mono text-[11px] text-[#64748B] tabular-nums">
                  {member.lat?.toFixed(6)}, {member.lng?.toFixed(6)}
                  {member.verifiedBy && (
                    <span className="ml-2">
                      · {t.profile.verifiedBy}: {member.verifiedBy}
                    </span>
                  )}
                </div>
              )}
            </div>
            {hasValidCoords && member.gpsStatus !== 'invalid' ? (
              <ProfileMiniMap
                lat={member.lat as number}
                lng={member.lng as number}
                color={cat?.color ?? '#17365D'}
                label={member.businessNameEn}
                lang={lang}
                t={t}
              />
            ) : (
              <div className="h-28 rounded-md bg-[#F8FAFC] border border-dashed border-[#CBD5E1] flex items-center justify-center text-xs text-[#64748B] px-4 text-center">
                {t.profile.noCoordinates}
              </div>
            )}
          </section>

          {/* 5. Membership Information & Timeline */}
          <section className="bg-white border border-[#E2E8F0] rounded-lg p-4">
            <h3 className="text-xs font-semibold text-[#17365D] uppercase tracking-wider mb-3 pb-2 border-b border-[#E2E8F0]">
              5. {t.profile.membershipInfo}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-[#64748B] shrink-0" />
                <div>
                  <div className="text-[#64748B]">{t.profile.registeredOn}</div>
                  <div className="font-mono font-medium text-[#1F2937] tabular-nums">
                    {member.registrationDate}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Building2 className="w-4 h-4 text-[#64748B] shrink-0" />
                <div>
                  <div className="text-[#64748B]">{t.profile.renewalOn}</div>
                  <div className="font-mono font-medium text-[#1F2937] tabular-nums">
                    {member.renewalDate}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 6. Activity History */}
          <section className="bg-white border border-[#E2E8F0] rounded-lg p-4">
            <h3 className="text-xs font-semibold text-[#17365D] uppercase tracking-wider mb-3 pb-2 border-b border-[#E2E8F0]">
              6. {t.profile.activityHistory}
            </h3>
            <ul className="space-y-2.5 text-xs">
              {memberActivities.length > 0 ? (
                memberActivities.map((act) => (
                  <li key={act.id} className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-medium text-[#1F2937]">
                        {lang === 'km' ? act.actionKm : act.actionEn}
                      </div>
                      <div className="text-[#64748B]">{act.actor}</div>
                    </div>
                    <span className="font-mono text-[11px] text-[#64748B] tabular-nums shrink-0">
                      {act.timestamp}
                    </span>
                  </li>
                ))
              ) : (
                <li className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-medium text-[#1F2937]">
                      {t.profile.registeredOn}
                    </div>
                    <div className="text-[#64748B]">Phnom Penh Secretariat</div>
                  </div>
                  <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
                    {member.registrationDate}
                  </span>
                </li>
              )}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};
