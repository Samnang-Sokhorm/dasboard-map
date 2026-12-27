import type {Language} from '../types/apmp';

export interface Translations {
  appName: string;
  appShort: string;
  demoNotice: string;
  nav: {
    dashboard: string;
    map: string;
    members: string;
    directory: string;
    categories: string;
    locations: string;
    'job-overview': string;
    'job-posts': string;
    'staff-requests': string;
    applicants: string;
    'job-seekers': string;
    'job-map': string;
    'recruitment-reports': string;
    'skill-dashboard': string;
    'test-centers': string;
    'skill-assessments': string;
    'test-bookings': string;
    'qr-checkin': string;
    'assessment-results': string;
    certificates: string;
    reports: string;
    admin: string;
    settings: string;
  };
  navGroups: {
    overview: string;
    registry: string;
    recruitment: string;
    skillTests: string;
    governance: string;
  };
  header: {
    searchPlaceholder: string;
    notifications: string;
    markAllRead: string;
    profile: string;
    roleLabel: string;
    signOut: string;
    accountSettings: string;
    adminConsole: string;
  };
  common: {
    all: string;
    active: string;
    pending: string;
    inactive: string;
    suspended: string;
    expired: string;
    verified: string;
    unverified: string;
    missing: string;
    invalid: string;
    search: string;
    resetFilters: string;
    exportCsv: string;
    cancel: string;
    save: string;
    create: string;
    edit: string;
    delete: string;
    close: string;
    viewProfile: string;
    actions: string;
    showing: string;
    of: string;
    page: string;
    previous: string;
    next: string;
    noResults: string;
    confirmDelete: string;
    category: string;
    district: string;
    commune: string;
    street: string;
    houseNo: string;
    status: string;
    gpsStatus: string;
    phone: string;
    address: string;
    owner: string;
    memberId: string;
    businessName: string;
    date: string;
    loading: string;
    demoTag: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    totalMembers: string;
    activeMembers: string;
    pendingMembers: string;
    inactiveMembers: string;
    withGps: string;
    missingGps: string;
    growthTitle: string;
    categoryTitle: string;
    districtTitle: string;
    communeTitle: string;
    densityTitle: string;
    categoryByDistrictTitle: string;
    growthByDistrictTitle: string;
    gpsByDistrictTitle: string;
    partnersPerKm2: string;
    statusTitle: string;
    recentRegistrations: string;
    recentActivities: string;
    geoOverview: string;
    openFullMap: string;
    registered: string;
    activeSeries: string;
    gpsCoverage: string;
    vsLastQuarter: string;
    requiresReview: string;
    areaKm2: string;
    mapCardTitle: string;
    mapCardSubtitle: string;
    mapLevelDistrict: string;
    mapLevelCategory: string;
    mapLevelBusiness: string;
    statTotalBusinesses: string;
    statTotalDistricts: string;
    statActiveMembers: string;
    statGpsVerified: string;
    activeBusinesses: string;
    categoriesPresent: string;
    zoomToCategories: string;
    zoomToBusinesses: string;
    resetView: string;
    businessesInCluster: string;
  };
  map: {
    title: string;
    searchPlaceholder: string;
    allCategories: string;
    allDistricts: string;
    allCommunes: string;
    allStatuses: string;
    allGps: string;
    filteredCount: string;
    selectedDistrictCount: string;
    legend: string;
    mapView: string;
    listView: string;
    fullscreen: string;
    exitFullscreen: string;
    locateMe: string;
    baseLayer: string;
    layerLight: string;
    layerStandard: string;
    layerSatellite: string;
    clusterHint: string;
    demoCoordNote: string;
    missingGpsNote: string;
    filters: string;
    hideFilters: string;
    showFilters: string;
    applyFilters: string;
    resetMapView: string;
    showLegend: string;
    hideLegend: string;
    refreshData: string;
    refreshingData: string;
    districtAnalytics: string;
    allDistrictsSummary: string;
    zoomIn: string;
    zoomOut: string;
    mapTypeMap: string;
    mapTypeSatellite: string;
    visibleClusters: string;
    mapStatusCenter: string;
    googleMapsLoading: string;
    missingApiKeyTitle: string;
    missingApiKeyBody: string;
    missingApiKeyHint: string;
    authErrorTitle: string;
    authErrorBody: string;
    loadErrorTitle: string;
    loadErrorBody: string;
    quotaErrorTitle: string;
    quotaErrorBody: string;
    quotaErrorLinkLabel: string;
    switchToListView: string;
    retryMap: string;
    emptyDatasetTitle: string;
    emptyDatasetBody: string;
    noMatchingTitle: string;
    noMatchingBody: string;
    invalidCoordsExcluded: string;
    pendingChangesHint: string;
    partnerOnlyBadge: string;
    unverifiedPinNote: string;
    partnersShort: string;
    selectedDistrictLabel: string;
    clearDistrictSelection: string;
    zoneClickHint: string;
    boundaryAttribution: string;
    showZoneLabels: string;
  };
  members: {
    title: string;
    subtitle: string;
    addMember: string;
    editMember: string;
    columns: string;
    selectedCount: string;
    activateSelected: string;
    deactivateSelected: string;
    membershipDate: string;
    renewalDate: string;
    licenseNo: string;
    employees: string;
    latitude: string;
    longitude: string;
    email: string;
    notes: string;
    businessNameEn: string;
    businessNameKm: string;
    ownerNameEn: string;
    ownerNameKm: string;
    addressEn: string;
    addressKm: string;
    bulkConfirmTitle: string;
    bulkConfirmDesc: string;
    simulateLoading: string;
    emptyTitle: string;
    emptyDesc: string;
  };
  profile: {
    basicInfo: string;
    businessInfo: string;
    ownerContact: string;
    locationMap: string;
    membershipInfo: string;
    activityHistory: string;
    editMember: string;
    noCoordinates: string;
    openInMap: string;
    registeredOn: string;
    renewalOn: string;
    verifiedBy: string;
  };
  directory: {
    title: string;
    subtitle: string;
    gridView: string;
    listView: string;
  };
  categories: {
    title: string;
    subtitle: string;
    partners: string;
    activeRate: string;
    gpsRate: string;
    editCategory: string;
    descriptionEn: string;
    descriptionKm: string;
    shareOfTotal: string;
  };
  locations: {
    title: string;
    subtitle: string;
    allRecords: string;
    verified: string;
    unverified: string;
    missing: string;
    invalid: string;
    addressStatus: string;
    selectPartnerPrompt: string;
    clickMapHint: string;
    confirmLocation: string;
    verificationHistory: string;
    latLabel: string;
    lngLabel: string;
    savedSuccess: string;
    houseNoPlaceholder: string;
    streetPlaceholder: string;
  };
  reports: {
    title: string;
    subtitle: string;
    dateRange: string;
    last3m: string;
    last6m: string;
    last12m: string;
    allTime: string;
    printReport: string;
    membershipGrowth: string;
    categoryDist: string;
    districtDist: string;
    communeDist: string;
    monthlyRegistrations: string;
    activeVsInactive: string;
    gpsByDistrict: string;
  };
  admin: {
    title: string;
    subtitle: string;
    usersTab: string;
    rolesTab: string;
    logsTab: string;
    addUser: string;
    department: string;
    lastLogin: string;
    suspend: string;
    restore: string;
    permission: string;
  };
  settings: {
    title: string;
    subtitle: string;
    generalTitle: string;
    languageTitle: string;
    orgName: string;
    orgCode: string;
    fiscalYear: string;
    defaultLanguage: string;
    dataNotice: string;
    savedToast: string;
    resetDefaults: string;
    defaultMapCenter: string;
    auditRetention: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'Association Partner Management',
    appShort: 'APMP Phnom Penh',
    demoNotice: 'Phnom Penh demonstration dataset (6,000 simulated records across 14 districts). Coordinates are illustrative only.',
    nav: {
      dashboard: 'Dashboard',
      map: 'Partner Map',
      members: 'Member Management',
      directory: 'Partner Directory',
      categories: 'Business Categories',
      locations: 'Location Management',
      'job-overview': 'Job Overview',
      'job-posts': 'Job Posts',
      'staff-requests': 'Staff Requests',
      applicants: 'Applicants',
      'job-seekers': 'Job Seeker Directory',
      'job-map': 'Job Location Map',
      'recruitment-reports': 'Recruitment Reports',
      'skill-dashboard': 'Test Center Dashboard',
      'test-centers': 'Test Centers',
      'skill-assessments': 'Skill Assessments',
      'test-bookings': 'Booking Management',
      'qr-checkin': 'QR Check-in',
      'assessment-results': 'Assessment & Results',
      certificates: 'Certificates',
      reports: 'Reports & Analytics',
      admin: 'Administration',
      settings: 'Settings',
    },
    navGroups: {
      overview: 'Overview & GIS',
      registry: 'Registry & Partners',
      recruitment: 'Job & Staff Management',
      skillTests: 'Skill Test & Certification',
      governance: 'Governance',
    },
    header: {
      searchPlaceholder: 'Search business name or member ID...',
      notifications: 'Notifications',
      markAllRead: 'Mark all read',
      profile: 'Administrator',
      roleLabel: 'Phnom Penh Secretariat',
      signOut: 'Lock session',
      accountSettings: 'Platform Settings',
      adminConsole: 'Administration',
    },
    common: {
      all: 'All',
      active: 'Active',
      pending: 'Pending',
      inactive: 'Inactive',
      suspended: 'Suspended',
      expired: 'Expired',
      verified: 'Verified',
      unverified: 'Unverified',
      missing: 'Missing GPS',
      invalid: 'Invalid GPS',
      search: 'Search',
      resetFilters: 'Reset filters',
      exportCsv: 'Export CSV',
      cancel: 'Cancel',
      save: 'Save changes',
      create: 'Create record',
      edit: 'Edit',
      delete: 'Delete',
      close: 'Close',
      viewProfile: 'View Profile',
      actions: 'Actions',
      showing: 'Showing',
      of: 'of',
      page: 'Page',
      previous: 'Previous',
      next: 'Next',
      noResults: 'No matching records found.',
      confirmDelete: 'Confirm action',
      category: 'Category',
      district: 'District (Khan)',
      commune: 'Commune (Sangkat)',
      street: 'Street / Boulevard',
      houseNo: 'House / Building No.',
      status: 'Status',
      gpsStatus: 'GPS Status',
      phone: 'Phone',
      address: 'Address',
      owner: 'Owner',
      memberId: 'Member ID',
      businessName: 'Business Name',
      date: 'Date',
      loading: 'Loading records...',
      demoTag: 'Demo Data',
    },
    dashboard: {
      title: 'Phnom Penh Executive Dashboard',
      subtitle: 'Association membership performance and GIS coverage across all 14 districts of Phnom Penh.',
      totalMembers: 'Total Members',
      activeMembers: 'Active Members',
      pendingMembers: 'Pending Members',
      inactiveMembers: 'Inactive Members',
      withGps: 'Partners with GPS',
      missingGps: 'Missing GPS',
      growthTitle: 'Member Registration Growth',
      categoryTitle: 'Partner Distribution by Category',
      districtTitle: 'Partners by District (14 Khans)',
      communeTitle: 'Top Communes (Sangkats) by Partners',
      densityTitle: 'Business Density by District',
      categoryByDistrictTitle: 'Category Distribution by District',
      growthByDistrictTitle: 'Membership Growth by Top Districts',
      gpsByDistrictTitle: 'GPS Verification Status by District',
      partnersPerKm2: 'partners / km²',
      statusTitle: 'Membership Status Overview',
      recentRegistrations: 'Recent Member Registrations',
      recentActivities: 'Recent Administrative Activities',
      geoOverview: 'Phnom Penh District Overview',
      openFullMap: 'Open Full-Screen Map',
      registered: 'Total Registered',
      activeSeries: 'Active Members',
      gpsCoverage: 'GPS coverage',
      vsLastQuarter: 'vs prior quarter',
      requiresReview: 'Requires review',
      areaKm2: 'Area (km²)',
      mapCardTitle: 'Phnom Penh Business Distribution',
      mapCardSubtitle: 'Geographic overview of registered business partners',
      mapLevelDistrict: 'District Overview',
      mapLevelCategory: 'Category Breakdown',
      mapLevelBusiness: 'Business Locations',
      statTotalBusinesses: 'Total Businesses',
      statTotalDistricts: 'Total Districts',
      statActiveMembers: 'Active Members',
      statGpsVerified: 'GPS Verified',
      activeBusinesses: 'Active',
      categoriesPresent: 'Categories',
      zoomToCategories: 'Zoom to Categories',
      zoomToBusinesses: 'Zoom In',
      resetView: 'Reset View',
      businessesInCluster: 'businesses in this cluster',
    },
    map: {
      title: 'Phnom Penh Partner Map',
      searchPlaceholder: 'Search business name or ID (e.g. PP-00120)...',
      allCategories: 'All Categories',
      allDistricts: 'All 14 Districts',
      allCommunes: 'All Communes',
      allStatuses: 'All Statuses',
      allGps: 'All GPS States',
      filteredCount: 'partners matching',
      selectedDistrictCount: 'in selected district',
      legend: 'Category Legend',
      mapView: 'Map View',
      listView: 'List View',
      fullscreen: 'Fullscreen',
      exitFullscreen: 'Exit Fullscreen',
      locateMe: 'Center Phnom Penh',
      baseLayer: 'Map Layer',
      layerLight: 'Light Corporate',
      layerStandard: 'Street Map',
      layerSatellite: 'Satellite',
      clusterHint: 'Click any cluster to zoom in and expand Phnom Penh partners',
      demoCoordNote: 'Demonstration Phnom Penh coordinates — not verified field locations',
      missingGpsNote: 'without GPS excluded from map pins',
      filters: 'Filters',
      hideFilters: 'Hide filters',
      showFilters: 'Show filters',
      applyFilters: 'Apply Filters',
      resetMapView: 'Reset Map View',
      showLegend: 'Show Legend',
      hideLegend: 'Hide Legend',
      refreshData: 'Refresh Mock Data',
      refreshingData: 'Refreshing...',
      districtAnalytics: 'District Analytics (14 Khans)',
      allDistrictsSummary: 'All Phnom Penh',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      mapTypeMap: 'Map',
      mapTypeSatellite: 'Satellite',
      visibleClusters: 'map pins/clusters',
      mapStatusCenter: 'Center',
      googleMapsLoading: 'Loading Google Maps for Phnom Penh...',
      missingApiKeyTitle: 'Google Maps API Key Not Configured',
      missingApiKeyBody:
        'Add VITE_GOOGLE_MAPS_API_KEY in your AI Studio Secrets panel (environment configuration) to display live Google Maps tiles for Phnom Penh.',
      missingApiKeyHint:
        'For production deployments, restrict the key by HTTP referrer and enable only required APIs (Maps JavaScript API).',
      authErrorTitle: 'Google Maps Authorization Failed',
      authErrorBody:
        'The configured Google Maps API key was rejected, restricted for this domain, or is missing Maps JavaScript API activation. Verify your key in Google Cloud Console.',
      loadErrorTitle: 'Unable to Load Google Maps',
      loadErrorBody:
        'Google Maps JavaScript API could not be initialized. Check your network connection or API configuration and try again.',
      quotaErrorTitle: 'Google Maps Daily Quota Reached',
      quotaErrorBody:
        'The current Google Maps key has reached its usage quota. You can review quota details or configure a billing-enabled key to continue viewing live tiles.',
      quotaErrorLinkLabel: 'View Google Maps Quota Guide',
      switchToListView: 'Open Partner List View',
      retryMap: 'Retry Map',
      emptyDatasetTitle: 'No Partner Records Available',
      emptyDatasetBody:
        'The Phnom Penh partner registry is currently empty. Refresh the demonstration dataset to load 6,000 partner records.',
      noMatchingTitle: 'No Partners Match These Filters',
      noMatchingBody:
        'No Phnom Penh partner locations match your active search or filter criteria. Reset filters to restore all partners.',
      invalidCoordsExcluded: 'missing/invalid GPS excluded',
      pendingChangesHint: 'Click Apply Filters to update map',
      partnerOnlyBadge: 'Registered Partners Only',
      unverifiedPinNote: 'Dashed ring = unverified GPS',
      partnersShort: 'Partners',
      selectedDistrictLabel: 'Selected District',
      clearDistrictSelection: 'Clear Selection / View All Districts',
      zoneClickHint: 'Click any district zone to inspect its partners',
      boundaryAttribution: 'Boundaries © OpenStreetMap (ODbL)',
      showZoneLabels: 'Zone Labels',
    },
    members: {
      title: 'Member Management',
      subtitle: 'Registry of 6,000 business members across Phnom Penh’s 14 districts with filtering and bulk actions.',
      addMember: 'Add Member',
      editMember: 'Edit Member Record',
      columns: 'Columns',
      selectedCount: 'selected',
      activateSelected: 'Set Active',
      deactivateSelected: 'Set Inactive',
      membershipDate: 'Membership Date',
      renewalDate: 'Renewal Date',
      licenseNo: 'Business License',
      employees: 'Staff Count',
      latitude: 'Latitude',
      longitude: 'Longitude',
      email: 'Email Address',
      notes: 'Administrative Notes',
      businessNameEn: 'Business Name (English)',
      businessNameKm: 'Business Name (Khmer)',
      ownerNameEn: 'Owner Name (English)',
      ownerNameKm: 'Owner Name (Khmer)',
      addressEn: 'Full Address (English)',
      addressKm: 'Full Address (Khmer)',
      bulkConfirmTitle: 'Confirm Bulk Status Update',
      bulkConfirmDesc: 'Update membership status for the selected member records?',
      simulateLoading: 'Refresh view',
      emptyTitle: 'No members match your filters',
      emptyDesc: 'Adjust your search term or clear active filters to view member records.',
    },
    profile: {
      basicInfo: 'Basic Information',
      businessInfo: 'Business Information',
      ownerContact: 'Owner & Contact Information',
      locationMap: 'Phnom Penh Location & GIS Map',
      membershipInfo: 'Membership Information',
      activityHistory: 'Activity & Audit History',
      editMember: 'Edit Record',
      noCoordinates: 'No valid GPS coordinates recorded for this partner yet.',
      openInMap: 'Focus on Partner Map',
      registeredOn: 'Registered on',
      renewalOn: 'Next renewal',
      verifiedBy: 'Verified by',
    },
    directory: {
      title: 'Partner Directory',
      subtitle: 'Browse Phnom Penh business partners by category, district, commune, and membership status.',
      gridView: 'Grid',
      listView: 'List',
    },
    categories: {
      title: 'Business Categories',
      subtitle: 'Standardized classification colors and membership statistics across all six Phnom Penh partner sectors.',
      partners: 'partners',
      activeRate: 'Active rate',
      gpsRate: 'GPS verified',
      editCategory: 'Edit Category Details',
      descriptionEn: 'Description (English)',
      descriptionKm: 'Description (Khmer)',
      shareOfTotal: 'Share of registry',
    },
    locations: {
      title: 'Location Management',
      subtitle: 'Manage Phnom Penh district, commune, street, building number, and GPS verification status.',
      allRecords: 'All Records',
      verified: 'Verified',
      unverified: 'Unverified',
      missing: 'Missing GPS',
      invalid: 'Invalid Coords',
      addressStatus: 'Address Status',
      selectPartnerPrompt: 'Select a partner record from the queue to inspect or update its Phnom Penh location.',
      clickMapHint: 'Click directly on the Phnom Penh map below to update latitude and longitude.',
      confirmLocation: 'Confirm & Save Location',
      verificationHistory: 'Recent Verification Log',
      latLabel: 'Latitude',
      lngLabel: 'Longitude',
      savedSuccess: 'Location saved to local Phnom Penh registry.',
      houseNoPlaceholder: 'e.g. 42A',
      streetPlaceholder: 'e.g. Preah Monivong Blvd',
    },
    reports: {
      title: 'Reports & Analytics',
      subtitle: 'Phnom Penh district, commune, and sector analytics ready for executive review.',
      dateRange: 'Period',
      last3m: 'Last 3 Months',
      last6m: 'Last 6 Months',
      last12m: 'Last 12 Months',
      allTime: 'All Time',
      printReport: 'Print Summary',
      membershipGrowth: 'Membership Growth Trend',
      categoryDist: 'Business Category Distribution',
      districtDist: 'Partners by District (14 Khans)',
      communeDist: 'Top 10 Communes (Sangkats)',
      monthlyRegistrations: 'Monthly New Registrations',
      activeVsInactive: 'Active vs. Pending & Inactive',
      gpsByDistrict: 'GPS Verification by District',
    },
    admin: {
      title: 'System Administration',
      subtitle: 'Manage Phnom Penh secretariat user accounts, role permissions, and platform audit logs.',
      usersTab: 'User Management',
      rolesTab: 'Roles & Permissions',
      logsTab: 'Activity Logs',
      addUser: 'Add Administrator',
      department: 'Department',
      lastLogin: 'Last Active',
      suspend: 'Suspend',
      restore: 'Restore',
      permission: 'Capability',
    },
    settings: {
      title: 'Platform Settings',
      subtitle: 'Configure Phnom Penh association metadata, interface language defaults, and data display preferences.',
      generalTitle: 'General Association Settings',
      languageTitle: 'Language & Localization',
      orgName: 'Association Name',
      orgCode: 'Registry Code',
      fiscalYear: 'Reporting Fiscal Year',
      defaultLanguage: 'Active Interface Language',
      dataNotice: 'This frontend prototype operates strictly with local in-browser Phnom Penh mock data.',
      savedToast: 'Settings saved locally.',
      resetDefaults: 'Reset Demo Data',
      defaultMapCenter: 'Default Map Center',
      auditRetention: 'Audit Log Retention',
    },
  },
  km: {
    appName: 'ប្រព័ន្ធគ្រប់គ្រងដៃគូសមាគម',
    appShort: 'APMP ភ្នំពេញ',
    demoNotice: 'ទិន្នន័យសាកល្បងរាជធានីភ្នំពេញ (៦,០០០ កំណត់ត្រា ក្នុង ១៤ ខណ្ឌ)។ កូអរដោនេ GPS គ្រាន់តែជាឧទាហរណ៍ប៉ុណ្ណោះ។',
    nav: {
      dashboard: 'ផ្ទាំងគ្រប់គ្រង',
      map: 'ផែនទីដៃគូ',
      members: 'គ្រប់គ្រងសមាជិក',
      directory: 'បញ្ជីដៃគូ',
      categories: 'ប្រភេទអាជីវកម្ម',
      locations: 'គ្រប់គ្រងទីតាំង',
      'job-overview': 'ទិដ្ឋភាពការងារ',
      'job-posts': 'ដំណឹងការងារ',
      'staff-requests': 'សំណើបុគ្គលិក',
      applicants: 'អ្នកដាក់ពាក្យ',
      'job-seekers': 'អ្នកស្វែងរកការងារ',
      'job-map': 'ផែនទីការងារ',
      'recruitment-reports': 'របាយការណ៍ជ្រើសរើស',
      'skill-dashboard': 'ផ្ទាំងមជ្ឈមណ្ឌលប្រឡង',
      'test-centers': 'មជ្ឈមណ្ឌលប្រឡង',
      'skill-assessments': 'ការវាយតម្លៃជំនាញ',
      'test-bookings': 'គ្រប់គ្រងការកក់',
      'qr-checkin': 'ស្កេន QR ចុះឈ្មោះ',
      'assessment-results': 'លទ្ធផលវាយតម្លៃ',
      certificates: 'វិញ្ញាបនបត្រ',
      reports: 'របាយការណ៍',
      admin: 'ការគ្រប់គ្រងប្រព័ន្ធ',
      settings: 'ការកំណត់',
    },
    navGroups: {
      overview: 'ទិដ្ឋភាពទូទៅ និង GIS',
      registry: 'បញ្ជីសមាជិក និងដៃគូ',
      recruitment: 'គ្រប់គ្រងការងារ និងបុគ្គលិក',
      skillTests: 'ការប្រឡងជំនាញ និងវិញ្ញាបនបត្រ',
      governance: 'អភិបាលកិច្ច',
    },
    header: {
      searchPlaceholder: 'ស្វែងរកឈ្មោះអាជីវកម្ម ឬលេខសមាជិក...',
      notifications: 'ការជូនដំណឹង',
      markAllRead: 'សម្គាល់ថាបានអាន',
      profile: 'អ្នកគ្រប់គ្រង',
      roleLabel: 'លេខាធិការដ្ឋានភ្នំពេញ',
      signOut: 'ចាក់សោវគ្គ',
      accountSettings: 'ការកំណត់ប្រព័ន្ធ',
      adminConsole: 'ការគ្រប់គ្រងប្រព័ន្ធ',
    },
    common: {
      all: 'ទាំងអស់',
      active: 'សកម្ម',
      pending: 'រង់ចាំពិនិត្យ',
      inactive: 'អសកម្ម',
      suspended: 'ផ្អាកជាបណ្តោះអាសន្ន',
      expired: 'ផុតកំណត់',
      verified: 'បានផ្ទៀងផ្ទាត់',
      unverified: 'មិនទាន់ផ្ទៀងផ្ទាត់',
      missing: 'ខ្វះ GPS',
      invalid: 'GPS មិនត្រឹមត្រូវ',
      search: 'ស្វែងរក',
      resetFilters: 'កំណត់តម្រងឡើងវិញ',
      exportCsv: 'នាំចេញ CSV',
      cancel: 'បោះបង់',
      save: 'រក្សាទុកការផ្លាស់ប្តូរ',
      create: 'បង្កើតកំណត់ត្រា',
      edit: 'កែប្រែ',
      delete: 'លុប',
      close: 'បិទ',
      viewProfile: 'មើលព័ត៌មានលម្អិត',
      actions: 'សកម្មភាព',
      showing: 'បង្ហាញ',
      of: 'នៃ',
      page: 'ទំព័រ',
      previous: 'មុន',
      next: 'បន្ទាប់',
      noResults: 'រកមិនឃើញទិន្នន័យត្រូវគ្នាទេ។',
      confirmDelete: 'បញ្ជាក់សកម្មភាព',
      category: 'ប្រភេទអាជីវកម្ម',
      district: 'ខណ្ឌ',
      commune: 'សង្កាត់',
      street: 'ផ្លូវ / មហាវិថី',
      houseNo: 'ផ្ទះ / អគារលេខ',
      status: 'ស្ថានភាព',
      gpsStatus: 'ស្ថានភាព GPS',
      phone: 'លេខទូរស័ព្ទ',
      address: 'អាសយដ្ឋាន',
      owner: 'ម្ចាស់អាជីវកម្ម',
      memberId: 'លេខសមាជិក',
      businessName: 'ឈ្មោះអាជីវកម្ម',
      date: 'កាលបរិច្ឆេទ',
      loading: 'កំពុងផ្ទុកទិន្នន័យ...',
      demoTag: 'ទិន្នន័យសាកល្បង',
    },
    dashboard: {
      title: 'ផ្ទាំងគ្រប់គ្រងប្រតិបត្តិ រាជធានីភ្នំពេញ',
      subtitle: 'ទិដ្ឋភាពទូទៅនៃសមាជិកភាពសមាគម និងការគ្របដណ្តប់ទីតាំង GIS ក្នុងខណ្ឌទាំង ១៤ នៃរាជធានីភ្នំពេញ។',
      totalMembers: 'សមាជិកសរុប',
      activeMembers: 'សមាជិកសកម្ម',
      pendingMembers: 'រង់ចាំពិនិត្យ',
      inactiveMembers: 'សមាជិកអសកម្ម',
      withGps: 'ដៃគូមាន GPS',
      missingGps: 'ខ្វះទិន្នន័យ GPS',
      growthTitle: 'កំណើនការចុះឈ្មោះសមាជិក',
      categoryTitle: 'ការបែងចែកដៃគូតាមប្រភេទអាជីវកម្ម',
      districtTitle: 'ចំនួនដៃគូតាមខណ្ឌ (១៤ ខណ្ឌ)',
      communeTitle: 'សង្កាត់កំពូលតាមចំនួនដៃគូ',
      densityTitle: 'ដង់ស៊ីតេអាជីវកម្មតាមខណ្ឌ',
      categoryByDistrictTitle: 'ការបែងចែកប្រភេទអាជីវកម្មតាមខណ្ឌ',
      growthByDistrictTitle: 'កំណើនសមាជិកភាពតាមខណ្ឌសំខាន់ៗ',
      gpsByDistrictTitle: 'ស្ថានភាពផ្ទៀងផ្ទាត់ GPS តាមខណ្ឌ',
      partnersPerKm2: 'ដៃគូ / គ.ម²',
      statusTitle: 'ស្ថានភាពសមាជិកភាព',
      recentRegistrations: 'ការចុះឈ្មោះសមាជិកថ្មីៗ',
      recentActivities: 'សកម្មភាពរដ្ឋបាលថ្មីៗ',
      geoOverview: 'ទិដ្ឋភាពផែនទីដៃគូរាជធានីភ្នំពេញ',
      openFullMap: 'បើកផែនទីពេញអេក្រង់',
      registered: 'បានចុះឈ្មោះសរុប',
      activeSeries: 'សមាជិកសកម្ម',
      gpsCoverage: 'ការគ្របដណ្តប់ GPS',
      vsLastQuarter: 'ធៀបនឹងត្រីមាសមុន',
      requiresReview: 'ត្រូវការពិនិត្យ',
      areaKm2: 'ផ្ទៃដី (គ.ម²)',
      mapCardTitle: 'ការបែងចែកអាជីវកម្មនៅរាជធានីភ្នំពេញ',
      mapCardSubtitle: 'ទិដ្ឋភាពភូមិសាស្ត្រនៃដៃគូអាជីវកម្មដែលបានចុះឈ្មោះ',
      mapLevelDistrict: 'ទិដ្ឋភាពខណ្ឌ',
      mapLevelCategory: 'បែងចែកតាមប្រភេទ',
      mapLevelBusiness: 'ទីតាំងអាជីវកម្ម',
      statTotalBusinesses: 'អាជីវកម្មសរុប',
      statTotalDistricts: 'ខណ្ឌសរុប',
      statActiveMembers: 'សមាជិកសកម្ម',
      statGpsVerified: 'GPS បានផ្ទៀងផ្ទាត់',
      activeBusinesses: 'សកម្ម',
      categoriesPresent: 'ប្រភេទ',
      zoomToCategories: 'ពង្រីកមើលតាមប្រភេទ',
      zoomToBusinesses: 'ពង្រីក',
      resetView: 'កំណត់ឡើងវិញ',
      businessesInCluster: 'អាជីវកម្មក្នុងក្រុមនេះ',
    },
    map: {
      title: 'ផែនទីដៃគូ រាជធានីភ្នំពេញ',
      searchPlaceholder: 'ស្វែងរកឈ្មោះអាជីវកម្ម ឬលេខសមាជិក (ឧ. PP-00120)...',
      allCategories: 'ប្រភេទទាំងអស់',
      allDistricts: 'ខណ្ឌទាំង ១៤',
      allCommunes: 'សង្កាត់ទាំងអស់',
      allStatuses: 'ស្ថានភាពទាំងអស់',
      allGps: 'ស្ថានភាព GPS ទាំងអស់',
      filteredCount: 'ដៃគូត្រូវគ្នា',
      selectedDistrictCount: 'ក្នុងខណ្ឌដែលបានជ្រើស',
      legend: 'កំណត់សម្គាល់ប្រភេទ',
      mapView: 'ទិដ្ឋភាពផែនទី',
      listView: 'ទិដ្ឋភាពបញ្ជី',
      fullscreen: 'ពេញអេក្រង់',
      exitFullscreen: 'ចាកចេញពីពេញអេក្រង់',
      locateMe: 'ត្រឡប់ទៅកណ្តាលភ្នំពេញ',
      baseLayer: 'ស្រទាប់ផែនទី',
      layerLight: 'ផែនទីសាជីវកម្មភ្លឺ',
      layerStandard: 'ផែនទីផ្លូវ',
      layerSatellite: 'ផ្កាយរណប',
      clusterHint: 'ចុចលើក្រុមសញ្ញាដើម្បីពង្រីកមើលទីតាំងដៃគូនៅភ្នំពេញ',
      demoCoordNote: 'កូអរដោនេសាកល្បងនៅភ្នំពេញ — មិនមែនជាទីតាំងផ្ទៀងផ្ទាត់ពិតប្រាកដទេ',
      missingGpsNote: 'គ្មាន GPS មិនត្រូវបានបង្ហាញលើផែនទី',
      filters: 'តម្រង',
      hideFilters: 'លាក់តម្រង',
      showFilters: 'បង្ហាញតម្រង',
      applyFilters: 'អនុវត្តតម្រង',
      resetMapView: 'កំណត់ទិដ្ឋភាពផែនទីឡើងវិញ',
      showLegend: 'បង្ហាញកំណត់សម្គាល់',
      hideLegend: 'លាក់កំណត់សម្គាល់',
      refreshData: 'ផ្ទុកទិន្នន័យសាកល្បងឡើងវិញ',
      refreshingData: 'កំពុងផ្ទុកឡើងវិញ...',
      districtAnalytics: 'ស្ថិតិតាមខណ្ឌ (១៤ ខណ្ឌ)',
      allDistrictsSummary: 'ភ្នំពេញទាំងមូល',
      zoomIn: 'ពង្រីក',
      zoomOut: 'បង្រួម',
      mapTypeMap: 'ផែនទី',
      mapTypeSatellite: 'ផ្កាយរណប',
      visibleClusters: 'ក្រុម/សញ្ញាលើផែនទី',
      mapStatusCenter: 'កណ្តាល',
      googleMapsLoading: 'កំពុងផ្ទុក Google Maps សម្រាប់រាជធានីភ្នំពេញ...',
      missingApiKeyTitle: 'មិនទាន់កំណត់ Google Maps API Key ទេ',
      missingApiKeyBody:
        'សូមបន្ថែម VITE_GOOGLE_MAPS_API_KEY នៅក្នុងផ្ទាំង Secrets របស់ AI Studio ដើម្បីបង្ហាញផែនទី Google Maps ផ្ទាល់សម្រាប់រាជធានីភ្នំពេញ។',
      missingApiKeyHint:
        'សម្រាប់ការដាក់ឱ្យប្រើប្រាស់ពិតប្រាកដ សូមកម្រិតសិទ្ធិ Key តាម HTTP referrer និងបើកតែ Maps JavaScript API ដែលចាំបាច់។',
      authErrorTitle: 'ការផ្ទៀងផ្ទាត់ Google Maps បរាជ័យ',
      authErrorBody:
        'Google Maps API Key មិនត្រឹមត្រូវ ត្រូវបានកម្រិតសម្រាប់ដូមែននេះ ឬមិនទាន់បើក Maps JavaScript API ទេ។ សូមពិនិត្យការកំណត់នៅ Google Cloud Console។',
      loadErrorTitle: 'មិនអាចផ្ទុក Google Maps បានទេ',
      loadErrorBody:
        'មិនអាចចាប់ផ្តើម Google Maps JavaScript API បានទេ។ សូមពិនិត្យបណ្តាញអ៊ីនធឺណិត ឬការកំណត់ API ហើយព្យាយាមម្តងទៀត។',
      quotaErrorTitle: 'កូតា Google Maps ប្រចាំថ្ងៃបានពេញហើយ',
      quotaErrorBody:
        'Key Google Maps បច្ចុប្បន្នបានប្រើអស់កូតា។ សូមពិនិត្យមគ្គុទ្ទេសក៍កូតា ឬភ្ជាប់ Key ដែលមានគណនីទូទាត់។',
      quotaErrorLinkLabel: 'មើលមគ្គុទ្ទេសក៍កូតា Google Maps',
      switchToListView: 'បើកទិដ្ឋភាពបញ្ជីដៃគូ',
      retryMap: 'ព្យាយាមផ្ទុកផែនទីម្តងទៀត',
      emptyDatasetTitle: 'មិនមានទិន្នន័យដៃគូទេ',
      emptyDatasetBody:
        'បញ្ជីដៃគូរាជធានីភ្នំពេញបច្ចុប្បន្នទទេ។ សូមផ្ទុកទិន្នន័យសាកល្បងឡើងវិញដើម្បីបង្ហាញ ៦,០០០ កំណត់ត្រា។',
      noMatchingTitle: 'រកមិនឃើញដៃគូត្រូវតាមតម្រងទេ',
      noMatchingBody:
        'មិនមានទីតាំងដៃគូណាមួយនៅភ្នំពេញត្រូវនឹងការស្វែងរក ឬតម្រងបច្ចុប្បន្នទេ។ សូមកំណត់តម្រងឡើងវិញ។',
      invalidCoordsExcluded: 'ខ្វះ/GPS មិនត្រឹមត្រូវមិនបង្ហាញ',
      pendingChangesHint: 'ចុច អនុវត្តតម្រង ដើម្បីធ្វើបច្ចុប្បន្នភាពផែនទី',
      partnerOnlyBadge: 'បង្ហាញតែដៃគូចុះឈ្មោះប៉ុណ្ណោះ',
      unverifiedPinNote: 'គែមដាច់ៗ = GPS មិនទាន់ផ្ទៀងផ្ទាត់',
      partnersShort: 'ដៃគូ',
      selectedDistrictLabel: 'ខណ្ឌដែលបានជ្រើស',
      clearDistrictSelection: 'សម្អាតការជ្រើស / មើលខណ្ឌទាំង ១៤',
      zoneClickHint: 'ចុចលើតំបន់ខណ្ឌណាមួយដើម្បីត្រងដៃគូ',
      boundaryAttribution: 'ព្រំប្រទល់ © OpenStreetMap (ODbL)',
      showZoneLabels: 'ឈ្មោះតំបន់',
    },
    members: {
      title: 'គ្រប់គ្រងសមាជិក',
      subtitle: 'បញ្ជីឈ្មោះសមាជិកអាជីវកម្មចំនួន ៦,០០០ ក្នុងខណ្ឌទាំង ១៤ នៃរាជធានីភ្នំពេញ។',
      addMember: 'បន្ថែមសមាជិក',
      editMember: 'កែប្រែព័ត៌មានសមាជិក',
      columns: 'ជួរឈរ',
      selectedCount: 'បានជ្រើសរើស',
      activateSelected: 'ដាក់ជាសកម្ម',
      deactivateSelected: 'ដាក់ជាអសកម្ម',
      membershipDate: 'ថ្ងៃចុះឈ្មោះ',
      renewalDate: 'ថ្ងៃបន្តសមាជិកភាព',
      licenseNo: 'លេខអាជ្ញាប័ណ្ណ',
      employees: 'ចំនួនបុគ្គលិក',
      latitude: 'រយៈទទឹង (Latitude)',
      longitude: 'រយៈបណ្តោយ (Longitude)',
      email: 'អ៊ីមែល',
      notes: 'កំណត់ចំណាំរដ្ឋបាល',
      businessNameEn: 'ឈ្មោះអាជីវកម្ម (អង់គ្លេស)',
      businessNameKm: 'ឈ្មោះអាជីវកម្ម (ខ្មែរ)',
      ownerNameEn: 'ឈ្មោះម្ចាស់ (អង់គ្លេស)',
      ownerNameKm: 'ឈ្មោះម្ចាស់ (ខ្មែរ)',
      addressEn: 'អាសយដ្ឋានពេញ (អង់គ្លេស)',
      addressKm: 'អាសយដ្ឋានពេញ (ខ្មែរ)',
      bulkConfirmTitle: 'បញ្ជាក់ការផ្លាស់ប្តូរស្ថានភាពជាក្រុម',
      bulkConfirmDesc: 'តើអ្នកចង់ធ្វើបច្ចុប្បន្នភាពស្ថានភាពសមាជិកដែលបានជ្រើសរើសមែនទេ?',
      simulateLoading: 'ផ្ទុកឡើងវិញ',
      emptyTitle: 'រកមិនឃើញសមាជិកតាមតម្រងទេ',
      emptyDesc: 'សូមកែសម្រួលពាក្យស្វែងរក ឬកំណត់តម្រងឡើងវិញដើម្បីមើលបញ្ជី។',
    },
    profile: {
      basicInfo: 'ព័ត៌មានមូលដ្ឋាន',
      businessInfo: 'ព័ត៌មានអាជីវកម្ម',
      ownerContact: 'ព័ត៌មានម្ចាស់ និងទំនាក់ទំនង',
      locationMap: 'ទីតាំងនៅភ្នំពេញ និងផែនទី GIS',
      membershipInfo: 'ព័ត៌មានសមាជិកភាព',
      activityHistory: 'ប្រវត្តិសកម្មភាព និងសវនកម្ម',
      editMember: 'កែប្រែកំណត់ត្រា',
      noCoordinates: 'មិនទាន់មានកូអរដោនេ GPS ត្រឹមត្រូវសម្រាប់ដៃគូនេះទេ។',
      openInMap: 'មើលលើផែនទីដៃគូ',
      registeredOn: 'ចុះឈ្មោះថ្ងៃទី',
      renewalOn: 'ថ្ងៃបន្តសុពលភាព',
      verifiedBy: 'ផ្ទៀងផ្ទាត់ដោយ',
    },
    directory: {
      title: 'បញ្ជីដៃគូ',
      subtitle: 'ស្វែងរកដៃគូអាជីវកម្មនៅរាជធានីភ្នំពេញតាមប្រភេទ ខណ្ឌ សង្កាត់ និងស្ថានភាពសមាជិកភាព។',
      gridView: 'ក្រឡា',
      listView: 'បញ្ជី',
    },
    categories: {
      title: 'ប្រភេទអាជីវកម្ម',
      subtitle: 'ពណ៌សម្គាល់ស្តង់ដារ និងស្ថិតិសមាជិកភាពសម្រាប់វិស័យអាជីវកម្មទាំង ៦ នៅភ្នំពេញ។',
      partners: 'ដៃគូ',
      activeRate: 'អត្រាសកម្ម',
      gpsRate: 'បានផ្ទៀងផ្ទាត់ GPS',
      editCategory: 'កែប្រែព័ត៌មានប្រភេទ',
      descriptionEn: 'ការពិពណ៌នា (អង់គ្លេស)',
      descriptionKm: 'ការពិពណ៌នា (ខ្មែរ)',
      shareOfTotal: 'សមាមាត្រនៃបញ្ជី',
    },
    locations: {
      title: 'គ្រប់គ្រងទីតាំង',
      subtitle: 'គ្រប់គ្រងខណ្ឌ សង្កាត់ ផ្លូវ ផ្ទះលេខ និងស្ថានភាពផ្ទៀងផ្ទាត់ GPS នៅរាជធានីភ្នំពេញ។',
      allRecords: 'កំណត់ត្រាទាំងអស់',
      verified: 'បានផ្ទៀងផ្ទាត់',
      unverified: 'មិនទាន់ផ្ទៀងផ្ទាត់',
      missing: 'ខ្វះ GPS',
      invalid: 'GPS មិនត្រឹមត្រូវ',
      addressStatus: 'ស្ថានភាពអាសយដ្ឋាន',
      selectPartnerPrompt: 'ជ្រើសរើសដៃគូពីបញ្ជីដើម្បីពិនិត្យ ឬកែប្រែទីតាំងនៅភ្នំពេញ។',
      clickMapHint: 'ចុចលើផែនទីរាជធានីភ្នំពេញខាងក្រោមដើម្បីជ្រើសរើសកូអរដោនេថ្មី។',
      confirmLocation: 'បញ្ជាក់ និងរក្សាទុកទីតាំង',
      verificationHistory: 'ប្រវត្តិការផ្ទៀងផ្ទាត់ថ្មីៗ',
      latLabel: 'រយៈទទឹង (Lat)',
      lngLabel: 'រយៈបណ្តោយ (Lng)',
      savedSuccess: 'ទីតាំងត្រូវបានផ្ទៀងផ្ទាត់ និងរក្សាទុក។',
      houseNoPlaceholder: 'ឧ. 42A',
      streetPlaceholder: 'ឧ. Preah Monivong Blvd',
    },
    reports: {
      title: 'របាយការណ៍ និងការវិភាគ',
      subtitle: 'ការវិភាគតាមខណ្ឌ សង្កាត់ និងវិស័យអាជីវកម្មនៅរាជធានីភ្នំពេញ។',
      dateRange: 'រយៈពេល',
      last3m: '៣ ខែចុងក្រោយ',
      last6m: '៦ ខែចុងក្រោយ',
      last12m: '១២ ខែចុងក្រោយ',
      allTime: 'ទាំងអស់',
      printReport: 'បោះពុម្ពរបាយការណ៍',
      membershipGrowth: 'និន្នាការកំណើនសមាជិក',
      categoryDist: 'ការបែងចែកតាមប្រភេទអាជីវកម្ម',
      districtDist: 'ចំនួនដៃគូតាមខណ្ឌ (១៤ ខណ្ឌ)',
      communeDist: 'សង្កាត់កំពូលទាំង ១០',
      monthlyRegistrations: 'ការចុះឈ្មោះថ្មីប្រចាំខែ',
      activeVsInactive: 'សកម្ម ធៀបនឹង រង់ចាំ និង អសកម្ម',
      gpsByDistrict: 'ការផ្ទៀងផ្ទាត់ GPS តាមខណ្ឌ',
    },
    admin: {
      title: 'ការគ្រប់គ្រងប្រព័ន្ធ',
      subtitle: 'គ្រប់គ្រងគណនីអ្នកប្រើប្រាស់ សិទ្ធិតាមតួនាទី និងកំណត់ហេតុសវនកម្ម។',
      usersTab: 'អ្នកប្រើប្រាស់',
      rolesTab: 'តួនាទី និងសិទ្ធិ',
      logsTab: 'កំណត់ហេតុសកម្មភាព',
      addUser: 'បន្ថែមអ្នកគ្រប់គ្រង',
      department: 'នាយកដ្ឋាន',
      lastLogin: 'ចូលចុងក្រោយ',
      suspend: 'ផ្អាក',
      restore: 'ស្តារឡើងវិញ',
      permission: 'សិទ្ធិអនុញ្ញាត',
    },
    settings: {
      title: 'ការកំណត់ប្រព័ន្ធ',
      subtitle: 'កំណត់ព័ត៌មានសមាគមភ្នំពេញ ភាសាលំនាំដើម និងជម្រើសបង្ហាញទិន្នន័យ។',
      generalTitle: 'ការកំណត់ទូទៅរបស់សមាគម',
      languageTitle: 'ភាសា និងការកំណត់តំបន់',
      orgName: 'ឈ្មោះសមាគម',
      orgCode: 'លេខកូដបញ្ជី',
      fiscalYear: 'ឆ្នាំសារពើពន្ធ',
      defaultLanguage: 'ភាសាប្រព័ន្ធបច្ចុប្បន្ន',
      dataNotice: 'ប្រព័ន្ធគំរូនេះដំណើរការដោយទិន្នន័យសាកល្បងរាជធានីភ្នំពេញក្នុងកម្មវិធីរុករកប៉ុណ្ណោះ។',
      savedToast: 'ការកំណត់ត្រូវបានរក្សាទុក។',
      resetDefaults: 'កំណត់ទិន្នន័យសាកល្បងឡើងវិញ',
      defaultMapCenter: 'ចំណុចកណ្តាលផែនទី',
      auditRetention: 'រយៈពេលរក្សាកំណត់ហេតុ',
    },
  },
  zh: {
    appName: '协会合作伙伴管理系统',
    appShort: 'APMP 金边',
    demoNotice: '金边演示数据集（14个区共6,000条模拟记录），GPS坐标仅供展示。',
    nav: {
      dashboard: '总览仪表板',
      map: '合作伙伴地图',
      members: '会员管理',
      directory: '合作伙伴名录',
      categories: '行业分类',
      locations: '位置管理',
      'job-overview': '招聘概览',
      'job-posts': '职位发布',
      'staff-requests': '用人申请',
      applicants: '求职申请者',
      'job-seekers': '求职者人才库',
      'job-map': '职位地图',
      'recruitment-reports': '招聘报表',
      'skill-dashboard': '考评中心总览',
      'test-centers': '考评中心管理',
      'skill-assessments': '技能测评管理',
      'test-bookings': '预约管理',
      'qr-checkin': '二维码签到',
      'assessment-results': '测评与成绩',
      certificates: '证书管理',
      reports: '统计报表',
      admin: '系统管理',
      settings: '平台设置',
    },
    navGroups: {
      overview: '总览与地图',
      registry: '会员与商户',
      recruitment: '招聘与人员管理',
      skillTests: '技能考评与证书',
      governance: '系统治理',
    },
    header: {
      searchPlaceholder: '搜索商户名称或会员编号...',
      notifications: '通知',
      markAllRead: '全部已读',
      profile: '管理员',
      roleLabel: '金边秘书处',
      signOut: '锁定会话',
      accountSettings: '平台设置',
      adminConsole: '系统管理',
    },
    common: {
      all: '全部',
      active: '正常',
      pending: '待审核',
      inactive: '停用',
      suspended: '已暂停',
      expired: '已过期',
      verified: '已核验',
      unverified: '未核验',
      missing: '缺少GPS',
      invalid: 'GPS无效',
      search: '搜索',
      resetFilters: '重置筛选',
      exportCsv: '导出 CSV',
      cancel: '取消',
      save: '保存更改',
      create: '新建记录',
      edit: '编辑',
      delete: '删除',
      close: '关闭',
      viewProfile: '查看详情',
      actions: '操作',
      showing: '显示',
      of: '共',
      page: '页',
      previous: '上一页',
      next: '下一页',
      noResults: '未找到匹配记录。',
      confirmDelete: '确认操作',
      category: '行业分类',
      district: '区 (Khan)',
      commune: '分区 (Sangkat)',
      street: '街道 / 大道',
      houseNo: '门牌 / 楼号',
      status: '状态',
      gpsStatus: 'GPS状态',
      phone: '电话',
      address: '地址',
      owner: '负责人',
      memberId: '会员编号',
      businessName: '商户名称',
      date: '日期',
      loading: '正在加载...',
      demoTag: '演示数据',
    },
    dashboard: {
      title: '金边执行管理仪表板',
      subtitle: '覆盖金边市14个区的协会会员表现与GIS空间分布概览。',
      totalMembers: '会员总数',
      activeMembers: '活跃会员',
      pendingMembers: '待审会员',
      inactiveMembers: '停用会员',
      withGps: '已定位商户',
      missingGps: '缺少GPS',
      growthTitle: '会员注册增长趋势',
      categoryTitle: '按行业分类分布',
      districtTitle: '各区合作伙伴分布（14区）',
      communeTitle: '合作伙伴最多的分区',
      densityTitle: '各区商业密度',
      categoryByDistrictTitle: '各区行业结构',
      growthByDistrictTitle: '重点区会员增长',
      gpsByDistrictTitle: '各区GPS核验状态',
      partnersPerKm2: '家 / km²',
      statusTitle: '会员状态概览',
      recentRegistrations: '近期注册会员',
      recentActivities: '近期管理动态',
      geoOverview: '金边区级分布概览',
      openFullMap: '打开全屏地图',
      registered: '注册总数',
      activeSeries: '活跃会员',
      gpsCoverage: 'GPS覆盖率',
      vsLastQuarter: '较上季度',
      requiresReview: '需审核',
      areaKm2: '面积 (km²)',
      mapCardTitle: '金边商业分布地图',
      mapCardSubtitle: '注册商业合作伙伴地理概览',
      mapLevelDistrict: '区级概览',
      mapLevelCategory: '分类汇总',
      mapLevelBusiness: '商户位置',
      statTotalBusinesses: '商户总数',
      statTotalDistricts: '行政区数',
      statActiveMembers: '活跃会员',
      statGpsVerified: 'GPS已核验',
      activeBusinesses: '活跃',
      categoriesPresent: '分类',
      zoomToCategories: '放大查看分类',
      zoomToBusinesses: '放大',
      resetView: '重置视图',
      businessesInCluster: '家商户在此区域',
    },
    map: {
      title: '金边合作伙伴地图',
      searchPlaceholder: '搜索商户名称或编号 (如 PP-00120)...',
      allCategories: '全部分类',
      allDistricts: '全部14个区',
      allCommunes: '全部分区',
      allStatuses: '全部状态',
      allGps: '全部GPS状态',
      filteredCount: '匹配商户',
      selectedDistrictCount: '当前选区',
      legend: '分类图例',
      mapView: '地图视图',
      listView: '列表视图',
      fullscreen: '全屏',
      exitFullscreen: '退出全屏',
      locateMe: '居中金边',
      baseLayer: '地图底图',
      layerLight: '政务浅色',
      layerStandard: '街道地图',
      layerSatellite: '卫星影像',
      clusterHint: '点击聚合标记以放大查看金边合作伙伴',
      demoCoordNote: '金边演示坐标 — 非实地核验位置',
      missingGpsNote: '无GPS记录不在地图显示',
      filters: '筛选',
      hideFilters: '隐藏筛选',
      showFilters: '显示筛选',
      applyFilters: '应用筛选',
      resetMapView: '重置地图视图',
      showLegend: '显示图例',
      hideLegend: '隐藏图例',
      refreshData: '刷新模拟数据',
      refreshingData: '刷新中...',
      districtAnalytics: '各区分析（14区）',
      allDistrictsSummary: '金边全城',
      zoomIn: '放大',
      zoomOut: '缩小',
      mapTypeMap: '地图',
      mapTypeSatellite: '卫星',
      visibleClusters: '可见标记/聚合',
      mapStatusCenter: '中心点',
      googleMapsLoading: '正在加载金边 Google 地图...',
      missingApiKeyTitle: '未配置 Google Maps API Key',
      missingApiKeyBody: '请在环境变量中添加 VITE_GOOGLE_MAPS_API_KEY 以显示金边实时地图。',
      missingApiKeyHint: '生产环境请限制 HTTP 来源并仅启用所需 API。',
      authErrorTitle: 'Google Maps 授权失败',
      authErrorBody: '当前 API Key 被拒绝或域名受限，请检查 Google Cloud Console 设置。',
      loadErrorTitle: '无法加载 Google Maps',
      loadErrorBody: '无法初始化 Google Maps JavaScript API，请检查网络或配置。',
      quotaErrorTitle: '已达每日配额上限',
      quotaErrorBody: '当前 Key 已达到配额限制，请检查计费或配额说明。',
      quotaErrorLinkLabel: '查看配额指南',
      switchToListView: '切换至列表视图',
      retryMap: '重试加载地图',
      emptyDatasetTitle: '暂无合作伙伴数据',
      emptyDatasetBody: '请刷新演示数据以加载6,000条商户记录。',
      noMatchingTitle: '没有符合筛选条件的合作伙伴',
      noMatchingBody: '请调整关键词或重置筛选条件。',
      invalidCoordsExcluded: '已排除无效/缺失GPS',
      pendingChangesHint: '点击“应用筛选”更新地图',
      partnerOnlyBadge: '仅显示注册合作伙伴',
      unverifiedPinNote: '虚线圈 = GPS待核验',
      partnersShort: '家商户',
      selectedDistrictLabel: '已选行政区',
      clearDistrictSelection: '清除选择 / 查看全部14区',
      zoneClickHint: '点击任意行政区多边形以查看商户',
      boundaryAttribution: '边界数据 © OpenStreetMap (ODbL)',
      showZoneLabels: '区域标签',
    },
    members: {
      title: '会员管理',
      subtitle: '管理金边14个区共6,000家商业会员，支持多维筛选与批量操作。',
      addMember: '新增会员',
      editMember: '编辑会员记录',
      columns: '列显示',
      selectedCount: '已选',
      activateSelected: '设为正常',
      deactivateSelected: '设为停用',
      membershipDate: '入会日期',
      renewalDate: '续期日期',
      licenseNo: '营业执照号',
      employees: '员工人数',
      latitude: '纬度',
      longitude: '经度',
      email: '电子邮箱',
      notes: '管理备注',
      businessNameEn: '商户名称（英文）',
      businessNameKm: '商户名称（高棉文）',
      ownerNameEn: '负责人（英文）',
      ownerNameKm: '负责人（高棉文）',
      addressEn: '详细地址（英文）',
      addressKm: '详细地址（高棉文）',
      bulkConfirmTitle: '确认批量更新状态',
      bulkConfirmDesc: '确定要更新所选会员的状态吗？',
      simulateLoading: '刷新视图',
      emptyTitle: '无匹配会员记录',
      emptyDesc: '请调整搜索词或清除筛选条件。',
    },
    profile: {
      basicInfo: '基本信息',
      businessInfo: '商户信息',
      ownerContact: '负责人与联系方式',
      locationMap: '金边位置与GIS地图',
      membershipInfo: '会籍信息',
      activityHistory: '操作审计记录',
      editMember: '编辑记录',
      noCoordinates: '该商户暂无有效GPS坐标。',
      openInMap: '在地图中定位',
      registeredOn: '注册于',
      renewalOn: '下次续期',
      verifiedBy: '核验人',
    },
    directory: {
      title: '合作伙伴名录',
      subtitle: '按行业、行政区、分区和状态浏览金边商业伙伴。',
      gridView: '网格',
      listView: '列表',
    },
    categories: {
      title: '行业分类',
      subtitle: '六大商业类别的标准图例颜色与统计分析。',
      partners: '家商户',
      activeRate: '活跃率',
      gpsRate: 'GPS核验率',
      editCategory: '编辑分类详情',
      descriptionEn: '描述（英文）',
      descriptionKm: '描述（高棉文）',
      shareOfTotal: '占比',
    },
    locations: {
      title: '位置管理',
      subtitle: '维护金边行政区、分区、街道门牌与GPS核验状态。',
      allRecords: '全部记录',
      verified: '已核验',
      unverified: '未核验',
      missing: '缺少GPS',
      invalid: '坐标无效',
      addressStatus: '地址状态',
      selectPartnerPrompt: '请从左侧选择商户以查看或更新其金边位置。',
      clickMapHint: '点击下方地图可直接拾取新的经纬度坐标。',
      confirmLocation: '确认并保存位置',
      verificationHistory: '近期核验记录',
      latLabel: '纬度',
      lngLabel: '经度',
      savedSuccess: '位置已保存至本地演示名录。',
      houseNoPlaceholder: '例如 42A',
      streetPlaceholder: '例如 Preah Monivong Blvd',
    },
    reports: {
      title: '统计报表与分析',
      subtitle: '金边各区、分区与行业的管理决策报表。',
      dateRange: '统计周期',
      last3m: '近3个月',
      last6m: '近6个月',
      last12m: '近12个月',
      allTime: '全部时间',
      printReport: '打印摘要',
      membershipGrowth: '会员增长趋势',
      categoryDist: '行业分布',
      districtDist: '各区合作伙伴（14区）',
      communeDist: '前10大分区',
      monthlyRegistrations: '月度新增注册',
      activeVsInactive: '活跃与待审/停用对比',
      gpsByDistrict: '各区GPS核验率',
    },
    admin: {
      title: '系统管理',
      subtitle: '管理秘书处账号、角色权限及平台审计日志。',
      usersTab: '用户管理',
      rolesTab: '角色与权限',
      logsTab: '操作日志',
      addUser: '新增管理员',
      department: '部门',
      lastLogin: '最近活跃',
      suspend: '暂停',
      restore: '恢复',
      permission: '权限项',
    },
    settings: {
      title: '平台设置',
      subtitle: '配置协会信息、默认界面语言与数据显示偏好。',
      generalTitle: '协会基本设置',
      languageTitle: '语言与本地化',
      orgName: '协会名称',
      orgCode: '注册代码',
      fiscalYear: '报告财年',
      defaultLanguage: '当前界面语言',
      dataNotice: '本前端原型仅使用浏览器本地金边模拟数据。',
      savedToast: '设置已本地保存。',
      resetDefaults: '重置演示数据',
      defaultMapCenter: '默认地图中心',
      auditRetention: '日志保留周期',
    },
  },
};
