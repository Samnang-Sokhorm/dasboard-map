import type {BusinessCategoryId, PartnerMember} from '../types/apmp';
import type {
  ApplicationStatus,
  EmploymentType,
  JobApplication,
  JobCategoryId,
  JobPost,
  JobSeekerProfile,
  JobStatus,
  RecruitmentActivity,
  StaffRequest,
  StaffRequestStatus,
  StaffRequestUrgency,
} from '../types/recruitment';
import {PHNOM_PENH_DISTRICTS} from './cambodiaLocations';
import {isPartnerMarkerEligible} from '../components/googleMapsShared';

interface PositionTemplate {
  titleEn: string;
  titleKm: string;
  jobCategory: JobCategoryId;
  businessCategories: BusinessCategoryId[];
  salaryMin: number;
  salaryMax: number;
  employmentType: EmploymentType;
  skills: string[];
  experience: string;
  education: string;
  responsibilities: string[];
  benefits: string[];
}

const POSITION_TEMPLATES: PositionTemplate[] = [
  {
    titleEn: 'Head Cashier',
    titleKm: 'ប្រធានបេឡា',
    jobCategory: 'retail_sales',
    businessCategories: ['restaurant', 'cafe', 'shop', 'pub'],
    salaryMin: 260,
    salaryMax: 380,
    employmentType: 'full_time',
    skills: ['POS Systems', 'KHQR Reconciliation', 'Cash Handling', 'Khmer/English'],
    experience: '1–2 years',
    education: 'High School Diploma or Associate Degree',
    responsibilities: [
      'Operate daily POS billing, KHQR, and cash settlement accurately.',
      'Reconcile end-of-shift register balances and submit daily sales summary.',
      'Support customer inquiries and coordinate order handover with staff.',
    ],
    benefits: ['Monthly service bonus', 'Staff meals', '1 day off per week', 'NSSF coverage'],
  },
  {
    titleEn: 'Senior Waiter / Service Staff',
    titleKm: 'បុគ្គលិកសេវាកម្ម / អ្នករត់តុជាន់ខ្ពស់',
    jobCategory: 'front_of_house',
    businessCategories: ['restaurant', 'pub', 'club', 'ktv'],
    salaryMin: 200,
    salaryMax: 300,
    employmentType: 'full_time',
    skills: ['Customer Service', 'Table Management', 'Menu Knowledge', 'Teamwork'],
    experience: '6+ months',
    education: 'High School',
    responsibilities: [
      'Greet guests warmly, present menus, and take accurate table orders.',
      'Serve food and beverages promptly while keeping dining zones spotless.',
      'Assist guests with bills and escalate special requests to the floor captain.',
    ],
    benefits: ['Tips sharing', 'Free uniform & meal', 'Overtime allowance'],
  },
  {
    titleEn: 'Specialty Barista',
    titleKm: 'អ្នកឆុងកាហ្វេជំនាញ',
    jobCategory: 'barista_beverage',
    businessCategories: ['cafe', 'restaurant'],
    salaryMin: 220,
    salaryMax: 350,
    employmentType: 'full_time',
    skills: ['Espresso Extraction', 'Latte Art', 'Cold Brew', 'Hygiene Standards'],
    experience: '1 year',
    education: 'High School / Barista Certificate',
    responsibilities: [
      'Prepare consistent espresso, iced specialty drinks, and seasonal menus.',
      'Calibrate grinders daily and maintain clean bar equipment.',
      'Deliver friendly counter service and track coffee bean stock levels.',
    ],
    benefits: ['Daily drink allowance', 'Barista training', 'Performance bonus'],
  },
  {
    titleEn: 'Line Cook / Khmer & Asian Chef',
    titleKm: 'ចុងភៅម្ហូបខ្មែរ និងអាស៊ី',
    jobCategory: 'kitchen_culinary',
    businessCategories: ['restaurant', 'pub'],
    salaryMin: 320,
    salaryMax: 520,
    employmentType: 'full_time',
    skills: ['Food Prep', 'Wok & Grill', 'Food Safety', 'Speed Under Pressure'],
    experience: '2+ years',
    education: 'Culinary training preferred',
    responsibilities: [
      'Prepare ingredients and cook menu dishes to association hygiene standards.',
      'Coordinate dish timing with kitchen expediter during peak hours.',
      'Monitor fridge temperatures, portion control, and station cleanliness.',
    ],
    benefits: ['2 meals per shift', 'Annual bonus', 'NSSF & paid annual leave'],
  },
  {
    titleEn: 'Store / Floor Manager',
    titleKm: 'ប្រធានគ្រប់គ្រងហាង',
    jobCategory: 'management',
    businessCategories: ['restaurant', 'cafe', 'ktv', 'pub', 'club', 'shop'],
    salaryMin: 550,
    salaryMax: 850,
    employmentType: 'full_time',
    skills: ['Shift Scheduling', 'Team Leadership', 'Inventory Control', 'Reporting'],
    experience: '3+ years',
    education: 'Bachelor Degree in Hospitality or Business',
    responsibilities: [
      'Oversee daily operations, staff rosters, and guest satisfaction.',
      'Track sales KPIs, cost controls, and weekly partner compliance.',
      'Coach front-of-house and kitchen staff on service consistency.',
    ],
    benefits: ['KPI bonus', 'Health insurance (NSSF)', 'Paid leave', 'Phone allowance'],
  },
  {
    titleEn: 'Part-Time Weekend Barista',
    titleKm: 'អ្នកឆុងកាហ្វេក្រៅម៉ោង (ចុងសប្តាហ៍)',
    jobCategory: 'barista_beverage',
    businessCategories: ['cafe'],
    salaryMin: 120,
    salaryMax: 180,
    employmentType: 'part_time',
    skills: ['Customer Service', 'Beverage Prep', 'Cashier Support'],
    experience: 'No experience required (training provided)',
    education: 'University student welcome',
    responsibilities: [
      'Support weekend peak drink preparation and takeaway orders.',
      'Keep cafe seating neat and assist with restocking cups and napkins.',
    ],
    benefits: ['Flexible student schedule', 'Free drinks on shift'],
  },
  {
    titleEn: 'Guest Relations & Host',
    titleKm: 'បុគ្គលិកទទួលភ្ញៀវ',
    jobCategory: 'hospitality_entertainment',
    businessCategories: ['ktv', 'club', 'pub', 'restaurant'],
    salaryMin: 280,
    salaryMax: 420,
    employmentType: 'full_time',
    skills: ['Communication', 'Reservation Handling', 'English/Chinese a plus'],
    experience: '1 year',
    education: 'High School / Hospitality Diploma',
    responsibilities: [
      'Welcome guests, confirm table/room reservations, and manage seating flow.',
      'Communicate guest preferences to service teams promptly.',
    ],
    benefits: ['Service charge share', 'Staff shuttle / late allowance', 'Uniform provided'],
  },
  {
    titleEn: 'Retail Sales Associate',
    titleKm: 'បុគ្គលិកលក់ទំនិញ',
    jobCategory: 'retail_sales',
    businessCategories: ['shop'],
    salaryMin: 210,
    salaryMax: 300,
    employmentType: 'full_time',
    skills: ['Product Display', 'Inventory Counting', 'Customer Care', 'POS'],
    experience: '6+ months',
    education: 'High School',
    responsibilities: [
      'Assist walk-in shoppers with product advice and checkout.',
      'Organize shelves, price tags, and restock fast-moving inventory.',
    ],
    benefits: ['Sales commission', 'Monthly attendance bonus', 'Paid public holidays'],
  },
  {
    titleEn: 'Hospitality Operations Intern',
    titleKm: 'បុគ្គលិកហាត់ការផ្នែកប្រតិបត្តិការ',
    jobCategory: 'operations_admin',
    businessCategories: ['cafe', 'restaurant', 'shop'],
    salaryMin: 120,
    salaryMax: 160,
    employmentType: 'internship',
    skills: ['Basic Excel', 'Organization', 'Communication'],
    experience: 'Student / Fresh Graduate',
    education: 'Pursuing Associate or Bachelor Degree',
    responsibilities: [
      'Assist store manager with scheduling sheets and supplier checks.',
      'Support customer feedback tracking and promotional displays.',
    ],
    benefits: ['Completion certificate', 'Mentorship', 'Transport stipend'],
  },
  {
    titleEn: 'Sound & Lighting Technician',
    titleKm: 'អ្នកបច្ចេកទេសសំឡេង និងភ្លើង',
    jobCategory: 'hospitality_entertainment',
    businessCategories: ['ktv', 'club'],
    salaryMin: 350,
    salaryMax: 550,
    employmentType: 'full_time',
    skills: ['Audio Mixer', 'KTV Systems', 'Lighting Control', 'Troubleshooting'],
    experience: '2 years',
    education: 'Technical / Vocational Diploma',
    responsibilities: [
      'Operate room audio/lighting consoles and perform pre-opening checks.',
      'Troubleshoot microphones, screens, and speakers during operating hours.',
    ],
    benefits: ['Night shift bonus', 'Equipment training', 'NSSF'],
  },
];

export const INITIAL_JOB_SEEKERS: JobSeekerProfile[] = [
  {
    id: 'JSK-001',
    fullNameEn: 'Sreymom Chan',
    fullNameKm: 'ចាន់ ស្រីមុំ',
    avatarInitials: 'SC',
    avatarColor: '#17365D',
    phone: '012 448 219',
    email: 'sreymom.chan@example.kh',
    desiredPositionEn: 'Specialty Barista / Cafe Supervisor',
    desiredPositionKm: 'អ្នកឆុងកាហ្វេជំនាញ / អ្នកត្រួតពិនិត្យហាង',
    skills: ['Espresso', 'Latte Art', 'POS', 'Customer Care', 'English'],
    experienceYears: 3,
    workExperienceSummary: '3 years at specialty cafes in Boeng Keng Kang and Daun Penh.',
    education: 'Associate Degree in Hospitality',
    preferredDistrictIds: ['boeng-keng-kang', 'chamkar-mon', 'daun-penh'],
    expectedSalaryMin: 260,
    expectedSalaryMax: 380,
    availabilityEn: 'Immediate',
    availabilityKm: 'អាចចូលធ្វើការបានភ្លាម',
    cvStatus: 'uploaded',
    cvFileName: 'Sreymom_Chan_Barista_CV.pdf',
    isProfilePublic: true,
    updatedAt: '2026-12-18',
  },
  {
    id: 'JSK-002',
    fullNameEn: 'Vannak Sok',
    fullNameKm: 'សុខ វណ្ណៈ',
    avatarInitials: 'VS',
    avatarColor: '#244B75',
    phone: '096 712 503',
    email: 'vannak.sok@example.kh',
    desiredPositionEn: 'Khmer & Asian Line Cook',
    desiredPositionKm: 'ចុងភៅម្ហូបខ្មែរ និងអាស៊ី',
    skills: ['Wok Cooking', 'Prep', 'Food Safety', 'Inventory'],
    experienceYears: 4,
    workExperienceSummary: 'Kitchen lead for family dining restaurants in Tuol Kouk.',
    education: 'Vocational Culinary Certificate',
    preferredDistrictIds: ['tuol-kouk', 'sen-sok', 'russey-keo'],
    expectedSalaryMin: 350,
    expectedSalaryMax: 500,
    availabilityEn: '2 Weeks Notice',
    availabilityKm: 'ជូនដំណឹងមុន ២ សប្តាហ៍',
    cvStatus: 'uploaded',
    cvFileName: 'Vannak_Sok_Chef_CV.pdf',
    isProfilePublic: true,
    updatedAt: '2026-12-15',
  },
  {
    id: 'JSK-003',
    fullNameEn: 'Dara Kem',
    fullNameKm: 'កែម ដារ៉ា',
    avatarInitials: 'DK',
    avatarColor: '#279B68',
    phone: '077 889 102',
    email: 'dara.kem@example.kh',
    desiredPositionEn: 'Head Cashier / Store Admin',
    desiredPositionKm: 'ប្រធានបេឡា / រដ្ឋបាលហាង',
    skills: ['KHQR', 'POS', 'Excel', 'Cash Control', 'English'],
    experienceYears: 2,
    workExperienceSummary: 'Cashier & daily sales reporting at minimart and cafe chains.',
    education: 'Bachelor in Accounting (Year 4)',
    preferredDistrictIds: ['chamkar-mon', 'mean-chey', 'chbar-ampov'],
    expectedSalaryMin: 250,
    expectedSalaryMax: 360,
    availabilityEn: 'Immediate',
    availabilityKm: 'អាចចូលធ្វើការបានភ្លាម',
    cvStatus: 'uploaded',
    cvFileName: 'Dara_Kem_Cashier_CV.pdf',
    isProfilePublic: true,
    updatedAt: '2026-12-19',
  },
  {
    id: 'JSK-004',
    fullNameEn: 'Sopheaktra Ly',
    fullNameKm: 'លី សុភ័ក្ត្រា',
    avatarInitials: 'SL',
    avatarColor: '#8753C5',
    phone: '015 301 994',
    email: 'sopheaktra.ly@example.kh',
    desiredPositionEn: 'Store Manager',
    desiredPositionKm: 'ប្រធានគ្រប់គ្រងហាង',
    skills: ['Operations', 'Leadership', 'Scheduling', 'P&L Basics', 'Chinese'],
    experienceYears: 5,
    workExperienceSummary: 'Managed 22-staff restaurant & lounge in Chroy Changvar.',
    education: 'Bachelor in Business Management',
    preferredDistrictIds: ['chroy-changvar', 'daun-penh', 'boeng-keng-kang'],
    expectedSalaryMin: 600,
    expectedSalaryMax: 850,
    availabilityEn: '1 Month Notice',
    availabilityKm: 'ជូនដំណឹងមុន ១ ខែ',
    cvStatus: 'uploaded',
    cvFileName: 'Sopheaktra_Ly_Manager_CV.pdf',
    isProfilePublic: true,
    updatedAt: '2026-12-14',
  },
  {
    id: 'JSK-005',
    fullNameEn: 'Bopha Meas',
    fullNameKm: 'មាស បុប្ផា',
    avatarInitials: 'BM',
    avatarColor: '#946342',
    phone: '089 551 740',
    email: 'bopha.meas@example.kh',
    desiredPositionEn: 'Guest Relations / Host',
    desiredPositionKm: 'បុគ្គលិកទទួលភ្ញៀវ',
    skills: ['Hospitality', 'Reservations', 'English', 'Presentation'],
    experienceYears: 2,
    workExperienceSummary: 'Front desk & guest host in Riverside dining district.',
    education: 'Bachelor in Tourism',
    preferredDistrictIds: ['daun-penh', 'prampir-meakkakra', 'chamkar-mon'],
    expectedSalaryMin: 280,
    expectedSalaryMax: 420,
    availabilityEn: 'Immediate',
    availabilityKm: 'អាចចូលធ្វើការបានភ្លាម',
    cvStatus: 'uploaded',
    cvFileName: 'Bopha_Meas_Host_CV.pdf',
    isProfilePublic: true,
    updatedAt: '2026-12-17',
  },
  {
    id: 'JSK-006',
    fullNameEn: 'Rithy Pich',
    fullNameKm: 'ពេជ្រ រិទ្ធី',
    avatarInitials: 'RP',
    avatarColor: '#DC4444',
    phone: '093 662 418',
    email: 'rithy.pich@example.kh',
    desiredPositionEn: 'Sound & Lighting Technician',
    desiredPositionKm: 'អ្នកបច្ចេកទេសសំឡេង និងភ្លើង',
    skills: ['Audio Systems', 'KTV Rigging', 'Lighting', 'Electrical Safety'],
    experienceYears: 3,
    workExperienceSummary: 'Supported KTV & live club audio systems in Sen Sok.',
    education: 'Diploma in Electronics',
    preferredDistrictIds: ['sen-sok', 'por-sen-chey', 'tuol-kouk'],
    expectedSalaryMin: 350,
    expectedSalaryMax: 520,
    availabilityEn: 'Immediate',
    availabilityKm: 'អាចចូលធ្វើការបានភ្លាម',
    cvStatus: 'draft',
    cvFileName: 'Rithy_Pich_Draft_CV.pdf',
    isProfilePublic: true,
    updatedAt: '2026-12-12',
  },
  {
    id: 'JSK-007',
    fullNameEn: 'Kanya Heng',
    fullNameKm: 'ហេង កញ្ញា',
    avatarInitials: 'KH',
    avatarColor: '#3277D5',
    phone: '011 904 128',
    email: 'kanya.heng@example.kh',
    desiredPositionEn: 'Part-Time Barista / Server',
    desiredPositionKm: 'អ្នកឆុងកាហ្វេក្រៅម៉ោង',
    skills: ['Friendly Service', 'Beverage Prep', 'Khmer/English'],
    experienceYears: 1,
    workExperienceSummary: 'Weekend cafe assistant while completing university.',
    education: 'Bachelor Student (Year 3)',
    preferredDistrictIds: ['boeng-keng-kang', 'tuol-kouk', 'prampir-meakkakra'],
    expectedSalaryMin: 130,
    expectedSalaryMax: 200,
    availabilityEn: 'Weekends & Evenings',
    availabilityKm: 'ចុងសប្តាហ៍ និងពេលល្ងាច',
    cvStatus: 'uploaded',
    cvFileName: 'Kanya_Heng_CV.pdf',
    isProfilePublic: true,
    updatedAt: '2026-12-16',
  },
  {
    id: 'JSK-008',
    fullNameEn: 'Piseth Ngov (Private)',
    fullNameKm: 'ង៉ូវ ពិសិដ្ឋ (ឯកជន)',
    avatarInitials: 'PN',
    avatarColor: '#64748B',
    phone: '010 000 111',
    email: 'piseth.private@example.kh',
    desiredPositionEn: 'Operations Coordinator',
    desiredPositionKm: 'អ្នកសម្របសម្រួលប្រតិបត្តិការ',
    skills: ['Scheduling', 'Procurement', 'Admin'],
    experienceYears: 4,
    workExperienceSummary: 'Private profile — hidden from public Job Seeker Directory.',
    education: 'Bachelor in Management',
    preferredDistrictIds: ['dangkao', 'kamboul'],
    expectedSalaryMin: 400,
    expectedSalaryMax: 600,
    availabilityEn: 'Not Actively Looking',
    availabilityKm: 'មិនទាន់ស្វែងរកការងារ',
    cvStatus: 'missing',
    isProfilePublic: false, // Demonstrates consent-gated directory exclusion
    updatedAt: '2026-12-01',
  },
];

export const DEFAULT_CURRENT_SEEKER_ID = 'JSK-001';

export interface RecruitmentSeedBundle {
  jobs: JobPost[];
  staffRequests: StaffRequest[];
  applications: JobApplication[];
  seekers: JobSeekerProfile[];
  activities: RecruitmentActivity[];
  defaultPartnerId: string;
}

/**
 * Generates deterministic demo recruitment records anchored directly to the
 * existing eligible PartnerMember records (no duplicate shop database).
 */
export function buildInitialRecruitmentData(
  members: PartnerMember[],
): RecruitmentSeedBundle {
  const eligible = members.filter(
    (m) => m.status === 'active' && isPartnerMarkerEligible(m),
  );

  // Pick a balanced set of eligible partners spanning ALL 14 districts & ALL 6 categories
  const selectedPartners: PartnerMember[] = [];
  const usedIds = new Set<string>();

  for (const dist of PHNOM_PENH_DISTRICTS) {
    const inDist = eligible.filter((m) => m.districtId === dist.id && !usedIds.has(m.id));
    for (const m of inDist.slice(0, 3)) {
      selectedPartners.push(m);
      usedIds.add(m.id);
    }
  }

  // Fallback if any district had fewer eligible active members
  for (const m of eligible) {
    if (selectedPartners.length >= 42) break;
    if (!usedIds.has(m.id)) {
      selectedPartners.push(m);
      usedIds.add(m.id);
    }
  }

  const jobs: JobPost[] = [];
  const statusPattern: JobStatus[] = [
    'published',
    'published',
    'published',
    'published',
    'published',
    'pending_approval',
    'published',
    'paused',
    'filled',
    'expired',
    'draft',
    'rejected',
  ];

  selectedPartners.forEach((partner, idx) => {
    const compatible = POSITION_TEMPLATES.filter((t) =>
      t.businessCategories.includes(partner.category),
    );
    const tpl = compatible[idx % compatible.length] ?? POSITION_TEMPLATES[0];
    const status = idx < 18 ? 'published' : statusPattern[idx % statusPattern.length];
    const required = (idx % 4) + 1;
    const hired =
      status === 'filled'
        ? required
        : status === 'published' && idx % 3 === 0
          ? Math.max(0, required - 1)
          : 0;
    const postedDay = String(1 + ((idx * 3) % 19)).padStart(2, '0');
    const postedDate = `2026-12-${postedDay}`;
    const expiryDate = status === 'expired' ? '2026-12-05' : `2027-01-${String(10 + (idx % 18)).padStart(2, '0')}`;

    jobs.push({
      id: `JOB-2026-${String(idx + 1).padStart(3, '0')}`,
      partnerId: partner.id,
      businessCategory: partner.category,
      jobCategory: tpl.jobCategory,
      titleEn: tpl.titleEn,
      titleKm: tpl.titleKm,
      positions: [tpl.titleEn],
      staffRequired: required,
      hiredCount: hired,
      salaryMin: tpl.salaryMin,
      salaryMax: tpl.salaryMax,
      salaryType: 'monthly',
      currency: 'USD',
      employmentType: tpl.employmentType,
      workingHours:
        tpl.employmentType === 'part_time'
          ? 'Sat–Sun, 08:00–16:00'
          : partner.category === 'ktv' || partner.category === 'club'
            ? '16:00–00:00 (Shift roster)'
            : '08:00–17:00 (6 days/week)',
      descriptionEn: `${partner.businessNameEn} is recruiting ${required} motivated ${tpl.titleEn} to join our registered partner team in Phnom Penh.`,
      descriptionKm: `${partner.businessNameKm} កំពុងជ្រើសរើសបុគ្គលិកតួនាទី ${tpl.titleKm} ចំនួន ${required} នាក់ ដើម្បីចូលរួមក្រុមការងារ។`,
      responsibilities: tpl.responsibilities,
      requiredSkills: tpl.skills,
      experienceRequired: tpl.experience,
      educationRequired: tpl.education,
      benefits: tpl.benefits,
      contactName: partner.ownerNameEn,
      contactPhone: partner.phone,
      contactEmail: partner.email,
      districtId: partner.districtId,
      communeId: partner.communeId,
      addressEn: partner.addressEn,
      addressKm: partner.addressKm,
      lat: partner.lat,
      lng: partner.lng,
      postedDate,
      expiryDate,
      status,
      rejectionReason:
        status === 'rejected'
          ? 'Salary details and shift schedule require clarification before publishing.'
          : undefined,
      isDemoData: true,
    });
  });

  // Ensure the primary demo shop partner has multiple realistic vacancies & requests
  const defaultPartner = selectedPartners[0] ?? eligible[0];

  const staffRequests: StaffRequest[] = selectedPartners.slice(0, 14).map((partner, idx) => {
    const linkedJob = jobs.find((j) => j.partnerId === partner.id);
    const urgencyList: StaffRequestUrgency[] = ['urgent', 'high', 'normal', 'low'];
    const urgency = urgencyList[idx % urgencyList.length];
    const reqCount = idx === 0 ? 5 : 2 + (idx % 4);
    const hired = idx === 0 ? 2 : idx % 3 === 0 ? 1 : idx % 5 === 0 ? reqCount : 0;
    const status: StaffRequestStatus =
      hired >= reqCount
        ? 'fulfilled'
        : hired > 0
          ? 'partially_filled'
          : 'open';

    return {
      id: `SR-2026-${String(idx + 1).padStart(3, '0')}`,
      partnerId: partner.id,
      businessCategory: partner.category,
      districtId: partner.districtId,
      positionEn: linkedJob?.titleEn ?? 'Service Staff',
      positionKm: linkedJob?.titleKm ?? 'បុគ្គលិកសេវាកម្ម',
      staffRequired: reqCount,
      hiredCount: hired,
      requestDate: `2026-12-${String(2 + idx).padStart(2, '0')}`,
      urgency,
      status,
      linkedJobId: linkedJob?.id,
      notes:
        idx === 0
          ? 'Peak season expansion — prioritize candidates with KHQR & POS experience.'
          : undefined,
    };
  });

  // Add extra distinct role requests on defaultPartner to illustrate "2 Cashiers, 3 Waiters, 1 Manager"
  if (defaultPartner) {
    staffRequests.unshift(
      {
        id: 'SR-2026-101',
        partnerId: defaultPartner.id,
        businessCategory: defaultPartner.category,
        districtId: defaultPartner.districtId,
        positionEn: 'Cashier',
        positionKm: 'បេឡា',
        staffRequired: 2,
        hiredCount: 1,
        requestDate: '2026-12-10',
        urgency: 'high',
        status: 'partially_filled',
        linkedJobId: jobs[0]?.id,
        notes: 'Morning and evening POS counter shifts.',
      },
      {
        id: 'SR-2026-102',
        partnerId: defaultPartner.id,
        businessCategory: defaultPartner.category,
        districtId: defaultPartner.districtId,
        positionEn: 'Waiter',
        positionKm: 'អ្នករត់តុ',
        staffRequired: 3,
        hiredCount: 0,
        requestDate: '2026-12-14',
        urgency: 'urgent',
        status: 'open',
      },
      {
        id: 'SR-2026-103',
        partnerId: defaultPartner.id,
        businessCategory: defaultPartner.category,
        districtId: defaultPartner.districtId,
        positionEn: 'Floor Manager',
        positionKm: 'ប្រធានគ្រប់គ្រង',
        staffRequired: 1,
        hiredCount: 0,
        requestDate: '2026-12-16',
        urgency: 'normal',
        status: 'open',
      },
    );
  }

  const appStatuses: ApplicationStatus[] = [
    'new',
    'reviewing',
    'shortlisted',
    'interview_scheduled',
    'accepted',
    'rejected',
    'withdrawn',
  ];

  const applications: JobApplication[] = [];
  const publishedJobs = jobs.filter((j) => j.status === 'published' || j.status === 'filled');

  for (let i = 0; i < Math.min(28, publishedJobs.length * 2); i++) {
    const job = publishedJobs[i % publishedJobs.length];
    const seeker = INITIAL_JOB_SEEKERS[i % 7]; // Keep private JSK-008 out of random public apps
    const status = appStatuses[i % appStatuses.length];
    const day = String(5 + (i % 15)).padStart(2, '0');
    const appliedDate = `2026-12-${day}`;

    // Avoid duplicate (jobId, seekerId) pairs
    if (applications.some((a) => a.jobId === job.id && a.seekerId === seeker.id)) {
      continue;
    }

    const history: JobApplication['statusHistory'] = [
      {status: 'new', date: appliedDate, note: 'Application submitted via Job Seeker App.'},
    ];
    if (status !== 'new') {
      history.push({status: 'reviewing', date: appliedDate, note: 'Profile reviewed by hiring team.'});
    }
    if (status === 'shortlisted' || status === 'interview_scheduled' || status === 'accepted') {
      history.push({status: 'shortlisted', date: `2026-12-${String(Math.min(20, 6 + (i % 14))).padStart(2, '0')}`});
    }
    if (status === 'interview_scheduled' || status === 'accepted') {
      history.push({
        status: 'interview_scheduled',
        date: '2026-12-20',
        note: 'On-site interview scheduled at registered shop address.',
      });
    }
    if (status === 'accepted' || status === 'rejected' || status === 'withdrawn') {
      history.push({status, date: '2026-12-20'});
    }

    applications.push({
      id: `APP-2026-${String(i + 1).padStart(3, '0')}`,
      jobId: job.id,
      partnerId: job.partnerId,
      seekerId: seeker.id,
      applicantName: seeker.fullNameEn,
      applicantPhone: seeker.phone,
      applicantEmail: seeker.email,
      appliedPosition: job.titleEn,
      appliedDate,
      experienceYears: seeker.experienceYears,
      cvFileName: seeker.cvFileName ?? 'Candidate_CV.pdf',
      coverNote: `Interested in joining your Phnom Penh team as ${job.titleEn}. Available ${seeker.availabilityEn.toLowerCase()}.`,
      status,
      interviewDate: status === 'interview_scheduled' ? '2026-12-23 10:30' : undefined,
      interviewLocation: status === 'interview_scheduled' ? job.addressEn : undefined,
      internalNotes:
        status === 'shortlisted'
          ? 'Strong bilingual communication and relevant experience.'
          : undefined,
      statusHistory: history,
    });
  }

  const activities: RecruitmentActivity[] = [
    {
      id: 'RA-01',
      timestamp: '2026-12-20 09:40',
      actor: 'Sokunthea Meas',
      actorRole: 'admin',
      actionEn: 'Published job vacancy after compliance review',
      actionKm: 'បានផ្សព្វផ្សាយដំណឹងជ្រើសរើសបុគ្គលិក',
      targetName: jobs[0]?.titleEn ?? 'Head Cashier',
      type: 'approval',
    },
    {
      id: 'RA-02',
      timestamp: '2026-12-20 08:15',
      actor: defaultPartner?.ownerNameEn ?? 'Shop Manager',
      actorRole: 'partner',
      actionEn: 'Submitted urgent staff request (3 Waiters)',
      actionKm: 'បានដាក់សំណើបុគ្គលិកបន្ទាន់ (អ្នករត់តុ ៣ នាក់)',
      targetName: defaultPartner?.businessNameEn ?? 'Partner Shop',
      type: 'request',
    },
    {
      id: 'RA-03',
      timestamp: '2026-12-19 16:50',
      actor: 'Sreymom Chan',
      actorRole: 'seeker',
      actionEn: 'Applied for Specialty Barista position',
      actionKm: 'បានដាក់ពាក្យតួនាទីអ្នកឆុងកាហ្វេជំនាញ',
      targetName: applications[0]?.appliedPosition ?? 'Barista',
      type: 'application',
    },
    {
      id: 'RA-04',
      timestamp: '2026-12-19 14:10',
      actor: 'Sokunthea Meas',
      actorRole: 'admin',
      actionEn: 'Scheduled candidate interview',
      actionKm: 'បានណាត់សម្ភាសន៍បេក្ខជន',
      targetName: applications[3]?.applicantName ?? 'Candidate',
      type: 'interview',
    },
    {
      id: 'RA-05',
      timestamp: '2026-12-18 11:25',
      actor: defaultPartner?.ownerNameEn ?? 'Shop Manager',
      actorRole: 'partner',
      actionEn: 'Marked applicant as hired',
      actionKm: 'បានកត់ត្រាបេក្ខជនចូលធ្វើការ',
      targetName: applications[4]?.applicantName ?? 'Hired Staff',
      type: 'hire',
    },
  ];

  return {
    jobs,
    staffRequests,
    applications,
    seekers: INITIAL_JOB_SEEKERS,
    activities,
    defaultPartnerId: defaultPartner?.id ?? members[0]?.id ?? '',
  };
}
