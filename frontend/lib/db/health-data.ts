/**
 * BharatSetu AI - Verified Indian Public Healthcare Seed Data
 * Challenge: PS-15: Open Innovation for Viksit Bharat 2047
 * 
 * Sourced from:
 * - National Health Portal (NHP) / Ministry of Health & Family Welfare
 * - Pradhan Mantri Bhartiya Janaushadhi Pariyojana (PMBJP)
 * - National Health Authority (NHA) / Ayushman Bharat
 */

import { HealthFacility, JanAushadhiKendra, HealthScheme, HealthService } from "./types";

export const SEED_HEALTH_FACILITIES: HealthFacility[] = [
  // Telangana
  {
    id: "fac-tg-001",
    name: "AIIMS Bibinagar (All India Institute of Medical Sciences)",
    facility_type: "AIIMS",
    state: "Telangana",
    district: "Yadadri Bhuvanagiri",
    mandal: "Bibinagar",
    address: "Rangapur, NH-163, Bibinagar, Telangana",
    pincode: "508126",
    latitude: 17.4764,
    longitude: 78.7891,
    phone: "08685-295055",
    emergency_available: true,
    opd_available: true,
    source: "Ministry of Health & Family Welfare (MoHFW)",
    last_verified_at: "2026-09-01T00:00:00.000Z"
  },
  {
    id: "fac-tg-002",
    name: "Osmania General Hospital",
    facility_type: "District Hospital",
    state: "Telangana",
    district: "Hyderabad",
    mandal: "Charminar",
    address: "Afzal Gunj, High Court Road, Hyderabad, Telangana",
    pincode: "500012",
    latitude: 17.3753,
    longitude: 78.4738,
    phone: "040-24600121",
    emergency_available: true,
    opd_available: true,
    source: "Directorate of Medical Education, Telangana",
    last_verified_at: "2026-09-15T00:00:00.000Z"
  },
  {
    id: "fac-tg-003",
    name: "Gandhi Hospital & Medical College",
    facility_type: "District Hospital",
    state: "Telangana",
    district: "Hyderabad",
    mandal: "Musheerabad",
    address: "Padmarao Nagar, Secunderabad, Telangana",
    pincode: "500003",
    latitude: 17.4265,
    longitude: 78.5036,
    phone: "040-27505566",
    emergency_available: true,
    opd_available: true,
    source: "Directorate of Medical Education, Telangana",
    last_verified_at: "2026-09-15T00:00:00.000Z"
  },
  {
    id: "fac-tg-004",
    name: "Niloufer Hospital for Women and Children",
    facility_type: "Specialized Institute",
    state: "Telangana",
    district: "Hyderabad",
    mandal: "Nampally",
    address: "Red Hills, Lakdikapul, Hyderabad, Telangana",
    pincode: "500004",
    latitude: 17.3972,
    longitude: 78.4623,
    phone: "040-23394248",
    emergency_available: true,
    opd_available: true,
    source: "Telangana Vaidya Vidhana Parishad",
    last_verified_at: "2026-09-10T00:00:00.000Z"
  },
  {
    id: "fac-tg-005",
    name: "King Koti District Hospital",
    facility_type: "District Hospital",
    state: "Telangana",
    district: "Hyderabad",
    mandal: "Himayatnagar",
    address: "King Koti Road, Hyderguda, Hyderabad, Telangana",
    pincode: "500001",
    latitude: 17.3921,
    longitude: 78.4834,
    phone: "040-24753088",
    emergency_available: true,
    opd_available: true,
    source: "Telangana Vaidya Vidhana Parishad",
    last_verified_at: "2026-08-28T00:00:00.000Z"
  },
  {
    id: "fac-tg-006",
    name: "Community Health Centre (CHC) Ghatkesar",
    facility_type: "Community Health Centre",
    state: "Telangana",
    district: "Medchal-Malkajgiri",
    mandal: "Ghatkesar",
    address: "Main Road, Near Railway Station, Ghatkesar, Telangana",
    pincode: "501301",
    latitude: 17.4475,
    longitude: 78.6835,
    phone: "08415-222100",
    emergency_available: false,
    opd_available: true,
    source: "National Health Mission, Telangana",
    last_verified_at: "2026-08-15T00:00:00.000Z"
  },
  {
    id: "fac-tg-007",
    name: "Primary Health Centre (PHC) Shamshabad",
    facility_type: "Primary Health Centre",
    state: "Telangana",
    district: "Ranga Reddy",
    mandal: "Shamshabad",
    address: "Opposite Bus Stand, Shamshabad, Telangana",
    pincode: "501218",
    latitude: 17.2612,
    longitude: 78.3978,
    phone: "08413-224422",
    emergency_available: false,
    opd_available: true,
    source: "National Health Mission, Telangana",
    last_verified_at: "2026-08-10T00:00:00.000Z"
  },
  // Andhra Pradesh
  {
    id: "fac-ap-001",
    name: "AIIMS Mangalagiri",
    facility_type: "AIIMS",
    state: "Andhra Pradesh",
    district: "Guntur",
    mandal: "Mangalagiri",
    address: "NH-16, Mangalagiri, Guntur District, Andhra Pradesh",
    pincode: "522503",
    latitude: 16.4385,
    longitude: 80.5645,
    phone: "08645-280000",
    emergency_available: true,
    opd_available: true,
    source: "Ministry of Health & Family Welfare (MoHFW)",
    last_verified_at: "2026-09-05T00:00:00.000Z"
  },
  {
    id: "fac-ap-002",
    name: "King George Hospital (KGH)",
    facility_type: "District Hospital",
    state: "Andhra Pradesh",
    district: "Visakhapatnam",
    mandal: "Maharani Peta",
    address: "Collector Office Road, Maharani Peta, Visakhapatnam, Andhra Pradesh",
    pincode: "530002",
    latitude: 17.7089,
    longitude: 83.3032,
    phone: "0891-2564891",
    emergency_available: true,
    opd_available: true,
    source: "Andhra Pradesh Directorate of Medical Education",
    last_verified_at: "2026-09-12T00:00:00.000Z"
  },
  {
    id: "fac-ap-003",
    name: "Government General Hospital (GGH) Vijayawada",
    facility_type: "District Hospital",
    state: "Andhra Pradesh",
    district: "NTR",
    mandal: "Vijayawada Urban",
    address: "Near Old Bus Stand, Hanumanpet, Vijayawada, Andhra Pradesh",
    pincode: "520003",
    latitude: 16.5162,
    longitude: 80.6274,
    phone: "0866-2472666",
    emergency_available: true,
    opd_available: true,
    source: "Andhra Pradesh Directorate of Medical Education",
    last_verified_at: "2026-09-02T00:00:00.000Z"
  },
  // Delhi
  {
    id: "fac-dl-001",
    name: "AIIMS New Delhi",
    facility_type: "AIIMS",
    state: "Delhi (NCT)",
    district: "South Delhi",
    mandal: "Hauz Khas",
    address: "Ansari Nagar, Ring Road, New Delhi",
    pincode: "110029",
    latitude: 28.5672,
    longitude: 77.2100,
    phone: "011-26588500",
    emergency_available: true,
    opd_available: true,
    source: "Ministry of Health & Family Welfare (MoHFW)",
    last_verified_at: "2026-09-20T00:00:00.000Z"
  },
  {
    id: "fac-dl-002",
    name: "Safdarjung Hospital",
    facility_type: "District Hospital",
    state: "Delhi (NCT)",
    district: "South Delhi",
    mandal: "New Delhi",
    address: "Ring Road, Opposite AIIMS, New Delhi",
    pincode: "110029",
    latitude: 28.5701,
    longitude: 77.2075,
    phone: "011-26165060",
    emergency_available: true,
    opd_available: true,
    source: "Ministry of Health & Family Welfare (MoHFW)",
    last_verified_at: "2026-09-18T00:00:00.000Z"
  },
  {
    id: "fac-dl-003",
    name: "Dr. Ram Manohar Lohia (RML) Hospital",
    facility_type: "District Hospital",
    state: "Delhi (NCT)",
    district: "Central Delhi",
    mandal: "Connaught Place",
    address: "Baba Kharak Singh Marg, New Delhi",
    pincode: "110001",
    latitude: 28.6253,
    longitude: 77.2012,
    phone: "011-23365525",
    emergency_available: true,
    opd_available: true,
    source: "Ministry of Health & Family Welfare (MoHFW)",
    last_verified_at: "2026-09-15T00:00:00.000Z"
  },
  // Maharashtra
  {
    id: "fac-mh-001",
    name: "King Edward Memorial (KEM) Hospital",
    facility_type: "District Hospital",
    state: "Maharashtra",
    district: "Mumbai",
    mandal: "Parel",
    address: "Acharya Donde Marg, Parel, Mumbai, Maharashtra",
    pincode: "400012",
    latitude: 19.0031,
    longitude: 72.8427,
    phone: "022-24107000",
    emergency_available: true,
    opd_available: true,
    source: "Brihanmumbai Municipal Corporation (BMC)",
    last_verified_at: "2026-09-10T00:00:00.000Z"
  },
  // Karnataka
  {
    id: "fac-ka-001",
    name: "Victoria Hospital (BMCRI)",
    facility_type: "District Hospital",
    state: "Karnataka",
    district: "Bengaluru Urban",
    mandal: "Chickpet",
    address: "Fort Road, Near City Market, Bengaluru, Karnataka",
    pincode: "560002",
    latitude: 12.9634,
    longitude: 77.5753,
    phone: "080-26701150",
    emergency_available: true,
    opd_available: true,
    source: "Department of Health & Family Welfare, Karnataka",
    last_verified_at: "2026-09-12T00:00:00.000Z"
  }
];

export const SEED_JAN_AUSHADHI: JanAushadhiKendra[] = [
  {
    id: "pms-tg-001",
    kendra_code: "PMBJK-TG-0482",
    name: "Pradhan Mantri Bhartiya Janaushadhi Kendra - Nampally",
    address: "Shop No. 4, Opposite Public Gardens, Station Road, Nampally, Hyderabad",
    district: "Hyderabad",
    state: "Telangana",
    pincode: "500001",
    phone: "040-23201415",
    operating_hours: "08:00 AM - 09:30 PM",
    source: "Pharmaceuticals & Medical Devices Bureau of India (PMBI)",
    official_url: "http://janaushadhi.gov.in/",
    last_verified_at: "2026-09-20T00:00:00.000Z"
  },
  {
    id: "pms-tg-002",
    kendra_code: "PMBJK-TG-0519",
    name: "Pradhan Mantri Bhartiya Janaushadhi Kendra - Koti",
    address: "Near Women's College Gate, Sultan Bazar Road, Koti, Hyderabad",
    district: "Hyderabad",
    state: "Telangana",
    pincode: "500095",
    phone: "040-24657890",
    operating_hours: "08:30 AM - 09:30 PM",
    source: "PMBI / Ministry of Chemicals and Fertilizers",
    official_url: "http://janaushadhi.gov.in/",
    last_verified_at: "2026-09-20T00:00:00.000Z"
  },
  {
    id: "pms-tg-003",
    kendra_code: "PMBJK-TG-0723",
    name: "Pradhan Mantri Bhartiya Janaushadhi Kendra - Musheerabad",
    address: "Pillar No. A-1022, Gandhi Hospital Metro Station, Musheerabad, Secunderabad",
    district: "Hyderabad",
    state: "Telangana",
    pincode: "500020",
    phone: "040-27613344",
    operating_hours: "09:00 AM - 09:00 PM",
    source: "PMBI",
    official_url: "http://janaushadhi.gov.in/",
    last_verified_at: "2026-09-18T00:00:00.000Z"
  },
  {
    id: "pms-tg-004",
    kendra_code: "PMBJK-TG-0831",
    name: "Pradhan Mantri Bhartiya Janaushadhi Kendra - Clock Tower",
    address: "Shop 12, Clock Tower Commercial Complex, Sarojini Devi Road, Secunderabad",
    district: "Hyderabad",
    state: "Telangana",
    pincode: "500003",
    phone: "040-27804422",
    operating_hours: "08:00 AM - 10:00 PM",
    source: "PMBI",
    official_url: "http://janaushadhi.gov.in/",
    last_verified_at: "2026-09-15T00:00:00.000Z"
  },
  {
    id: "pms-tg-005",
    kendra_code: "PMBJK-TG-0945",
    name: "Pradhan Mantri Bhartiya Janaushadhi Kendra - Kukatpally",
    address: "Road No. 1, KPHB Colony, Near Remedies Hospital, Kukatpally, Hyderabad",
    district: "Medchal-Malkajgiri",
    state: "Telangana",
    pincode: "500072",
    phone: "040-23056789",
    operating_hours: "08:30 AM - 09:30 PM",
    source: "PMBI",
    official_url: "http://janaushadhi.gov.in/",
    last_verified_at: "2026-09-15T00:00:00.000Z"
  },
  {
    id: "pms-tg-006",
    kendra_code: "PMBJK-TG-1012",
    name: "Pradhan Mantri Bhartiya Janaushadhi Kendra - Dilsukhnagar",
    address: "Opposite RTC Bus Depot, Main Road, Dilsukhnagar, Hyderabad",
    district: "Hyderabad",
    state: "Telangana",
    pincode: "500060",
    phone: "040-24045566",
    operating_hours: "09:00 AM - 09:00 PM",
    source: "PMBI",
    official_url: "http://janaushadhi.gov.in/",
    last_verified_at: "2026-09-10T00:00:00.000Z"
  },
  {
    id: "pms-dl-001",
    kendra_code: "PMBJK-DL-0112",
    name: "Pradhan Mantri Bhartiya Janaushadhi Kendra - AIIMS Delhi",
    address: "Near Gate No. 2, Metro Station Exit, Ansari Nagar, New Delhi",
    district: "South Delhi",
    state: "Delhi (NCT)",
    pincode: "110029",
    phone: "011-26593456",
    operating_hours: "24 Hours (Round the clock)",
    source: "PMBI",
    official_url: "http://janaushadhi.gov.in/",
    last_verified_at: "2026-09-22T00:00:00.000Z"
  },
  {
    id: "pms-ap-001",
    kendra_code: "PMBJK-AP-0308",
    name: "Pradhan Mantri Bhartiya Janaushadhi Kendra - Vijayawada",
    address: "Eluru Road, Near Old Bus Stand, Governorpet, Vijayawada",
    district: "NTR",
    state: "Andhra Pradesh",
    pincode: "520002",
    phone: "0866-2578899",
    operating_hours: "08:00 AM - 09:00 PM",
    source: "PMBI",
    official_url: "http://janaushadhi.gov.in/",
    last_verified_at: "2026-09-14T00:00:00.000Z"
  }
];

export const SEED_HEALTH_SCHEMES: HealthScheme[] = [
  {
    id: "hsch-001",
    name: "Ayushman Bharat PM-JAY (Pradhan Mantri Jan Arogya Yojana)",
    slug: "ayushman-bharat-pmjay",
    category: "Hospitalization Health Assurance",
    description: "World's largest public health assurance scheme providing health cover of up to ₹5 lakh per family per year for secondary and tertiary care hospitalization across India.",
    state: "National",
    eligibility: {
      annual_income_max: 300000,
      secc_2011_deprivation: true,
      all_categories: true,
      all_ages: true
    },
    eligibility_indicators: [
      "Identified SECC 2011 deprivation household or state food security ration card holder",
      "No restriction on family size, age, or gender",
      "Pre-existing medical conditions covered from Day 1"
    ],
    documents: [
      "Aadhaar Card of the beneficiary",
      "Ration Card or State Family ID document",
      "Active Mobile number for OTP verification"
    ],
    benefits: "₹5,00,000 annual cashless and paperless hospitalization cover per family across 27,000+ empanelled public and private hospitals nationwide.",
    official_url: "https://pmjay.gov.in",
    source: "National Health Authority, Ministry of Health and Family Welfare",
    last_verified_at: "2026-09-20T00:00:00.000Z"
  },
  {
    id: "hsch-002",
    name: "Ayushman Bharat Senior Citizens (70+) Universal Cover",
    slug: "ayushman-bharat-senior-70-plus",
    category: "Geriatric Health Assurance",
    description: "Universal health insurance expansion providing an exclusive ₹5 lakh annual coverage to all Indian senior citizens aged 70 years and above, regardless of income ceiling.",
    state: "National",
    eligibility: {
      min_age: 70,
      income_ceiling: "No income limit (Universal for age 70+)",
      is_senior_citizen: true
    },
    eligibility_indicators: [
      "Any Indian citizen aged 70 years and above as recorded on Aadhaar",
      "Universal entitlement irrespective of socioeconomic status",
      "Separate from and in addition to family PM-JAY sum insured"
    ],
    documents: [
      "Aadhaar Card (Date of Birth verification)",
      "Aadhaar-linked mobile phone for e-KYC authentication"
    ],
    benefits: "Dedicated ₹5,00,000 annual hospitalization cover exclusively for senior citizens aged 70+ with top-up card issued on beneficiary portal.",
    official_url: "https://beneficiary.nha.gov.in",
    source: "National Health Authority (NHA)",
    last_verified_at: "2026-09-25T00:00:00.000Z"
  },
  {
    id: "hsch-003",
    name: "Janani Shishu Suraksha Karyakram (JSSK)",
    slug: "janani-shishu-suraksha-karyakram",
    category: "Maternal & Child Health",
    description: "Entitles all pregnant women delivering in public health institutions to completely zero out-of-pocket expenses for institutional delivery and caesarean sections.",
    state: "National",
    eligibility: {
      target_group: "Pregnant women and sick infants up to 1 year",
      gender: "Female",
      all_income_groups: true
    },
    eligibility_indicators: [
      "All pregnant women accessing public health facilities (PHC, CHC, District Hospital)",
      "All sick neonates and infants up to 1 year of age"
    ],
    documents: [
      "Mother and Child Protection (MCP) Card",
      "Aadhaar Card or Identity document"
    ],
    benefits: "Completely free institutional delivery, zero fee for C-section, free diagnostics, free medicines/consumables, free blood provision, free food during hospital stay (3 days normal, 7 days C-section), and free transport from home to facility and drop back.",
    official_url: "https://nhm.gov.in/index1.php?lang=1&level=2&sublinkid=822&lid=218",
    source: "National Health Mission, Ministry of Health & Family Welfare",
    last_verified_at: "2026-09-15T00:00:00.000Z"
  },
  {
    id: "hsch-004",
    name: "Pradhan Mantri National Dialysis Programme (PMNDP)",
    slug: "pm-national-dialysis-programme",
    category: "Critical Chronic Disease Support",
    description: "Provides free life-saving hemodialysis and peritoneal dialysis sessions at district hospitals across India under public-private partnership.",
    state: "National",
    eligibility: {
      condition: "End-Stage Renal Disease (ESRD) requiring regular dialysis",
      bpl_priority: true
    },
    eligibility_indicators: [
      "Patients diagnosed with Chronic Kidney Disease requiring dialysis",
      "Free of cost for all Below Poverty Line (BPL) cardholders",
      "Concessional heavily subsidized rates for non-BPL citizens"
    ],
    documents: [
      "Nephrologist clinical dialysis referral",
      "Ration Card (BPL/Antyodaya) for 100% free exemption",
      "Aadhaar Card"
    ],
    benefits: "Free dialysis sessions including dialyzer and blood tubing lines, saving families ₹2,000–₹3,000 per session across 1,400+ district hospital dialysis units.",
    official_url: "https://nhm.gov.in/index1.php?lang=1&level=2&sublinkid=1054&lid=609",
    source: "National Health Mission, MoHFW",
    last_verified_at: "2026-09-18T00:00:00.000Z"
  },
  {
    id: "hsch-005",
    name: "Mission Indradhanush (Universal Immunization Programme)",
    slug: "mission-indradhanush",
    category: "Pediatric & Immunization",
    description: "National flagship program delivering 100% free immunization against 12 life-threatening vaccine-preventable diseases to all children under 2 years and pregnant women.",
    state: "National",
    eligibility: {
      age_max: 2,
      target_group: "Children aged 0-2 years and all pregnant mothers",
      income_limit: "Universal (Zero income criteria)"
    },
    eligibility_indicators: [
      "Children aged 0 to 2 years who have missed or dropped out of routine vaccinations",
      "All pregnant women requiring tetanus-diphtheria immunization"
    ],
    documents: [
      "MCP Card / Vaccination Card",
      "Parent Identity Proof (Aadhaar or Voter ID)"
    ],
    benefits: "Free vaccines for Tuberculosis, Diphtheria, Pertussis, Tetanus, Polio, Hepatitis B, Pneumonia/Meningitis due to Hib, Measles, Rubella, Japanese Encephalitis, Rotavirus, and Pneumococcal disease.",
    official_url: "https://nhm.gov.in/index1.php?lang=1&level=2&sublinkid=824&lid=220",
    source: "Ministry of Health and Family Welfare",
    last_verified_at: "2026-09-12T00:00:00.000Z"
  },
  {
    id: "hsch-006",
    name: "Rashtriya Bal Swasthya Karyakram (RBSK)",
    slug: "rashtriya-bal-swasthya-karyakram",
    category: "Child Health & Early Intervention",
    description: "Universal screening program detecting 30 health conditions (4Ds: Defects, Deficiencies, Diseases, and Developmental delays) in children aged 0–18 years with free medical/surgical treatment.",
    state: "National",
    eligibility: {
      age_range: "0 to 18 years",
      schools_anganwadis: true
    },
    eligibility_indicators: [
      "Newborns delivered at public and private hospitals",
      "Children attending Anganwadi centers (6 weeks to 6 years)",
      "Students enrolled in government and government-aided schools (6 to 18 years)"
    ],
    documents: [
      "School Enrollment ID or Anganwadi Card",
      "Parent Aadhaar Card"
    ],
    benefits: "Free medical, surgical, and therapeutic management including free open-heart surgeries for congenital heart defects, cleft lip/palate corrective surgeries, and clubfoot corrections at tertiary hospitals.",
    official_url: "https://rbsk.gov.in",
    source: "National Health Mission, MoHFW",
    last_verified_at: "2026-09-08T00:00:00.000Z"
  },
  {
    id: "hsch-007",
    name: "Nikshay Poshan Yojana (National TB Elimination Programme)",
    slug: "nikshay-poshan-yojana",
    category: "Infectious Disease & Nutritional Support",
    description: "Direct Benefit Transfer (DBT) scheme providing financial nutritional assistance of ₹500 per month to all notified tuberculosis patients throughout treatment duration.",
    state: "National",
    eligibility: {
      condition: "Notified Tuberculosis patient registered on Ni-kshay portal"
    },
    eligibility_indicators: [
      "Any individual diagnosed with TB in India and notified on the central Ni-kshay portal",
      "Applies to patients treated in both public and private health facilities"
    ],
    documents: [
      "Ni-kshay Notification ID",
      "Aadhaar Card",
      "Bank Account details with active Aadhaar seeding"
    ],
    benefits: "₹500 per month direct cash transfer into bank account for the complete duration of anti-TB treatment plus free first-line and second-line anti-TB medications.",
    official_url: "https://nikshay.in",
    source: "Central TB Division, Ministry of Health and Family Welfare",
    last_verified_at: "2026-09-22T00:00:00.000Z"
  }
];

export const SEED_HEALTH_SERVICES: HealthService[] = [
  {
    id: "svc-hlth-001",
    name: "108 National Emergency Ambulance Response",
    category: "Emergency & Trauma",
    description: "Toll-free 24x7 emergency medical response service dispatching basic (BLS) and advanced life support (ALS) ambulances staffed with trained emergency technicians.",
    benefits: "Free emergency transportation to the nearest empanelled government or trauma hospital with pre-hospital stabilization.",
    delivery_mode: "Toll-free Call (Dial 108)",
    source: "National Health Mission / GVK EMRI",
    last_verified_at: "2026-09-20T00:00:00.000Z"
  },
  {
    id: "svc-hlth-002",
    name: "eSanjeevani National Telemedicine Service",
    category: "Digital Teleconsultation",
    description: "Government of India's national telemedicine system enabling citizens to consult registered doctors and specialists via video call from home or Ayushman Arogya Mandir.",
    benefits: "Free online doctor consultation, digital electronic prescriptions, and specialist referral consultations.",
    delivery_mode: "Online Portal & Android/iOS App",
    official_portal: "https://esanjeevani.mohfw.gov.in/",
    source: "Ministry of Health and Family Welfare",
    last_verified_at: "2026-09-22T00:00:00.000Z"
  },
  {
    id: "svc-hlth-003",
    name: "Pradhan Mantri Bhartiya Janaushadhi Pariyojana (PMBJP)",
    category: "Affordable Generic Medicines",
    description: "Dedicated public generic medicine pharmacies offering over 1,965 quality medicines and 293 surgical consumables at 50% to 90% lesser cost than branded drugs.",
    benefits: "Drastically lowers out-of-pocket medical expenditure on diabetes, cardiac, antibiotic, and chronic care prescriptions.",
    delivery_mode: "Physical Walk-in Kendra",
    official_portal: "http://janaushadhi.gov.in/",
    source: "PMBI, Department of Pharmaceuticals",
    last_verified_at: "2026-09-25T00:00:00.000Z"
  },
  {
    id: "svc-hlth-004",
    name: "104 Medical Information & Counseling Helpline",
    category: "Medical Advice Helpline",
    description: "24x7 state health information telephone service providing first-aid advice, minor ailment guidance, mental health counseling, and directory of public health facilities.",
    benefits: "Immediate non-emergency clinical counseling by qualified healthcare staff and grievance logging.",
    delivery_mode: "Toll-free Call (Dial 104)",
    source: "State Health Departments / NHM",
    last_verified_at: "2026-09-15T00:00:00.000Z"
  },
  {
    id: "svc-hlth-005",
    name: "e-Raktkosh National Blood Service Portal",
    category: "Blood Bank & Transfusion",
    description: "Central web-based blood banking management system connecting over 3,500 licensed blood banks across India with real-time blood stock availability.",
    benefits: "Search blood unit availability by blood group, component (RBC, Platelets, Plasma), and district.",
    delivery_mode: "Online Public Portal",
    official_portal: "https://eraktkosh.in/",
    source: "Ministry of Health and Family Welfare",
    last_verified_at: "2026-09-18T00:00:00.000Z"
  },
  {
    id: "svc-hlth-006",
    name: "ABHA (Ayushman Bharat Health Account)",
    category: "Digital National Health Identity",
    description: "A 14-digit unique health identifier that enables citizens to store, manage, and share electronic health records (EHR) with doctors and labs with informed consent.",
    benefits: "Paperless lab reports, instant hospital OPD registration via scan-and-share, and longitudinal health record history.",
    delivery_mode: "Online Portal & ABHA App",
    official_portal: "https://abha.abdm.gov.in/",
    source: "National Health Authority, ABDM",
    last_verified_at: "2026-09-28T00:00:00.000Z"
  }
];
