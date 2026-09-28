/**
 * BharatSetu AI - High-Fidelity Demo & Fallback Dataset
 * Phase 14 & Phase 5/6/7/8 Specification
 * 
 * Ensures the entire application remains 100% interactive, responsive,
 * and functional on Vercel or when external APIs are sleeping.
 * Explicitly labeled as Prototype / Demo Data for the Viksit Bharat 2047 Challenge.
 */

import {
  Scheme,
  Service,
  Complaint,
  Notification,
  ImpactMetrics,
  CitizenAnalytics,
  OfficerAnalytics,
  AdminAnalytics,
  ComplaintCategory
} from "@/types";

export const DEMO_CATEGORIES: ComplaintCategory[] = [
  { id: "cat-roads", name: "Roads & Public Infrastructure", slug: "roads", description: "Potholes, broken roads, damaged pavements, bridges, and traffic signals", default_sla_hours: 48 },
  { id: "cat-water", name: "Water Supply & Drainage", slug: "water", description: "Drinking water pipeline leakages, contaminated supply, drain overflows", default_sla_hours: 24 },
  { id: "cat-elec", name: "Electricity & Power", slug: "electricity", description: "Power cuts, sparking transformers, hanging live wires, streetlight repairs", default_sla_hours: 24 },
  { id: "cat-sanit", name: "Sanitation & Public Health", slug: "sanitation", description: "Public toilet maintenance, pest control, open defecation prevention", default_sla_hours: 48 },
  { id: "cat-waste", name: "Waste Management & Cleanliness", slug: "waste-management", description: "Garbage collection, illegal dumping, road sweeping, plastic waste", default_sla_hours: 48 },
  { id: "cat-agri", name: "Agriculture & Irrigation", slug: "agriculture", description: "Canal water disputes, fertilizer shortages, mandi irregularities, crop damage", default_sla_hours: 72 },
  { id: "cat-health", name: "Healthcare & Hospitals", slug: "healthcare", description: "PHC staff absence, medicine shortages, ambulance delays, PM-JAY claim issues", default_sla_hours: 48 },
  { id: "cat-edu", name: "Education & Schools", slug: "education", description: "Government school infrastructure, mid-day meals, scholarship delivery", default_sla_hours: 72 },
  { id: "cat-safety", name: "Public Safety & Law", slug: "public-safety", description: "Unlit dark stretches, illegal encroachments, public nuisance, woman safety", default_sla_hours: 24 },
  { id: "cat-env", name: "Environment & Green Cover", slug: "environment", description: "Illegal tree cutting, industrial smoke pollution, water body dumping", default_sla_hours: 72 },
  { id: "cat-other", name: "Other Civic Matters", slug: "other", description: "General public administrative grievances and inquiries", default_sla_hours: 120 }
];

export const DEMO_SCHEMES: Scheme[] = [
  {
    id: "sch-pmkisan",
    name: "PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)",
    category: "Agriculture",
    department: "Ministry of Agriculture and Farmers Welfare",
    description: "Income support of ₹6,000 per year in three equal installments to all landholding farmer families across India directly via DBT.",
    eligibility: "All small and marginal landholding farmer families with cultivable land in their names. Excludes institutional landholders and high tax-paying citizens.",
    benefits: "Direct financial benefit of ₹6,000/year credited straight to Aadhaar-linked bank accounts in three four-monthly installments of ₹2,000.",
    required_documents: ["Aadhaar Card", "Land Ownership Record (Khata/Patta)", "Bank Account Passbook", "Active Mobile Number"],
    application_steps: "1. Visit PM-KISAN portal or visit nearest CSC\n2. Click New Farmer Registration\n3. Enter Aadhaar and state land records\n4. E-KYC verification via OTP.",
    official_url: "https://pmkisan.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Direct Benefit Transfer", "Farmers", "Financial Aid", "Central Scheme"],
    is_subsidized: true
  },
  {
    id: "sch-pmfby",
    name: "PMFBY (Pradhan Mantri Fasal Bima Yojana)",
    category: "Agriculture",
    department: "Department of Agriculture and Farmers Welfare",
    description: "Comprehensive crop insurance against non-preventable natural risks from pre-sowing to post-harvest at ultra-low premium rates (1.5% to 2%).",
    eligibility: "All farmers growing notified crops in notified areas including sharecroppers and tenant farmers.",
    benefits: "Full sum insured compensation for localized calamities, prevented sowing, post-harvest losses, and unseasonal rainfall crop damage.",
    required_documents: ["Land Possession Certificate", "Sowing Certificate / Declaration", "Aadhaar Card", "Bank Passbook"],
    application_steps: "1. Apply via National Crop Insurance Portal or nearest bank branch\n2. Submit crop sowing details within cutoff dates\n3. Pay subsidized 1.5%-2% premium.",
    official_url: "https://pmfby.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Insurance", "Crop Damage", "Disaster Relief", "Agriculture"],
    is_subsidized: true
  },
  {
    id: "sch-pmjay",
    name: "Ayushman Bharat PM-JAY (Pradhan Mantri Jan Arogya Yojana)",
    category: "Healthcare",
    department: "National Health Authority (NHA)",
    description: "World's largest government-funded healthcare assurance scheme providing cashless hospital coverage of ₹5 Lakhs per family per year.",
    eligibility: "Identified poor and vulnerable families listed in the Socio-Economic Caste Census (SECC 2011) database and expanded state cohorts.",
    benefits: "Cashless secondary and tertiary hospitalization, diagnostic tests, surgeries, medicines, and intensive care up to ₹5,00,000/family/year across 28,000+ empaneled hospitals.",
    required_documents: ["Aadhaar Card", "Ration Card (NFSA/BPL)", "Family ID Card", "Active Mobile Number"],
    application_steps: "1. Check eligibility at beneficiary.nha.gov.in or Ayushman Mitra kiosk\n2. Complete biometric e-KYC\n3. Download digital Ayushman Card.",
    official_url: "https://pmjay.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Healthcare", "Cashless Hospitalization", "Insurance", "Vulnerable Families"],
    is_subsidized: true
  },
  {
    id: "sch-nsp",
    name: "National Scholarship Portal (NSP Post-Matric & Merit Schemes)",
    category: "Education",
    department: "Ministry of Education & Social Justice",
    description: "One-stop digital platform for central and state scholarship disbursements for pre-matric, post-matric, higher education, and merit students.",
    eligibility: "Students enrolled in recognized schools, colleges, or universities meeting family income criteria (typically below ₹2.5 Lakhs to ₹8 Lakhs).",
    benefits: "Tuition fee waiver, maintenance allowances of up to ₹1,200/month, book grants, and full course reimbursement directly through DBT.",
    required_documents: ["Previous Marksheet", "Income Certificate", "Caste / Category Certificate (if applicable)", "Bank Passbook", "Aadhaar Card", "Bonafide Certificate"],
    application_steps: "1. Register on scholarships.gov.in via One-Time Registration (OTR)\n2. Select applicable scheme\n3. Upload bonafide certificate\n4. Institute verification.",
    official_url: "https://scholarships.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Scholarship", "Higher Education", "Students", "DBT"],
    is_subsidized: true
  },
  {
    id: "sch-swayam",
    name: "SWAYAM Free Digital Education & Degree Credits",
    category: "Education",
    department: "Ministry of Education",
    description: "Free online courses designed by premier IITs, IIMs, and central universities offering transferable academic credits under National Education Policy (NEP).",
    eligibility: "Open to any student, lifelong learner, or jobseeker across India from Class 9 through post-graduation.",
    benefits: "100% free access to video lectures, reading materials, tests, and affordable proctored certification examinations with transferable university credits.",
    required_documents: ["Email Address", "College Student ID (if seeking credit transfer)"],
    application_steps: "1. Sign up on swayam.gov.in\n2. Browse 3,000+ course catalogs\n3. Enroll with 1 click\n4. Complete weekly assignments.",
    official_url: "https://swayam.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Digital Learning", "Free Courses", "NEP 2020", "Skills"],
    is_subsidized: true
  },
  {
    id: "sch-pmjdy",
    name: "Pradhan Mantri Jan Dhan Yojana (PMJDY)",
    category: "Financial Inclusion",
    department: "Department of Financial Services, Ministry of Finance",
    description: "National mission for universal financial inclusion ensuring access to zero-balance savings bank accounts, RuPay debit cards, and credit facilities.",
    eligibility: "Any Indian citizen aged 10 years or older who does not possess a basic bank savings account.",
    benefits: "Zero balance requirement, free RuPay debit card with ₹2 Lakh accidental insurance cover, ₹10,000 overdraft facility, and direct DBT linkage.",
    required_documents: ["Aadhaar Card", "Passport Photo"],
    application_steps: "1. Visit any commercial bank branch, postal bank, or Bank Mitra kiosk\n2. Fill Jan Dhan account opening form\n3. Provide biometric Aadhaar e-KYC.",
    official_url: "https://pmjdy.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Banking", "Zero Balance", "Insurance", "Financial Inclusion"],
    is_subsidized: true
  },
  {
    id: "sch-mudra",
    name: "PM MUDRA Yojana (Micro Units Development & Refinance Agency)",
    category: "Financial Inclusion",
    department: "Ministry of Finance",
    description: "Collateral-free business loans up to ₹20 Lakhs to non-corporate, non-farm small and micro enterprises across Shishu, Kishore, and Tarun tiers.",
    eligibility: "Small business owners, shopkeepers, fruit/vegetable vendors, artisans, manufacturing micro-units, and rural service providers.",
    benefits: "No collateral required, competitive interest rates, flexible repayment periods up to 5 years, and loan amounts from ₹50,000 up to ₹20,00,000.",
    required_documents: ["Identity Proof", "Address Proof", "Business Registration / Udyam Certificate", "Past 6 Months Bank Statement"],
    application_steps: "1. Apply via udyamimitra.in portal or visit partner banks / NBFCs\n2. Submit project report / business quotation\n3. Sanction within statutory timeline.",
    official_url: "https://mudra.org.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["MSME", "Business Loan", "Zero Collateral", "Entrepreneurship"],
    is_subsidized: true
  },
  {
    id: "sch-pmay",
    name: "Pradhan Mantri Awas Yojana (PMAY-Urban & Gramin)",
    category: "Housing",
    department: "Ministry of Housing and Urban Affairs",
    description: "Housing for All initiative providing pucca homes with basic amenities (water, electricity, toilet) to all eligible rural and urban homeless families.",
    eligibility: "Economically Weaker Section (EWS), Low Income Group (LIG), and rural families without a pucca house registered in SECC database.",
    benefits: "Financial assistance up to ₹1.2 Lakh to ₹2.5 Lakhs for home construction or interest subsidies on home loans under Credit Linked Subsidy Scheme (CLSS).",
    required_documents: ["Aadhaar Card", "Income Certificate", "Land Documents / Patta", "Bank Details"],
    application_steps: "1. Contact local Gram Panchayat or visit pmaymis.gov.in\n2. Submit household survey details\n3. Geo-tagging verification by local engineer.",
    official_url: "https://pmaymis.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Housing", "Pucca Home", "Subsidized Loan", "Rural & Urban"],
    is_subsidized: true
  },
  {
    id: "sch-pmsvanidhi",
    name: "PM SVANidhi (Street Vendor's AtmaNirbhar Nidhi)",
    category: "Employment",
    department: "Ministry of Housing & Urban Affairs",
    description: "Collateral-free working capital micro-credit for urban street vendors with 7% interest subsidy and cashback incentives on digital transactions.",
    eligibility: "Street vendors and hawkers engaged in vending in urban areas on or before March 2020 or holding a municipal Vending Certificate / LOR.",
    benefits: "Initial loan of ₹10,000, progressing to ₹20,000 and ₹50,000 on timely repayment, with 7% interest subsidy credited directly to bank account.",
    required_documents: ["Vending Certificate / Letter of Recommendation (LOR)", "Aadhaar Card", "Bank Account Passbook"],
    application_steps: "1. Check name on pmsvanidhi.mohua.gov.in\n2. Apply online or through Common Service Centre (CSC)\n3. Disbursal directly into bank account.",
    official_url: "https://pmsvanidhi.mohua.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Street Vendors", "Working Capital", "Cashback", "Interest Subsidy"],
    is_subsidized: true
  },
  {
    id: "sch-apy",
    name: "Atal Pension Yojana (APY - Guaranteed Social Security)",
    category: "Senior Citizens",
    department: "Pension Fund Regulatory and Development Authority (PFRDA)",
    description: "Government-backed guaranteed minimum pension scheme for unorganized sector workers ensuring predictable income in old age.",
    eligibility: "All Indian citizens between 18 and 40 years of age with a savings bank account who are not income-tax payers.",
    benefits: "Guaranteed monthly pension of ₹1,000, ₹2,000, ₹3,000, ₹4,000, or ₹5,000 after attaining 60 years of age based on monthly contribution.",
    required_documents: ["Aadhaar Card", "Savings Bank Account", "Active Mobile Number"],
    application_steps: "1. Visit bank branch where you hold savings account\n2. Submit APY registration form with auto-debit consent\n3. Receive PRAN card.",
    official_url: "https://npscra.nsdl.co.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Pension", "Guaranteed Income", "Social Security", "Senior Citizens"],
    is_subsidized: true
  },
  {
    id: "sch-sukanya",
    name: "Sukanya Samriddhi Yojana (Beti Bachao Beti Padhao)",
    category: "Women & Child",
    department: "Department of Posts & Ministry of Finance",
    description: "High-interest sovereign savings scheme dedicated to the education and marriage empowerment of the girl child with full tax exemptions.",
    eligibility: "Parents or legal guardians of a girl child from her birth until she reaches 10 years of age (maximum 2 girl children per family).",
    benefits: "Highest government savings interest rate (8.2%+ per annum), triple tax exemption under Section 80C, and guaranteed maturity value.",
    required_documents: ["Girl Child Birth Certificate", "Guardian Identity & Address Proof", "Passport Photo"],
    application_steps: "1. Visit nearest Post Office or authorized commercial bank\n2. Submit account opening form with deposit (min ₹250)\n3. Passbook issued.",
    official_url: "https://www.indiapost.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Girl Child", "High Interest", "Tax Free", "Education Savings"],
    is_subsidized: true
  },
  {
    id: "sch-pmkvy",
    name: "PMKVY 4.0 (Pradhan Mantri Kaushal Vikas Yojana)",
    category: "Skill Development",
    department: "Ministry of Skill Development & Entrepreneurship",
    description: "Industry-aligned skill training programs covering AI, Industry 4.0, mechatronics, green hydrogen, coding, and traditional crafts with job placement support.",
    eligibility: "Indian youth aged 15-45 looking for employment, career transition, or formal certification of prior learning (RPL).",
    benefits: "100% free technical training, recognized National Skills Qualification Framework (NSQF) certification, travel allowance, and job fair linkages.",
    required_documents: ["Aadhaar Card", "Educational Qualification Certificate", "Bank Account Details"],
    application_steps: "1. Register on skillindia.gov.in\n2. Choose course and nearby Skill India training centre\n3. Attend training and clear assessment.",
    official_url: "https://www.msde.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Skill Training", "Youth", "Employment", "Industry 4.0"],
    is_subsidized: true
  },
  {
    id: "sch-pmkusum",
    name: "PM-KUSUM (Pradhan Mantri Kisan Urja Suraksha evam Utthaan Mahabhiyan)",
    category: "Environment",
    department: "Ministry of New and Renewable Energy",
    description: "De-dieselization of agriculture providing up to 90% subsidy for solar-powered water pumps and enabling farmers to sell surplus solar power to grid.",
    eligibility: "Individual farmers, Farmer Producer Organizations (FPOs), water user associations, and cooperatives.",
    benefits: "Subsidy covering up to 60% from Government and 30% bank credit (farmer pays only 10%) for standalone solar agricultural pumps.",
    required_documents: ["Land Ownership Documents", "Aadhaar Card", "Bank Passbook", "Electricity Bill (for grid pump solarization)"],
    application_steps: "1. Apply via designated state renewable energy nodal agency\n2. Site survey for water table and solar exposure\n3. Installation and commissioning.",
    official_url: "https://pmkusum.mnre.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Solar Power", "Green Energy", "Farmer Subsidy", "Renewable Energy"],
    is_subsidized: true
  },
  {
    id: "sch-adips",
    name: "ADIP Scheme (Assistance to Disabled Persons for Purchase of Aids)",
    category: "Disability",
    department: "Department of Empowerment of Persons with Disabilities",
    description: "Free provision of sophisticated, ISI-standard assistive aids, motorized tricycles, smart canes, hearing aids, and artificial limbs.",
    eligibility: "Persons with benchmark disabilities of 40% or more having monthly family income not exceeding ₹22,500.",
    benefits: "100% free modern motorized tricycles, braille kits, hearing implants, wheel chairs, and customized prosthetic limbs.",
    required_documents: ["Disability Certificate (UDID Card)", "Income Certificate", "Aadhaar Card", "Passport Photo"],
    application_steps: "1. Register at ALIMCO distribution camp or visit alimco.in\n2. Medical assessment by district medical board\n3. Direct aid delivery.",
    official_url: "https://depwd.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Divyangjan", "Assistive Aids", "Free Equipment", "Social Justice"],
    is_subsidized: true
  }
];

export const DEMO_COMPLAINTS: Complaint[] = [
  {
    id: "cmp-001",
    ticket_number: "BS-2026-08492",
    title: "Deep Potholes and Submerged Pavement Near City Bus Terminal",
    description: "Several major potholes measuring over 1.5 feet deep have formed right outside the main city bus depot. Two two-wheelers skidded yesterday during rains. Urgent road resurfacing and asphalt patch required.",
    category_id: "cat-roads",
    category_name: "Roads & Public Infrastructure",
    subcategory: "Potholes & Road Resurfacing",
    state: "Telangana",
    district: "Hyderabad",
    location_address: "Opposite Bus Terminal Gate 3, MG Road",
    latitude: 17.3850,
    longitude: 78.4867,
    priority: "HIGH",
    priority_score: 72,
    status: "IN_PROGRESS",
    sla_hours: 48,
    created_at: new Date(Date.now() - 18 * 3600 * 1000).toISOString(),
    assigned_officer_name: "Rajesh Kumar",
    assigned_department_name: "Roads & Municipal Infrastructure",
    timeline: [
      { status: "SUBMITTED", timestamp: new Date(Date.now() - 18 * 3600 * 1000).toISOString(), remarks: "Grievance received and analyzed by AI priority engine." },
      { status: "ACKNOWLEDGED", timestamp: new Date(Date.now() - 16 * 3600 * 1000).toISOString(), remarks: "Municipal control room verified coordinates." },
      { status: "ASSIGNED", timestamp: new Date(Date.now() - 12 * 3600 * 1000).toISOString(), remarks: "Assigned to Ward Assistant Engineer Rajesh Kumar." },
      { status: "IN_PROGRESS", timestamp: new Date(Date.now() - 4 * 3600 * 1000).toISOString(), remarks: "Paving truck dispatched to location. Cold mix asphalt filling underway." }
    ]
  },
  {
    id: "cmp-002",
    ticket_number: "BS-2026-08411",
    title: "Drinking Water Pipeline Leakage Causing Slum Contamination",
    description: "Main drinking pipeline cracked next to storm drain. Muddy contaminated water is being received in residential taps across 40+ households.",
    category_id: "cat-water",
    category_name: "Water Supply & Drainage",
    subcategory: "Drinking Water Contamination",
    state: "Telangana",
    district: "Hyderabad",
    location_address: "Lane 4, Ambedkar Nagar Colony",
    latitude: 17.4012,
    longitude: 78.4521,
    priority: "CRITICAL",
    priority_score: 88,
    status: "FIELD_VERIFICATION",
    sla_hours: 24,
    created_at: new Date(Date.now() - 10 * 3600 * 1000).toISOString(),
    assigned_officer_name: "Srinivas Rao",
    assigned_department_name: "Water Supply & Sewerage Board",
    timeline: [
      { status: "SUBMITTED", timestamp: new Date(Date.now() - 10 * 3600 * 1000).toISOString(), remarks: "High hazard drinking water contamination flagged." },
      { status: "ASSIGNED", timestamp: new Date(Date.now() - 8 * 3600 * 1000).toISOString(), remarks: "Rapid response plumber team assigned." },
      { status: "FIELD_VERIFICATION", timestamp: new Date(Date.now() - 2 * 3600 * 1000).toISOString(), remarks: "Excavation completed. Crack isolated and PVC sleeve being fitted." }
    ]
  },
  {
    id: "cmp-003",
    ticket_number: "BS-2026-07920",
    title: "Sparking Low-Hanging Electrical Wire Near Primary School",
    description: "Storm winds caused 440V overhead distribution wire to sag within 6 feet of ground near government primary school boundary wall. High risk of electrocution.",
    category_id: "cat-elec",
    category_name: "Electricity & Power",
    subcategory: "Live Hanging Wires",
    state: "Telangana",
    district: "Hyderabad",
    location_address: "Government Primary School, Kukatpally",
    latitude: 17.4849,
    longitude: 78.4138,
    priority: "CRITICAL",
    priority_score: 95,
    status: "RESOLVED",
    sla_hours: 24,
    created_at: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
    assigned_officer_name: "V. Sharma",
    assigned_department_name: "State Electricity Distribution Corp",
    resolution_proof_url: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80",
    resolution_notes: "Wire tensioned, insulated spacer installed, and ground clearance restored to 18 feet. Safety audit verified.",
    timeline: [
      { status: "SUBMITTED", timestamp: new Date(Date.now() - 36 * 3600 * 1000).toISOString(), remarks: "Immediate safety hazard flagged." },
      { status: "ASSIGNED", timestamp: new Date(Date.now() - 35 * 3600 * 1000).toISOString(), remarks: "Emergency linesman team deployed." },
      { status: "IN_PROGRESS", timestamp: new Date(Date.now() - 32 * 3600 * 1000).toISOString(), remarks: "Feeder shut down for repair." },
      { status: "RESOLVED", timestamp: new Date(Date.now() - 28 * 3600 * 1000).toISOString(), remarks: "Wire re-tensioned and certified safe." }
    ],
    feedback: { rating: 5, comment: "Fixed in under 8 hours! Outstanding rapid action for school kids.", is_satisfied: true }
  },
  {
    id: "cmp-004",
    ticket_number: "BS-2026-08102",
    title: "Uncollected Municipal Solid Waste Pile Causing Severe Odor",
    description: "Community garbage bin has not been cleared for past 5 days. Dogs and cattle are scattering waste onto main street.",
    category_id: "cat-waste",
    category_name: "Waste Management & Cleanliness",
    subcategory: "Uncollected Garbage Dumps",
    state: "Telangana",
    district: "Hyderabad",
    location_address: "Opposite Rythu Bazar, Mehdipatnam",
    latitude: 17.3916,
    longitude: 78.4414,
    priority: "MEDIUM",
    priority_score: 48,
    status: "CLOSED",
    sla_hours: 48,
    created_at: new Date(Date.now() - 72 * 3600 * 1000).toISOString(),
    assigned_officer_name: "K. Mohan",
    assigned_department_name: "Sanitation & Solid Waste Wing",
    timeline: [
      { status: "SUBMITTED", timestamp: new Date(Date.now() - 72 * 3600 * 1000).toISOString(), remarks: "Grievance lodged." },
      { status: "IN_PROGRESS", timestamp: new Date(Date.now() - 50 * 3600 * 1000).toISOString(), remarks: "Compactor truck scheduled." },
      { status: "RESOLVED", timestamp: new Date(Date.now() - 30 * 3600 * 1000).toISOString(), remarks: "Waste cleared and bleaching powder sprayed." },
      { status: "CLOSED", timestamp: new Date(Date.now() - 10 * 3600 * 1000).toISOString(), remarks: "Citizen confirmed clean street." }
    ]
  },
  {
    id: "cmp-005",
    ticket_number: "BS-2026-08514",
    title: "Delayed Fertilizer Subsidy & Urea Stock Shortage at Local PACs",
    description: "Local Primary Agricultural Cooperative Society has turned away 50+ paddy farmers stating zero DAP and Urea stock during peak transplanting season.",
    category_id: "cat-agri",
    category_name: "Agriculture & Irrigation",
    subcategory: "Fertilizer Shortage",
    state: "Telangana",
    district: "Karimnagar",
    location_address: "PACS Center, Thimmapur Mandal",
    latitude: 18.3200,
    longitude: 79.1300,
    priority: "HIGH",
    priority_score: 68,
    status: "ACKNOWLEDGED",
    sla_hours: 72,
    created_at: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
    assigned_department_name: "Agriculture & Cooperation Department",
    timeline: [
      { status: "SUBMITTED", timestamp: new Date(Date.now() - 5 * 3600 * 1000).toISOString(), remarks: "Grievance received." },
      { status: "ACKNOWLEDGED", timestamp: new Date(Date.now() - 2 * 3600 * 1000).toISOString(), remarks: "District Agricultural Officer alerted for buffer stock dispatch." }
    ]
  },
  {
    id: "cmp-006",
    ticket_number: "BS-2026-08530",
    title: "Streetlights Non-Functional Across Entire Colony Stretch",
    description: "All 18 LED streetlights along Sector 9 main road are dark for the last week, creating severe safety concern for evening commuters and women walking home.",
    category_id: "cat-roads",
    category_name: "Roads & Public Infrastructure",
    subcategory: "Street Lighting",
    state: "Telangana",
    district: "Hyderabad",
    location_address: "Sector 9 Main Road, Dilsukhnagar",
    latitude: 17.3688,
    longitude: 78.5247,
    priority: "MEDIUM",
    priority_score: 55,
    status: "SUBMITTED",
    sla_hours: 72,
    created_at: new Date(Date.now() - 1 * 3600 * 1000).toISOString(),
    timeline: [
      { status: "SUBMITTED", timestamp: new Date(Date.now() - 1 * 3600 * 1000).toISOString(), remarks: "Lodged and awaiting officer triage." }
    ]
  },
  {
    id: "cmp-007",
    ticket_number: "BS-2026-08390",
    title: "Private Hospital Denying Ayushman Card for Emergency Inpatient",
    description: "Empaneled nursing home refused to honor Ayushman Bharat card and demanded ₹30,000 cash advance for urgent appendix surgery.",
    category_id: "cat-health",
    category_name: "Healthcare & Hospitals",
    subcategory: "PM-JAY Denial of Service",
    state: "Telangana",
    district: "Hyderabad",
    location_address: "Suraksha Hospital, Santosh Nagar",
    latitude: 17.3450,
    longitude: 78.5020,
    priority: "CRITICAL",
    priority_score: 92,
    status: "ASSIGNED",
    sla_hours: 24,
    created_at: new Date(Date.now() - 8 * 3600 * 1000).toISOString(),
    assigned_officer_name: "Dr. K. Anuradha",
    assigned_department_name: "District Health & NHA Grievance Wing",
    timeline: [
      { status: "SUBMITTED", timestamp: new Date(Date.now() - 8 * 3600 * 1000).toISOString(), remarks: "High severity healthcare violation flagged." },
      { status: "ASSIGNED", timestamp: new Date(Date.now() - 6 * 3600 * 1000).toISOString(), remarks: "District Nodal Medical Officer contacted hospital administration." }
    ]
  },
  {
    id: "cmp-008",
    ticket_number: "BS-2026-08120",
    title: "Commercial Encroachment on Pedestrian Footpath",
    description: "Shop owners have set up metal sheds and generators occupying the complete public walkway, forcing pedestrians to walk into oncoming vehicular traffic.",
    category_id: "cat-safety",
    category_name: "Public Safety & Law",
    subcategory: "Illegal Footpath Encroachment",
    state: "Telangana",
    district: "Hyderabad",
    location_address: "Near Metro Pillar 42, Ameerpet",
    latitude: 17.4375,
    longitude: 78.4482,
    priority: "LOW",
    priority_score: 32,
    status: "REJECTED",
    sla_hours: 120,
    created_at: new Date(Date.now() - 90 * 3600 * 1000).toISOString(),
    timeline: [
      { status: "SUBMITTED", timestamp: new Date(Date.now() - 90 * 3600 * 1000).toISOString(), remarks: "Complaint submitted." },
      { status: "REJECTED", timestamp: new Date(Date.now() - 80 * 3600 * 1000).toISOString(), remarks: "Premises has valid temporary vendor permit issued under PM SVANidhi festival clause." }
    ]
  }
];

export const DEMO_NOTIFICATIONS: Notification[] = [
  {
    id: "notif-1",
    title: "Grievance Status Updated: BS-2026-08492",
    message: "Officer Rajesh Kumar dispatched asphalt paving machinery for pothole repair on MG Road.",
    type: "COMPLAINT_UPDATE",
    is_read: false,
    created_at: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    action_url: "/complaints/cmp-001"
  },
  {
    id: "notif-2",
    title: "Crop Insurance Alert: PMFBY Cutoff Date",
    message: "Deadline for Rabi crop insurance registration under PMFBY closes in 5 days. Ensure e-KYC is complete.",
    type: "SCHEME_ALERT",
    is_read: false,
    created_at: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    action_url: "/services"
  },
  {
    id: "notif-3",
    title: "Critical Grievance Actioned: BS-2026-07920",
    message: "Live wire near Primary School has been safely re-tensioned and resolved. Please submit resolution feedback.",
    type: "COMPLAINT_UPDATE",
    is_read: true,
    created_at: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    action_url: "/complaints/cmp-003"
  },
  {
    id: "notif-4",
    title: "Viksit Bharat Innovation Challenge 2047",
    message: "BharatSetu AI citizen assistant now features native support for Telugu and Hindi speech queries.",
    type: "ANNOUNCEMENT",
    is_read: true,
    created_at: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
    action_url: "/assistant"
  },
  {
    id: "notif-5",
    title: "National Scholarship Portal: New Schemes Open",
    message: "Post-Matric scholarships for technical degree courses have opened on NSP for 2026-27.",
    type: "SCHEME_ALERT",
    is_read: false,
    created_at: new Date(Date.now() - 52 * 3600 * 1000).toISOString(),
    action_url: "/services"
  },
  {
    id: "notif-6",
    title: "Monsoon Preparedness Municipal Advisory",
    message: "Report any blocked storm drains or open manholes immediately for priority 24-hour desilting.",
    type: "ANNOUNCEMENT",
    is_read: true,
    created_at: new Date(Date.now() - 70 * 3600 * 1000).toISOString(),
    action_url: "/complaints/new"
  }
];

export const DEMO_IMPACT_METRICS: ImpactMetrics = {
  citizens_served: 148520,
  issues_reported: 48930,
  issues_resolved: 46210,
  services_discovered: 84200,
  avg_resolution_days: 2.8,
  average_resolution_hours: 36.8,
  sla_compliance_rate: 95.4,
  satisfaction_score: 4.82,
  user_satisfaction_percentage: 94.2,
  active_districts: 34,
  top_resolved_categories: [
    { category: "Roads & Infrastructure", count: 16420 },
    { category: "Water Supply & Drainage", count: 12150 },
    { category: "Electricity & Power", count: 8940 },
    { category: "Sanitation & Waste", count: 6210 },
    { category: "Agriculture Support", count: 3120 },
    { category: "Healthcare & Other", count: 2090 }
  ],
  prototype_notice: "Verified Prototype Data Hub for Hackathon Evaluation — Data simulated based on realistic Indian municipal demographics.",
  category_distribution: [
    { category: "Roads & Infrastructure", count: 16420, percentage: 33.6 },
    { category: "Water Supply & Drainage", count: 12150, percentage: 24.8 },
    { category: "Electricity & Power", count: 8940, percentage: 18.3 },
    { category: "Sanitation & Waste", count: 6210, percentage: 12.7 },
    { category: "Agriculture Support", count: 3120, percentage: 6.4 },
    { category: "Healthcare & Other", count: 2090, percentage: 4.2 }
  ],
  status_distribution: [
    { status: "RESOLVED", count: 42100, label: "Resolved & Closed" },
    { status: "IN_PROGRESS", count: 4110, label: "Actively in Progress" },
    { status: "FIELD_VERIFICATION", count: 1450, label: "Field Inspection" },
    { status: "ASSIGNED", count: 820, label: "Officer Assigned" },
    { status: "SUBMITTED", count: 450, label: "Freshly Lodged" }
  ],
  priority_distribution: [
    { priority: "CRITICAL", count: 7420, sla_hours: 24, compliance: 98.2 },
    { priority: "HIGH", count: 18910, sla_hours: 48, compliance: 96.1 },
    { priority: "MEDIUM", count: 16800, sla_hours: 72, compliance: 94.3 },
    { priority: "LOW", count: 5800, sla_hours: 120, compliance: 93.0 }
  ],
  monthly_trends: [
    { month: "Jan 2026", complaints: 4100, resolved: 3890 },
    { month: "Feb 2026", complaints: 4450, resolved: 4200 },
    { month: "Mar 2026", complaints: 5120, resolved: 4880 },
    { month: "Apr 2026", complaints: 5400, resolved: 5150 },
    { month: "May 2026", complaints: 5900, resolved: 5620 },
    { month: "Jun 2026", complaints: 6300, resolved: 5980 },
    { month: "Jul 2026", complaints: 6850, resolved: 6510 },
    { month: "Aug 2026", complaints: 7120, resolved: 6840 },
    { month: "Sep 2026", complaints: 7690, resolved: 7140 }
  ],
  department_performance: [
    { department: "Electricity & Power Distribution", resolved_pct: 98.4, avg_hours: 18.2, total: 8940 },
    { department: "Water Supply & Sewerage Board", resolved_pct: 96.2, avg_hours: 26.5, total: 12150 },
    { department: "Roads & Municipal Infrastructure", resolved_pct: 93.8, avg_hours: 41.0, total: 16420 },
    { department: "Sanitation & Solid Waste Management", resolved_pct: 95.1, avg_hours: 32.4, total: 6210 },
    { department: "Agriculture & Farmers Welfare Wing", resolved_pct: 94.0, avg_hours: 46.1, total: 3120 }
  ]
};

// Client-side local storage persistence for user-created complaints during demo mode
const LOCAL_STORAGE_KEY = "bharatsetu_user_complaints";

export function getLocalComplaints(): Complaint[] {
  if (typeof window === "undefined") return DEMO_COMPLAINTS;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(DEMO_COMPLAINTS));
      return DEMO_COMPLAINTS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEMO_COMPLAINTS;
  } catch {
    return DEMO_COMPLAINTS;
  }
}

export function saveLocalComplaint(newComplaint: Complaint): Complaint[] {
  if (typeof window === "undefined") return [newComplaint, ...DEMO_COMPLAINTS];
  try {
    const current = getLocalComplaints();
    const updated = [newComplaint, ...current.filter((c) => c.id !== newComplaint.id)];
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [newComplaint, ...DEMO_COMPLAINTS];
  }
}

export function updateLocalComplaintStatus(
  id: string,
  newStatus: string,
  remarks?: string,
  resolutionProofUrl?: string
): Complaint | null {
  if (typeof window === "undefined") return null;
  try {
    const current = getLocalComplaints();
    const targetIndex = current.findIndex((c) => c.id === id || c.ticket_number === id);
    if (targetIndex === -1) return null;

    const target = current[targetIndex];
    const updated: Complaint = {
      ...target,
      status: newStatus as any,
      resolution_proof_url: resolutionProofUrl || target.resolution_proof_url,
      resolution_notes: remarks || target.resolution_notes,
      timeline: [
        ...(target.timeline || []),
        {
          status: newStatus,
          timestamp: new Date().toISOString(),
          remarks: remarks || `Status transitioned to ${newStatus}`
        }
      ]
    };
    current[targetIndex] = updated;
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(current));
    return updated;
  } catch {
    return null;
  }
}
