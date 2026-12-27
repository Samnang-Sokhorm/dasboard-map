import type {BusinessCategoryMeta, CommuneDef, DistrictDef} from '../types/apmp';

export const BUSINESS_CATEGORIES: BusinessCategoryMeta[] = [
  {
    id: 'restaurant',
    color: '#DC4444',
    bgSoft: '#FCECEC',
    nameEn: 'Restaurant',
    nameKm: 'ភោជនីយដ្ឋាន',
    descEn: 'Full-service dining establishments, Khmer cuisine venues, and family restaurants.',
    descKm: 'ភោជនីយដ្ឋានបម្រើម្ហូបខ្មែរ អន្តរជាតិ និងកន្លែងទទួលទានអាហារលក្ខណៈគ្រួសារ។',
  },
  {
    id: 'cafe',
    color: '#946342',
    bgSoft: '#F5EFEA',
    nameEn: 'Cafe',
    nameKm: 'ហាងកាហ្វេ',
    descEn: 'Specialty coffee shops, bakeries, tea houses, and casual beverage lounges.',
    descKm: 'ហាងកាហ្វេ ហាងនំប៉័ង ហាងតែ និងកន្លែងសម្រាកពិសាភេសជ្ជៈ។',
  },
  {
    id: 'ktv',
    color: '#8753C5',
    bgSoft: '#F3EDF9',
    nameEn: 'KTV',
    nameKm: 'ខារ៉ាអូខេ (KTV)',
    descEn: 'Licensed karaoke lounges and private entertainment suite operators.',
    descKm: 'កន្លែងកម្សាន្តខារ៉ាអូខេ និងបន្ទប់ច្រៀងឯកជនដែលមានអាជ្ញាប័ណ្ណ។',
  },
  {
    id: 'pub',
    color: '#E68B2E',
    bgSoft: '#FDF3E8',
    nameEn: 'Pub',
    nameKm: 'ហាងស្រាបៀរ (Pub)',
    descEn: 'Neighborhood pubs, craft beverage bars, and casual evening dining venues.',
    descKm: 'បារ ហាងស្រាបៀរ និងកន្លែងជួបជុំកម្សាន្តពេលល្ងាច។',
  },
  {
    id: 'club',
    color: '#3277D5',
    bgSoft: '#EAF1FB',
    nameEn: 'Club',
    nameKm: 'ក្លឹបកម្សាន្ត',
    descEn: 'Large-format nightlife venues, live music clubs, and event halls.',
    descKm: 'ក្លឹបកម្សាន្តពេលរាត្រី ឆាកតន្ត្រីផ្ទាល់ និងសាលរៀបចំកម្មវិធី។',
  },
  {
    id: 'shop',
    color: '#279B68',
    bgSoft: '#E9F5EF',
    nameEn: 'Shop',
    nameKm: 'ហាងលក់ទំនិញ',
    descEn: 'Retail outlets, convenience stores, specialty boutiques, and supply shops.',
    descKm: 'ហាងលក់រាយ ហាងទំនិញទូទៅ ម៉ាត និងហាងផ្គត់ផ្គង់ផលិតផល។',
  },
];

export const CATEGORY_BY_ID: Record<string, BusinessCategoryMeta> = Object.fromEntries(
  BUSINESS_CATEGORIES.map((c) => [c.id, c]),
);

export const PHNOM_PENH_CITY = {
  id: 'phnom-penh',
  nameEn: 'Phnom Penh, Cambodia',
  nameKm: 'រាជធានីភ្នំពេញ',
  shortEn: 'Phnom Penh',
  shortKm: 'ភ្នំពេញ',
  center: [11.5564, 104.9282] as [number, number],
  defaultZoom: 12,
  bounds: {
    minLat: 11.42,
    maxLat: 11.72,
    minLng: 104.72,
    maxLng: 105.05,
  },
};

/**
 * All 14 official administrative districts (Khan / ខណ្ឌ) of Phnom Penh
 * with accurate representative communes (Sangkat / សង្កាត់) in English and Khmer.
 * Area values are approximate administrative figures for density demo analytics.
 * Coordinates assigned to mock member records are for UI demonstration only.
 */
export const PHNOM_PENH_DISTRICTS: DistrictDef[] = [
  {
    id: 'chamkar-mon',
    code: '1201',
    nameEn: 'Chamkar Mon',
    nameKm: 'ចំការមន',
    areaKm2: 7.4,
    weight: 10,
    lat: 11.5396,
    lng: 104.9267,
    spread: 0.011,
    communes: [
      {id: 'cm-tonle-bassac', nameEn: 'Tonle Bassac', nameKm: 'ទន្លេបាសាក់', lat: 11.5432, lng: 104.9338, spread: 0.0065},
      {id: 'cm-tuol-tumpung-1', nameEn: 'Tuol Tumpung 1', nameKm: 'ទួលទំពូងទី១', lat: 11.5408, lng: 104.9163, spread: 0.0045},
      {id: 'cm-tuol-tumpung-2', nameEn: 'Tuol Tumpung 2', nameKm: 'ទួលទំពូងទី២', lat: 11.5349, lng: 104.9154, spread: 0.0048},
      {id: 'cm-boeng-trabek', nameEn: 'Boeng Trabek', nameKm: 'បឹងត្របែក', lat: 11.5356, lng: 104.9248, spread: 0.0052},
      {id: 'cm-phsar-daeum-thkov', nameEn: 'Phsar Daeum Thkov', nameKm: 'ផ្សារដើមថ្កូវ', lat: 11.5295, lng: 104.9206, spread: 0.0055},
    ],
  },
  {
    id: 'daun-penh',
    code: '1202',
    nameEn: 'Daun Penh',
    nameKm: 'ដូនពេញ',
    areaKm2: 7.4,
    weight: 13,
    lat: 11.5712,
    lng: 104.9225,
    spread: 0.010,
    communes: [
      {id: 'dp-wat-phnom', nameEn: 'Wat Phnom', nameKm: 'វត្តភ្នំ', lat: 11.5764, lng: 104.9234, spread: 0.0048},
      {id: 'dp-phsar-chas', nameEn: 'Phsar Chas', nameKm: 'ផ្សារចាស់', lat: 11.5728, lng: 104.9288, spread: 0.0038},
      {id: 'dp-phsar-kandal-1', nameEn: 'Phsar Kandal 1', nameKm: 'ផ្សារកណ្តាលទី១', lat: 11.5688, lng: 104.9296, spread: 0.0036},
      {id: 'dp-chey-chumneas', nameEn: 'Chey Chumneas', nameKm: 'ជ័យជំនះ', lat: 11.5624, lng: 104.9301, spread: 0.0042},
      {id: 'dp-phsar-thmei-1', nameEn: 'Phsar Thmei 1', nameKm: 'ផ្សារថ្មីទី១', lat: 11.5702, lng: 104.9207, spread: 0.0036},
      {id: 'dp-boeng-raing', nameEn: 'Boeng Raing', nameKm: 'បឹងរាំង', lat: 11.5622, lng: 104.9236, spread: 0.0039},
      {id: 'dp-chaktomuk', nameEn: 'Chaktomuk', nameKm: 'ចតុមុខ', lat: 11.5579, lng: 104.9285, spread: 0.0044},
      {id: 'dp-srah-chak', nameEn: 'Srah Chak', nameKm: 'ស្រះចក', lat: 11.5825, lng: 104.9161, spread: 0.0062},
    ],
  },
  {
    id: 'prampir-meakkakra',
    code: '1203',
    nameEn: 'Prampir Meakkakra',
    nameKm: '៧មករា',
    areaKm2: 2.2,
    weight: 7,
    lat: 11.5613,
    lng: 104.9102,
    spread: 0.0065,
    communes: [
      {id: 'pm-orusey-1', nameEn: 'O Russei 1', nameKm: 'អូរឫស្សីទី១', lat: 11.5635, lng: 104.9162, spread: 0.0032},
      {id: 'pm-orusey-2', nameEn: 'O Russei 2', nameKm: 'អូរឫស្សីទី២', lat: 11.5612, lng: 104.9145, spread: 0.0030},
      {id: 'pm-monorom', nameEn: 'Monorom', nameKm: 'មនោរម្យ', lat: 11.5671, lng: 104.9135, spread: 0.0034},
      {id: 'pm-mittapheap', nameEn: 'Mittapheap', nameKm: 'មិត្តភាព', lat: 11.5649, lng: 104.9082, spread: 0.0034},
      {id: 'pm-veal-vong', nameEn: 'Veal Vong', nameKm: 'វាលវង់', lat: 11.5615, lng: 104.9045, spread: 0.0042},
      {id: 'pm-boeng-pralit', nameEn: 'Boeng Pralit', nameKm: 'បឹងព្រលិត', lat: 11.5566, lng: 104.9148, spread: 0.0035},
    ],
  },
  {
    id: 'tuol-kouk',
    code: '1204',
    nameEn: 'Tuol Kouk',
    nameKm: 'ទួលគោក',
    areaKm2: 8.0,
    weight: 10,
    lat: 11.5724,
    lng: 104.8965,
    spread: 0.011,
    communes: [
      {id: 'tk-boeng-kak-1', nameEn: 'Boeng Kak 1', nameKm: 'បឹងកក់ទី១', lat: 11.5792, lng: 104.8982, spread: 0.0055},
      {id: 'tk-boeng-kak-2', nameEn: 'Boeng Kak 2', nameKm: 'បឹងកក់ទី២', lat: 11.5728, lng: 104.8919, spread: 0.0052},
      {id: 'tk-phsar-depot-1', nameEn: 'Phsar Depou 1', nameKm: 'ផ្សារដេប៉ូទី១', lat: 11.5665, lng: 104.9022, spread: 0.0042},
      {id: 'tk-phsar-depot-2', nameEn: 'Phsar Depou 2', nameKm: 'ផ្សារដេប៉ូទី២', lat: 11.5625, lng: 104.8988, spread: 0.0042},
      {id: 'tk-tuek-laak-1', nameEn: 'Tuek Laak 1', nameKm: 'ទឹកល្អក់ទី១', lat: 11.5688, lng: 104.8916, spread: 0.0045},
      {id: 'tk-tuek-laak-2', nameEn: 'Tuek Laak 2', nameKm: 'ទឹកល្អក់ទី២', lat: 11.5624, lng: 104.8926, spread: 0.0045},
      {id: 'tk-boeng-salang', nameEn: 'Boeng Salang', nameKm: 'បឹងសាឡាង', lat: 11.5563, lng: 104.8962, spread: 0.0048},
    ],
  },
  {
    id: 'dangkao',
    code: '1205',
    nameEn: 'Dangkao',
    nameKm: 'ដង្កោ',
    areaKm2: 197.9,
    weight: 4,
    lat: 11.4988,
    lng: 104.8785,
    spread: 0.018,
    communes: [
      {id: 'dk-dangkao', nameEn: 'Dangkao', nameKm: 'ដង្កោ', lat: 11.5142, lng: 104.8886, spread: 0.0085},
      {id: 'dk-cheung-aek', nameEn: 'Cheung Aek', nameKm: 'ជើងឯក', lat: 11.4865, lng: 104.9002, spread: 0.0092},
      {id: 'dk-pong-tuek', nameEn: 'Pong Tuek', nameKm: 'ពងទឹក', lat: 11.4832, lng: 104.8554, spread: 0.0102},
      {id: 'dk-prey-sar', nameEn: 'Prey Sar', nameKm: 'ព្រៃស', lat: 11.5008, lng: 104.8648, spread: 0.0090},
    ],
  },
  {
    id: 'mean-chey',
    code: '1206',
    nameEn: 'Mean Chey',
    nameKm: 'មានជ័យ',
    areaKm2: 26.8,
    weight: 7,
    lat: 11.5228,
    lng: 104.9102,
    spread: 0.013,
    communes: [
      {id: 'mc-stueng-mean-chey-1', nameEn: 'Stueng Mean Chey 1', nameKm: 'ស្ទឹងមានជ័យទី១', lat: 11.5396, lng: 104.8926, spread: 0.0068},
      {id: 'mc-stueng-mean-chey-2', nameEn: 'Stueng Mean Chey 2', nameKm: 'ស្ទឹងមានជ័យទី២', lat: 11.5326, lng: 104.8842, spread: 0.0072},
      {id: 'mc-boeng-tompun-1', nameEn: 'Boeng Tompun 1', nameKm: 'បឹងទំពុនទី១', lat: 11.5284, lng: 104.9082, spread: 0.0065},
      {id: 'mc-boeng-tompun-2', nameEn: 'Boeng Tompun 2', nameKm: 'បឹងទំពុនទី២', lat: 11.5194, lng: 104.9118, spread: 0.0065},
      {id: 'mc-chak-angrae-leu', nameEn: 'Chak Angrae Leu', nameKm: 'ចាក់អង្រែលើ', lat: 11.5192, lng: 104.9265, spread: 0.0065},
      {id: 'mc-chak-angrae-kraom', nameEn: 'Chak Angrae Kraom', nameKm: 'ចាក់អង្រែក្រោម', lat: 11.5008, lng: 104.9324, spread: 0.0075},
    ],
  },
  {
    id: 'russey-keo',
    code: '1207',
    nameEn: 'Russey Keo',
    nameKm: 'ឫស្សីកែវ',
    areaKm2: 24.4,
    weight: 6,
    lat: 11.6132,
    lng: 104.9068,
    spread: 0.014,
    communes: [
      {id: 'rk-tuol-sangke-1', nameEn: 'Tuol Sangke 1', nameKm: 'ទួលសង្កែទី១', lat: 11.5948, lng: 104.9114, spread: 0.0068},
      {id: 'rk-tuol-sangke-2', nameEn: 'Tuol Sangke 2', nameKm: 'ទួលសង្កែទី២', lat: 11.5975, lng: 104.8992, spread: 0.0068},
      {id: 'rk-kilometre-6', nameEn: 'Kilometre Lekh Prammuoy', nameKm: 'គីឡូម៉ែត្រលេខ៦', lat: 11.6126, lng: 104.9078, spread: 0.0072},
      {id: 'rk-russey-keo', nameEn: 'Russey Keo', nameKm: 'ឫស្សីកែវ', lat: 11.6088, lng: 104.9168, spread: 0.0062},
      {id: 'rk-chraing-chamres-1', nameEn: 'Chraing Chamres 1', nameKm: 'ច្រាំងចំរេះទី១', lat: 11.6302, lng: 104.8986, spread: 0.0080},
    ],
  },
  {
    id: 'sen-sok',
    code: '1208',
    nameEn: 'Sen Sok',
    nameKm: 'សែនសុខ',
    areaKm2: 39.2,
    weight: 9,
    lat: 11.5846,
    lng: 104.8648,
    spread: 0.016,
    communes: [
      {id: 'ss-phnom-penh-thmei', nameEn: 'Phnom Penh Thmei', nameKm: 'ភ្នំពេញថ្មី', lat: 11.5882, lng: 104.8812, spread: 0.0085},
      {id: 'ss-tuek-thla', nameEn: 'Tuek Thla', nameKm: 'ទឹកថ្លា', lat: 11.5642, lng: 104.8768, spread: 0.0075},
      {id: 'ss-khmuonh', nameEn: 'Khmuonh', nameKm: 'ឃ្មួញ', lat: 11.6114, lng: 104.8672, spread: 0.0092},
      {id: 'ss-krang-thnong', nameEn: 'Krang Thnong', nameKm: 'ក្រាំងធ្នង់', lat: 11.5884, lng: 104.8442, spread: 0.0095},
      {id: 'ss-ouk-khlaing', nameEn: 'Ou Baek K’am', nameKm: 'អូរបែកក្អម', lat: 11.5558, lng: 104.8805, spread: 0.0068},
    ],
  },
  {
    id: 'por-sen-chey',
    code: '1209',
    nameEn: 'Por Sen Chey',
    nameKm: 'ពោធិ៍សែនជ័យ',
    areaKm2: 67.2,
    weight: 6,
    lat: 11.5398,
    lng: 104.8322,
    spread: 0.018,
    communes: [
      {id: 'psc-chaom-chau-1', nameEn: 'Chaom Chau 1', nameKm: 'ចោមចៅទី១', lat: 11.5224, lng: 104.8554, spread: 0.0085},
      {id: 'psc-chaom-chau-2', nameEn: 'Chaom Chau 2', nameKm: 'ចោមចៅទី២', lat: 11.5335, lng: 104.8342, spread: 0.0090},
      {id: 'psc-kakab-1', nameEn: 'Kakab 1', nameKm: 'កាកាបទី១', lat: 11.5552, lng: 104.8556, spread: 0.0078},
      {id: 'psc-kakab-2', nameEn: 'Kakab 2', nameKm: 'កាកាបទី២', lat: 11.5642, lng: 104.8424, spread: 0.0082},
      {id: 'psc-samraong-kraom', nameEn: 'Samraong Kraom', nameKm: 'សំរោងក្រោម', lat: 11.5612, lng: 104.8124, spread: 0.0095},
    ],
  },
  {
    id: 'chroy-changvar',
    code: '1210',
    nameEn: 'Chroy Changvar',
    nameKm: 'ជ្រោយចង្វារ',
    areaKm2: 85.9,
    weight: 5,
    lat: 11.6015,
    lng: 104.9336,
    spread: 0.015,
    communes: [
      {id: 'cc-chroy-changvar', nameEn: 'Chroy Changvar', nameKm: 'ជ្រោយចង្វារ', lat: 11.5924, lng: 104.9348, spread: 0.0075},
      {id: 'cc-prek-leap', nameEn: 'Prek Leap', nameKm: 'ព្រែកលៀប', lat: 11.6226, lng: 104.9288, spread: 0.0082},
      {id: 'cc-prek-tasek', nameEn: 'Prek Tasek', nameKm: 'ព្រែកតាសេក', lat: 11.6415, lng: 104.9242, spread: 0.0088},
      {id: 'cc-koh-dach', nameEn: 'Koh Dach', nameKm: 'កោះដាច់', lat: 11.6478, lng: 104.9562, spread: 0.0095},
    ],
  },
  {
    id: 'prek-pnov',
    code: '1211',
    nameEn: 'Prek Pnov',
    nameKm: 'ព្រែកព្នៅ',
    areaKm2: 116.8,
    weight: 3,
    lat: 11.6538,
    lng: 104.8554,
    spread: 0.016,
    communes: [
      {id: 'pp-prek-pnov', nameEn: 'Prek Pnov', nameKm: 'ព្រែកព្នៅ', lat: 11.6624, lng: 104.8648, spread: 0.0090},
      {id: 'pp-samraong', nameEn: 'Samraong', nameKm: 'សំរោង', lat: 11.6665, lng: 104.8415, spread: 0.0095},
      {id: 'pp-kouk-roka', nameEn: 'Kouk Roka', nameKm: 'គោករកា', lat: 11.6312, lng: 104.8286, spread: 0.0105},
      {id: 'pp-ponsang', nameEn: 'Ponsang', nameKm: 'ពន្សាំង', lat: 11.6428, lng: 104.8012, spread: 0.0105},
    ],
  },
  {
    id: 'chbar-ampov',
    code: '1212',
    nameEn: 'Chbar Ampov',
    nameKm: 'ច្បារអំពៅ',
    areaKm2: 86.2,
    weight: 6,
    lat: 11.5256,
    lng: 104.9522,
    spread: 0.014,
    communes: [
      {id: 'ca-chbar-ampov-1', nameEn: 'Chbar Ampov 1', nameKm: 'ច្បារអំពៅទី១', lat: 11.5318, lng: 104.9388, spread: 0.0055},
      {id: 'ca-chbar-ampov-2', nameEn: 'Chbar Ampov 2', nameKm: 'ច្បារអំពៅទី២', lat: 11.5326, lng: 104.9482, spread: 0.0062},
      {id: 'ca-niroth', nameEn: 'Niroth', nameKm: 'និរោធ', lat: 11.5276, lng: 104.9612, spread: 0.0080},
      {id: 'ca-prek-pra', nameEn: 'Prek Pra', nameKm: 'ព្រែកប្រា', lat: 11.5112, lng: 104.9472, spread: 0.0075},
      {id: 'ca-veal-sbov', nameEn: 'Veal Sbov', nameKm: 'វាលស្បូវ', lat: 11.5186, lng: 104.9792, spread: 0.0088},
    ],
  },
  {
    id: 'boeng-keng-kang',
    code: '1213',
    nameEn: 'Boeng Keng Kang',
    nameKm: 'បឹងកេងកង',
    areaKm2: 3.4,
    weight: 11,
    lat: 11.5504,
    lng: 104.9206,
    spread: 0.0078,
    communes: [
      {id: 'bkk-1', nameEn: 'Boeng Keng Kang 1', nameKm: 'បឹងកេងកងទី១', lat: 11.5518, lng: 104.9268, spread: 0.0042},
      {id: 'bkk-2', nameEn: 'Boeng Keng Kang 2', nameKm: 'បឹងកេងកងទី២', lat: 11.5504, lng: 104.9182, spread: 0.0038},
      {id: 'bkk-3', nameEn: 'Boeng Keng Kang 3', nameKm: 'បឹងកេងកងទី៣', lat: 11.5458, lng: 104.9196, spread: 0.0040},
      {id: 'bkk-olympic', nameEn: 'Olympic', nameKm: 'អូឡាំពិក', lat: 11.5542, lng: 104.9125, spread: 0.0038},
      {id: 'bkk-tumnob-tuek', nameEn: 'Tumnob Tuek', nameKm: 'ទំនប់ទឹក', lat: 11.5446, lng: 104.9102, spread: 0.0042},
      {id: 'bkk-tuol-svay-prey-1', nameEn: 'Tuol Svay Prey 1', nameKm: 'ទួលស្វាយព្រៃទី១', lat: 11.5512, lng: 104.9062, spread: 0.0038},
      {id: 'bkk-tuol-svay-prey-2', nameEn: 'Tuol Svay Prey 2', nameKm: 'ទួលស្វាយព្រៃទី២', lat: 11.5464, lng: 104.9056, spread: 0.0038},
    ],
  },
  {
    id: 'kamboul',
    code: '1214',
    nameEn: 'Kamboul',
    nameKm: 'កំបូល',
    areaKm2: 88.6,
    weight: 3,
    lat: 11.5284,
    lng: 104.7916,
    spread: 0.017,
    communes: [
      {id: 'kb-kamboul', nameEn: 'Kamboul', nameKm: 'កំបូល', lat: 11.5318, lng: 104.7892, spread: 0.0085},
      {id: 'kb-kantaok', nameEn: 'Kantaok', nameKm: 'កន្ទោក', lat: 11.5282, lng: 104.8086, spread: 0.0082},
      {id: 'kb-snaor', nameEn: 'Snaor', nameKm: 'ស្នោរ', lat: 11.5528, lng: 104.7824, spread: 0.0095},
      {id: 'kb-ovlaok', nameEn: 'Ovlaok', nameKm: 'ឱឡោក', lat: 11.5096, lng: 104.7782, spread: 0.0092},
    ],
  },
];

export const DISTRICT_BY_ID: Record<string, DistrictDef> = Object.fromEntries(
  PHNOM_PENH_DISTRICTS.map((d) => [d.id, d]),
);

export const COMMUNE_BY_ID: Record<string, CommuneDef & {districtId: string}> = {};
for (const dist of PHNOM_PENH_DISTRICTS) {
  for (const com of dist.communes) {
    COMMUNE_BY_ID[com.id] = {
      ...com,
      districtId: dist.id,
    };
  }
}

export function formatPhnomPenhAddress(
  houseNo: string,
  street: string,
  communeId: string,
  districtId: string,
): {addressEn: string; addressKm: string} {
  const com = COMMUNE_BY_ID[communeId];
  const dist = DISTRICT_BY_ID[districtId];
  const cleanHouse = houseNo.trim();
  const cleanStreet = street.trim();
  const enParts = [
    cleanHouse ? `No. ${cleanHouse}` : '',
    cleanStreet,
    com ? `Sangkat ${com.nameEn}` : '',
    dist ? `Khan ${dist.nameEn}` : '',
    'Phnom Penh',
  ].filter(Boolean);
  const kmParts = [
    cleanHouse ? `ផ្ទះលេខ ${cleanHouse}` : '',
    cleanStreet,
    com ? `សង្កាត់${com.nameKm}` : '',
    dist ? `ខណ្ឌ${dist.nameKm}` : '',
    'រាជធានីភ្នំពេញ',
  ].filter(Boolean);
  return {
    addressEn: enParts.join(', '),
    addressKm: kmParts.join(', '),
  };
}
