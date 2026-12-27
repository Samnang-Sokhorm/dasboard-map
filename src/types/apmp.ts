export type Language = 'en' | 'km' | 'zh';

export type PortalRole = 'admin' | 'partner' | 'seeker';

export type NavPageId =
  | 'dashboard'
  | 'map'
  | 'members'
  | 'directory'
  | 'categories'
  | 'locations'
  | 'job-overview'
  | 'job-posts'
  | 'staff-requests'
  | 'applicants'
  | 'job-seekers'
  | 'job-map'
  | 'recruitment-reports'
  | 'skill-dashboard'
  | 'test-centers'
  | 'skill-assessments'
  | 'test-bookings'
  | 'qr-checkin'
  | 'assessment-results'
  | 'certificates'
  | 'reports'
  | 'admin'
  | 'settings';

export type BusinessCategoryId =
  | 'restaurant'
  | 'cafe'
  | 'ktv'
  | 'pub'
  | 'club'
  | 'shop';

export type MembershipStatus =
  | 'active'
  | 'pending'
  | 'inactive'
  | 'suspended'
  | 'expired';

export type GpsStatus = 'verified' | 'unverified' | 'missing' | 'invalid';

export interface BusinessCategoryMeta {
  id: BusinessCategoryId;
  color: string;
  bgSoft: string;
  nameEn: string;
  nameKm: string;
  descEn: string;
  descKm: string;
}

export interface CommuneDef {
  id: string;
  nameEn: string;
  nameKm: string;
  lat: number;
  lng: number;
  spread: number;
}

export interface DistrictDef {
  id: string;
  code: string;
  nameEn: string;
  nameKm: string;
  areaKm2: number;
  weight: number;
  lat: number;
  lng: number;
  spread: number;
  communes: CommuneDef[];
}

export interface ActivityEntry {
  id: string;
  timestamp: string;
  actor: string;
  actionEn: string;
  actionKm: string;
  targetName: string;
  memberId?: string;
  type: 'registration' | 'verification' | 'status' | 'edit' | 'system';
}

export interface PartnerMember {
  id: string; // e.g. PP-00001
  businessNameEn: string;
  businessNameKm: string;
  ownerNameEn: string;
  ownerNameKm: string;
  category: BusinessCategoryId;
  phone: string;
  email: string;
  districtId: string;
  communeId: string;
  street: string;
  houseNo: string;
  addressEn: string;
  addressKm: string;
  registrationDate: string; // YYYY-MM-DD
  renewalDate: string; // YYYY-MM-DD
  status: MembershipStatus;
  gpsStatus: GpsStatus;
  lat: number | null;
  lng: number | null;
  licenseNo: string;
  employees: number;
  verifiedBy?: string;
  verifiedAt?: string;
  notes?: string;
}

export interface AdminUser {
  id: string;
  nameEn: string;
  nameKm: string;
  email: string;
  role: 'super_admin' | 'gis_officer' | 'registrar' | 'analyst';
  departmentEn: string;
  departmentKm: string;
  status: 'active' | 'suspended';
  lastLogin: string;
}

export interface RolePermissionDef {
  id: string;
  roleKey: AdminUser['role'];
  nameEn: string;
  nameKm: string;
  descEn: string;
  descKm: string;
  permissions: {
    dashboard: boolean;
    map: boolean;
    membersView: boolean;
    membersEdit: boolean;
    gpsVerify: boolean;
    reportsExport: boolean;
    adminManage: boolean;
  };
}

export interface NotificationItem {
  id: string;
  titleEn: string;
  titleKm: string;
  timeAgoEn: string;
  timeAgoKm: string;
  read: boolean;
  type: 'info' | 'warning' | 'success';
}

export interface VerificationHistoryEntry {
  id: string;
  memberId: string;
  businessName: string;
  previousStatus: GpsStatus;
  newStatus: GpsStatus;
  lat: number | null;
  lng: number | null;
  officer: string;
  timestamp: string;
  note: string;
}

export interface LocationUpdatePayload {
  memberId: string;
  districtId: string;
  communeId: string;
  street: string;
  houseNo: string;
  lat: number | null;
  lng: number | null;
  gpsStatus: GpsStatus;
  addressEn: string;
  addressKm: string;
}
