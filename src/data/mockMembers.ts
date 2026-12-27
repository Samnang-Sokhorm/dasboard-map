import {
  type ActivityEntry,
  type AdminUser,
  type BusinessCategoryId,
  type GpsStatus,
  type MembershipStatus,
  type NotificationItem,
  type PartnerMember,
  type RolePermissionDef,
  type VerificationHistoryEntry,
} from '../types/apmp';
import {
  formatPhnomPenhAddress,
  PHNOM_PENH_DISTRICTS,
} from './cambodiaLocations';

/** Deterministic PRNG so the 6,000-record Phnom Penh demo dataset stays stable across reloads. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NAME_PREFIXES_EN = [
  'Mekong', 'Bassac', 'Bayon', 'Golden', 'Tonle', 'Phnom', 'Royal', 'Riverfront',
  'Sovann', 'Borey', 'Sakura', 'Orchid', 'Lotus', 'Palm', 'Riverside', 'Heritage',
  'Emerald', 'Harmony', 'Central', 'Star', 'Diamond', 'Crown', 'Chaktomuk', 'Vattanac',
  'Sunrise', 'Breeze', 'Corner', 'Imperial', 'Grand', 'Sisowath', 'Khmer', 'Jasmine',
];

const NAME_PREFIXES_KM = [
  'មេគង្គ', 'បាសាក់', 'បាយ័ន', 'មាស', 'ទន្លេ', 'ភ្នំ', 'រាជ', 'មាត់ទន្លេ',
  'សុវណ្ណ', 'បុរី', 'សាគូរ៉ា', 'អ័រគីដេ', 'ផ្កាឈូក', 'ត្នោត', 'មាត់ស្ទឹង', 'បេតិកភណ្ឌ',
  'មរកត', 'សាមគ្គី', 'កណ្តាល', 'ផ្កាយ', 'ពេជ្រ', 'ម្កុដ', 'ចតុមុខ', 'វឌ្ឍនៈ',
  'រស្មី', 'ខ្យល់បក់', 'ជ្រុង', 'អធិរាជ', 'មហា', 'ស៊ីសុវត្ថិ', 'ខ្មែរ', 'ម្លិះ',
];

const CATEGORY_SUFFIXES: Record<
  BusinessCategoryId,
  {en: string[]; km: string[]}
> = {
  restaurant: {
    en: ['Kitchen', 'Restaurant', 'Dining', 'Bistro', 'Table', 'Garden Grill'],
    km: ['ភោជនីយដ្ឋាន', 'ផ្ទះបាយ', 'អាហារដ្ឋាន', 'ប៊ីស្ត្រូ', 'សួនអាហារ', 'សាច់អាំង'],
  },
  cafe: {
    en: ['Coffee', 'Cafe', 'Roasters', 'Espresso Bar', 'Tea House', 'Bakery & Cafe'],
    km: ['កាហ្វេ', 'ហាងកាហ្វេ', 'រោងលីងកាហ្វេ', 'អេសប្រេសូ', 'ផ្ទះតែ', 'នំប៉័ង & កាហ្វេ'],
  },
  ktv: {
    en: ['KTV Lounge', 'Karaoke', 'Family KTV', 'Melody KTV', 'Music Suite'],
    km: ['ខារ៉ាអូខេ', 'ខេធីវី ឡោន', 'ខារ៉ាអូខេគ្រួសារ', 'មេឡូឌី KTV', 'បន្ទប់តន្ត្រី'],
  },
  pub: {
    en: ['Pub', 'Taproom', 'Draft House', 'Social Bar', 'Beer Garden'],
    km: ['ផាប់', 'បារ', 'ហាងស្រាបៀរ', 'សូសលបារ', 'សួនស្រាបៀរ'],
  },
  club: {
    en: ['Club', 'Live House', 'Night Club', 'Entertainment Hall', 'Lounge Club'],
    km: ['ក្លឹប', 'ឡាយហោស៍', 'ក្លឹបរាត្រី', 'សាលកម្សាន្ត', 'ឡោនក្លឹប'],
  },
  shop: {
    en: ['Mart', 'Trading Shop', 'Retail Store', 'Boutique', 'Supply Co.', 'Market'],
    km: ['ម៉ាត', 'ហាងទំនិញ', 'ហាងលក់រាយ', 'ប៊ូទិក', 'ផ្គត់ផ្គង់', 'ផ្សារទំនើប'],
  },
};

const FIRST_NAMES_EN = [
  'Sokha', 'Dara', 'Sreyleak', 'Vannak', 'Piseth', 'Chantha', 'Bopha', 'Rithy',
  'Maly', 'Kosal', 'Sophea', 'Vichea', 'Sovannary', 'Narong', 'Chenda', 'Phearum',
  'Kalyani', 'Borey', 'Samnang', 'Thida',
];
const LAST_NAMES_EN = [
  'Sok', 'Chan', 'Meas', 'Ly', 'Kim', 'Heng', 'Chea', 'Touch', 'Nhem', 'Seng',
  'Chhim', 'Pich', 'Khem', 'Vong', 'Ouk', 'Keo', 'Phorn', 'Roeun', 'Lim', 'Chhour',
];

const FIRST_NAMES_KM = [
  'សុខា', 'តារា', 'ស្រីលក្ខណ៍', 'វណ្ណៈ', 'ពិសិដ្ឋ', 'ចន្ថា', 'បុប្ផា', 'រិទ្ធី',
  'ម៉ាលី', 'កុសល', 'សុភា', 'វិជ្ជា', 'សុវណ្ណារី', 'ណារ៉ុង', 'ចិន្តា', 'ភារម្យ',
  'កល្យាណី', 'បុរី', 'សំណាង', 'ធីតា',
];
const LAST_NAMES_KM = [
  'សុខ', 'ចាន់', 'មាស', 'លី', 'គីម', 'ហេង', 'ជា', 'ទូច', 'ញ៉ែម', 'សេង',
  'ឈឹម', 'ពេជ្រ', 'ខែម', 'វង្ស', 'អ៊ុក', 'កែវ', 'ផន', 'រឿន', 'លឹម', 'ឈួរ',
];

const PHNOM_PENH_STREETS = [
  'Preah Monivong Blvd',
  'Preah Norodom Blvd',
  'Preah Sihanouk Blvd',
  'Preah Sisowath Quay',
  'Mao Tse Toung Blvd',
  'Russian Federation Blvd',
  'Street 271',
  'Street 51 (Pasteur)',
  'Street 63 (Trasak Paem)',
  'Street 282',
  'Street 302',
  'Street 310',
  'Street 360',
  'Street 178',
  'Street 2004 (Mai Da)',
  'Hanoi Blvd',
  'Veng Sreng Blvd',
  'National Road 1',
  'National Road 5',
  'National Road 6',
];

const CATEGORY_POOL: Array<{id: BusinessCategoryId; weight: number}> = [
  {id: 'restaurant', weight: 28},
  {id: 'cafe', weight: 22},
  {id: 'shop', weight: 19},
  {id: 'pub', weight: 12},
  {id: 'ktv', weight: 11},
  {id: 'club', weight: 8},
];

function buildWeightedList<T extends {weight: number}>(items: T[]): T[] {
  const expanded: T[] = [];
  for (const item of items) {
    for (let i = 0; i < item.weight; i++) expanded.push(item);
  }
  return expanded;
}

const OFFICERS = ['Sokunthea Meas', 'Vannarith Keo', 'Chanthol Heng', 'Sreymom Ly'];

export const TOTAL_MEMBER_COUNT = 6000;
export const TARGET_ACTIVE_COUNT = 4850;
export const TARGET_PENDING_COUNT = 350;
export const TARGET_INACTIVE_COUNT = 520;
export const TARGET_SUSPENDED_COUNT = 150;
export const TARGET_EXPIRED_COUNT = 130;
export const TARGET_MISSING_GPS_COUNT = 400;
export const TARGET_INVALID_GPS_COUNT = 65;
export const TARGET_UNVERIFIED_GPS_COUNT = 585;

/**
 * Generates 6,000 realistic Phnom Penh-only demonstration business member records
 * distributed across all 14 administrative districts (Khans) and communes (Sangkats).
 */
export function generateMockMembers(seed = 20261218): PartnerMember[] {
  const rand = mulberry32(seed);
  const distPool = buildWeightedList(PHNOM_PENH_DISTRICTS);
  const catPool = buildWeightedList(CATEGORY_POOL);

  const statuses: MembershipStatus[] = [
    ...Array<MembershipStatus>(TARGET_ACTIVE_COUNT).fill('active'),
    ...Array<MembershipStatus>(TARGET_PENDING_COUNT).fill('pending'),
    ...Array<MembershipStatus>(TARGET_INACTIVE_COUNT).fill('inactive'),
    ...Array<MembershipStatus>(TARGET_SUSPENDED_COUNT).fill('suspended'),
    ...Array<MembershipStatus>(TARGET_EXPIRED_COUNT).fill('expired'),
  ];
  for (let i = statuses.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [statuses[i], statuses[j]] = [statuses[j], statuses[i]];
  }

  const verifiedCount =
    TOTAL_MEMBER_COUNT -
    TARGET_MISSING_GPS_COUNT -
    TARGET_INVALID_GPS_COUNT -
    TARGET_UNVERIFIED_GPS_COUNT;
  const gpsStatuses: GpsStatus[] = [
    ...Array<GpsStatus>(verifiedCount).fill('verified'),
    ...Array<GpsStatus>(TARGET_UNVERIFIED_GPS_COUNT).fill('unverified'),
    ...Array<GpsStatus>(TARGET_INVALID_GPS_COUNT).fill('invalid'),
    ...Array<GpsStatus>(TARGET_MISSING_GPS_COUNT).fill('missing'),
  ];
  for (let i = gpsStatuses.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [gpsStatuses[i], gpsStatuses[j]] = [gpsStatuses[j], gpsStatuses[i]];
  }

  const members: PartnerMember[] = new Array(TOTAL_MEMBER_COUNT);
  const baseStart = new Date('2021-01-15').getTime();
  const baseEnd = new Date('2026-12-10').getTime();
  const span = baseEnd - baseStart;

  for (let i = 0; i < TOTAL_MEMBER_COUNT; i++) {
    const dist = distPool[Math.floor(rand() * distPool.length)];
    const com = dist.communes[Math.floor(rand() * dist.communes.length)];
    const cat = catPool[Math.floor(rand() * catPool.length)].id;
    const status = statuses[i];
    const gpsStatus = gpsStatuses[i];

    const pIdx = Math.floor(rand() * NAME_PREFIXES_EN.length);
    const sIdx = Math.floor(rand() * CATEGORY_SUFFIXES[cat].en.length);
    const suffixEn = CATEGORY_SUFFIXES[cat].en[sIdx];
    const suffixKm = CATEGORY_SUFFIXES[cat].km[sIdx];
    const branchNo = rand() > 0.72 ? ` #${Math.floor(rand() * 5) + 1}` : '';

    const fIdx = Math.floor(rand() * FIRST_NAMES_EN.length);
    const lIdx = Math.floor(rand() * LAST_NAMES_EN.length);

    const dateFrac = Math.pow(rand(), 0.72);
    const regDate = new Date(baseStart + dateFrac * span);
    const renewDate = new Date(regDate);
    renewDate.setFullYear(renewDate.getFullYear() + 1);
    while (renewDate.getFullYear() < 2027) {
      renewDate.setFullYear(renewDate.getFullYear() + 1);
    }

    const street = PHNOM_PENH_STREETS[Math.floor(rand() * PHNOM_PENH_STREETS.length)];
    const buildingSuffix = rand() > 0.8 ? 'A' : rand() > 0.88 ? 'B' : '';
    const houseNo = `${Math.floor(rand() * 480) + 1}${buildingSuffix}`;
    const {addressEn, addressKm} = formatPhnomPenhAddress(
      houseNo,
      street,
      com.id,
      dist.id,
    );

    // Gaussian-like jitter within commune boundaries inside Phnom Penh
    const jitter = () => (rand() + rand() + rand() - 1.5) * 0.82;
    let lat: number | null = null;
    let lng: number | null = null;
    if (gpsStatus === 'verified' || gpsStatus === 'unverified') {
      lat = Number((com.lat + jitter() * com.spread).toFixed(6));
      lng = Number((com.lng + jitter() * com.spread).toFixed(6));
    } else if (gpsStatus === 'invalid') {
      // Demo coordinate anomalies outside Phnom Penh bounds (e.g. swapped lat/lng or near equator)
      if (i % 2 === 0) {
        lat = Number((0.002 + rand() * 0.01).toFixed(6));
        lng = Number((104.9 + rand() * 0.05).toFixed(6));
      } else {
        lat = Number((104.9 + rand() * 0.04).toFixed(6));
        lng = Number((11.55 + rand() * 0.04).toFixed(6));
      }
    }

    const prefixCode = ['012', '015', '016', '017', '077', '085', '089', '092', '096'][
      Math.floor(rand() * 9)
    ];
    const phone = `${prefixCode} ${String(Math.floor(rand() * 900) + 100)} ${String(
      Math.floor(rand() * 900) + 100,
    )}`;

    const memberId = `PP-${String(i + 1).padStart(5, '0')}`;
    const regIso = regDate.toISOString().slice(0, 10);
    const renewIso = renewDate.toISOString().slice(0, 10);

    members[i] = {
      id: memberId,
      businessNameEn: `${NAME_PREFIXES_EN[pIdx]} ${suffixEn}${branchNo}`,
      businessNameKm: `${suffixKm} ${NAME_PREFIXES_KM[pIdx]}${branchNo}`,
      ownerNameEn: `${LAST_NAMES_EN[lIdx]} ${FIRST_NAMES_EN[fIdx]}`,
      ownerNameKm: `${LAST_NAMES_KM[lIdx]} ${FIRST_NAMES_KM[fIdx]}`,
      category: cat,
      phone,
      email: `contact.${i + 1}@pp-partner.demo`,
      districtId: dist.id,
      communeId: com.id,
      street,
      houseNo,
      addressEn,
      addressKm,
      registrationDate: regIso,
      renewalDate: renewIso,
      status,
      gpsStatus,
      lat,
      lng,
      licenseNo: `PP-${dist.code}-${2021 + (i % 6)}-${String(10000 + (i % 89999))}`,
      employees: Math.floor(rand() * 42) + 3,
      verifiedBy:
        gpsStatus === 'verified' ? OFFICERS[i % OFFICERS.length] : undefined,
      verifiedAt: gpsStatus === 'verified' ? regIso : undefined,
      notes:
        gpsStatus === 'invalid'
          ? 'Flagged for coordinate review: latitude/longitude outside Phnom Penh boundary.'
          : gpsStatus === 'missing'
            ? 'Pending district field survey to capture storefront GPS pin.'
            : undefined,
    };
  }

  return members;
}

export const INITIAL_ADMIN_USERS: AdminUser[] = [
  {
    id: 'usr-1',
    nameEn: 'Sokunthea Meas',
    nameKm: 'មាស សុគន្ធា',
    email: 's.meas@pp-association.kh',
    role: 'super_admin',
    departmentEn: 'Phnom Penh Executive Secretariat',
    departmentKm: 'លេខាធិការដ្ឋានប្រតិបត្តិភ្នំពេញ',
    status: 'active',
    lastLogin: '2026-12-18 14:20',
  },
  {
    id: 'usr-2',
    nameEn: 'Vannarith Keo',
    nameKm: 'កែវ វណ្ណារិទ្ធ',
    email: 'v.keo@pp-association.kh',
    role: 'gis_officer',
    departmentEn: 'Municipal GIS & Location Unit',
    departmentKm: 'អង្គភាពផែនទី និងទីតាំងរាជធានី',
    status: 'active',
    lastLogin: '2026-12-18 11:05',
  },
  {
    id: 'usr-3',
    nameEn: 'Chanthol Heng',
    nameKm: 'ហេង ចន្ថុល',
    email: 'c.heng@pp-association.kh',
    role: 'registrar',
    departmentEn: 'Member Registration Office',
    departmentKm: 'ការិយាល័យចុះឈ្មោះសមាជិក',
    status: 'active',
    lastLogin: '2026-12-18 09:42',
  },
  {
    id: 'usr-4',
    nameEn: 'Sreymom Ly',
    nameKm: 'លី ស្រីមុំ',
    email: 's.ly@pp-association.kh',
    role: 'analyst',
    departmentEn: 'Policy & Analytics Division',
    departmentKm: 'នាយកដ្ឋានគោលនយោបាយ និងវិភាគ',
    status: 'active',
    lastLogin: '2026-12-17 16:55',
  },
  {
    id: 'usr-5',
    nameEn: 'Pheakdey Touch',
    nameKm: 'ទូច ភក្តី',
    email: 'p.touch@pp-association.kh',
    role: 'gis_officer',
    departmentEn: 'Sen Sok District Field Office',
    departmentKm: 'ការិយាល័យខណ្ឌសែនសុខ',
    status: 'suspended',
    lastLogin: '2026-11-28 08:15',
  },
];

export const ROLE_PERMISSIONS: RolePermissionDef[] = [
  {
    id: 'role-super',
    roleKey: 'super_admin',
    nameEn: 'System Administrator',
    nameKm: 'អ្នកគ្រប់គ្រងប្រព័ន្ធ',
    descEn: 'Full executive access across all Phnom Penh association modules and governance controls.',
    descKm: 'សិទ្ធិពេញលេញលើគ្រប់ម៉ូឌុល និងការកំណត់ប្រព័ន្ធទាំងអស់នៅរាជធានីភ្នំពេញ។',
    permissions: {
      dashboard: true,
      map: true,
      membersView: true,
      membersEdit: true,
      gpsVerify: true,
      reportsExport: true,
      adminManage: true,
    },
  },
  {
    id: 'role-gis',
    roleKey: 'gis_officer',
    nameEn: 'GIS Verification Officer',
    nameKm: 'មន្ត្រីផ្ទៀងផ្ទាត់ទីតាំង GIS',
    descEn: 'Responsible for district/commune spatial data quality, map auditing, and GPS verification.',
    descKm: 'ទទួលបន្ទុកគុណភាពទិន្នន័យផែនទីខណ្ឌ/សង្កាត់ និងការផ្ទៀងផ្ទាត់កូអរដោនេ GPS។',
    permissions: {
      dashboard: true,
      map: true,
      membersView: true,
      membersEdit: false,
      gpsVerify: true,
      reportsExport: true,
      adminManage: false,
    },
  },
  {
    id: 'role-reg',
    roleKey: 'registrar',
    nameEn: 'Membership Registrar',
    nameKm: 'មន្ត្រីចុះឈ្មោះសមាជិក',
    descEn: 'Onboards new partner records, updates renewals, and maintains directory entries.',
    descKm: 'ចុះឈ្មោះសមាជិកថ្មី ធ្វើបច្ចុប្បន្នភាពព័ត៌មាន និងគ្រប់គ្រងបញ្ជីដៃគូ។',
    permissions: {
      dashboard: true,
      map: true,
      membersView: true,
      membersEdit: true,
      gpsVerify: false,
      reportsExport: false,
      adminManage: false,
    },
  },
  {
    id: 'role-analyst',
    roleKey: 'analyst',
    nameEn: 'Reporting Analyst',
    nameKm: 'អ្នកវិភាគរបាយការណ៍',
    descEn: 'Read-only access to dashboards, GIS overview, and analytical exports.',
    descKm: 'សិទ្ធិមើលទិន្នន័យ និងនាំចេញរបាយការណ៍ស្ថិតិប៉ុណ្ណោះ។',
    permissions: {
      dashboard: true,
      map: true,
      membersView: true,
      membersEdit: false,
      gpsVerify: false,
      reportsExport: true,
      adminManage: false,
    },
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n-1',
    titleEn: '65 invalid GPS coordinates flagged outside Phnom Penh',
    titleKm: 'រកឃើញកូអរដោនេ GPS មិនត្រឹមត្រូវ ៦៥ កន្លែងក្រៅភ្នំពេញ',
    timeAgoEn: '12 min ago',
    timeAgoKm: '១២ នាទីមុន',
    read: false,
    type: 'warning',
  },
  {
    id: 'n-2',
    titleEn: '18 new restaurant registrations awaiting review in Boeng Keng Kang',
    titleKm: 'មានសំណើចុះឈ្មោះភោជនីយដ្ឋានថ្មី ១៨ កន្លែងនៅបឹងកេងកង',
    timeAgoEn: '1 hr ago',
    timeAgoKm: '១ ម៉ោងមុន',
    read: false,
    type: 'info',
  },
  {
    id: 'n-3',
    titleEn: 'Daun Penh & Chamkar Mon GPS verification batch completed',
    titleKm: 'ការផ្ទៀងផ្ទាត់ទីតាំង GPS នៅខណ្ឌដូនពេញ និងចំការមនបានបញ្ចប់',
    timeAgoEn: '3 hrs ago',
    timeAgoKm: '៣ ម៉ោងមុន',
    read: true,
    type: 'success',
  },
];

export const INITIAL_ACTIVITY_LOG: ActivityEntry[] = [
  {
    id: 'act-1',
    timestamp: '2026-12-18 14:12',
    actor: 'Vannarith Keo',
    actionEn: 'Verified GPS coordinates',
    actionKm: 'បានផ្ទៀងផ្ទាត់ទីតាំង GPS',
    targetName: 'Mekong Restaurant (PP-00018)',
    memberId: 'PP-00018',
    type: 'verification',
  },
  {
    id: 'act-2',
    timestamp: '2026-12-18 13:45',
    actor: 'Chanthol Heng',
    actionEn: 'Registered new member',
    actionKm: 'បានចុះឈ្មោះសមាជិកថ្មី',
    targetName: 'Bassac Roasters (PP-05998)',
    memberId: 'PP-05998',
    type: 'registration',
  },
  {
    id: 'act-3',
    timestamp: '2026-12-18 11:30',
    actor: 'Sokunthea Meas',
    actionEn: 'Approved membership renewal',
    actionKm: 'បានអនុម័តការបន្តសមាជិកភាព',
    targetName: 'Bayon Club (PP-00412)',
    memberId: 'PP-00412',
    type: 'status',
  },
  {
    id: 'act-4',
    timestamp: '2026-12-18 10:05',
    actor: 'Sreymom Ly',
    actionEn: 'Exported Q4 district report',
    actionKm: 'បាននាំចេញរបាយការណ៍ខណ្ឌត្រីមាសទី ៤',
    targetName: 'Phnom Penh Summary (CSV)',
    type: 'system',
  },
  {
    id: 'act-5',
    timestamp: '2026-12-17 17:18',
    actor: 'Vannarith Keo',
    actionEn: 'Flagged out-of-bounds coordinates',
    actionKm: 'បានសម្គាល់កូអរដោនេមិនត្រឹមត្រូវ',
    targetName: 'Golden KTV Lounge (PP-01204)',
    memberId: 'PP-01204',
    type: 'verification',
  },
  {
    id: 'act-6',
    timestamp: '2026-12-17 15:40',
    actor: 'Chanthol Heng',
    actionEn: 'Updated contact phone number',
    actionKm: 'បានកែប្រែលេខទូរស័ព្ទទំនាក់ទំនង',
    targetName: 'Riverside Cafe (PP-00891)',
    memberId: 'PP-00891',
    type: 'edit',
  },
];

export const INITIAL_VERIFICATION_HISTORY: VerificationHistoryEntry[] = [
  {
    id: 'vh-1',
    memberId: 'PP-00018',
    businessName: 'Mekong Restaurant',
    previousStatus: 'unverified',
    newStatus: 'verified',
    lat: 11.568412,
    lng: 104.926114,
    officer: 'Vannarith Keo',
    timestamp: '2026-12-18 14:12',
    note: 'Confirmed storefront pin in Sangkat Phsar Kandal 1, Khan Daun Penh.',
  },
  {
    id: 'vh-2',
    memberId: 'PP-00241',
    businessName: 'Orchid Coffee',
    previousStatus: 'missing',
    newStatus: 'verified',
    lat: 11.551812,
    lng: 104.924991,
    officer: 'Vannarith Keo',
    timestamp: '2026-12-18 10:48',
    note: 'Added missing coordinates in Sangkat Boeng Keng Kang 1.',
  },
  {
    id: 'vh-3',
    memberId: 'PP-01204',
    businessName: 'Golden KTV Lounge',
    previousStatus: 'unverified',
    newStatus: 'invalid',
    lat: 0.00412,
    lng: 104.9212,
    officer: 'Vannarith Keo',
    timestamp: '2026-12-17 17:18',
    note: 'Latitude outside Phnom Penh boundary — requires manual correction.',
  },
];
