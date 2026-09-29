/**
 * BharatSetu AI — High-Fidelity Verified Civic Dataset
 * Phase 16 & PS-15 Viksit Bharat 2047 Challenge
 * 
 * Contains:
 * 1. 32+ Authentic Indian Government Schemes with official links and current parameters
 * 2. Deterministic Seed Grievance Tickets (BS-1001, BS-1002, BS-1003, BS-1004, BS-1005)
 * 3. Categorized Emergency & Health Helplines (National vs State-specific)
 * 4. Transparent Simulation Metrics for Impact & Officer Dashboards
 * Explicitly labeled as DEMO / PROTOTYPE DATA for evaluation.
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
  { id: "cat-waste", name: "Waste Management & Cleanliness", slug: "waste-management", description: "Garbage collection, illegal dumping, road sweeping, plastic waste", default_sla_hours: 48 },
  { id: "cat-drainage", name: "Drainage & Sewage", slug: "drainage", description: "Clogged stormwater drains, sewage backflow, open manhole covers", default_sla_hours: 24 },
  { id: "cat-safety", name: "Public Safety & Law", slug: "public-safety", description: "Unlit dark stretches, illegal encroachments, public nuisance, woman safety", default_sla_hours: 24 },
  { id: "cat-sanit", name: "Sanitation & Public Health", slug: "sanitation", description: "Public toilet maintenance, pest control, open defecation prevention", default_sla_hours: 48 },
  { id: "cat-agri", name: "Agriculture & Irrigation", slug: "agriculture", description: "Canal water disputes, fertilizer shortages, mandi irregularities, crop damage", default_sla_hours: 72 },
  { id: "cat-health", name: "Healthcare & Hospitals", slug: "healthcare", description: "PHC staff absence, medicine shortages, ambulance delays, PM-JAY claim issues", default_sla_hours: 48 },
  { id: "cat-edu", name: "Education & Schools", slug: "education", description: "Government school infrastructure, mid-day meals, scholarship delivery", default_sla_hours: 72 },
  { id: "cat-env", name: "Environment & Green Cover", slug: "environment", description: "Illegal tree cutting, industrial smoke pollution, water body dumping", default_sla_hours: 72 },
  { id: "cat-other", name: "Other Civic Matters", slug: "other", description: "General public administrative grievances and inquiries", default_sla_hours: 120 }
];

export const DEMO_SCHEMES: Scheme[] = [
  // 1. Agriculture
  {
    id: "sch-pmkisan",
    name: "PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)",
    category: "Agriculture",
    department: "Ministry of Agriculture and Farmers Welfare",
    description: "Direct income support of ₹6,000 per year in three equal installments of ₹2,000 to all landholding farmer families across India via DBT.",
    eligibility: "All landholding farmer families with cultivable landholding in their names. Subject to standard statutory exclusion criteria for high income and institutional landholders.",
    benefits: "Direct financial benefit of ₹6,000/year credited straight to Aadhaar-linked bank accounts in three four-monthly installments.",
    required_documents: ["Aadhaar Card", "Land Ownership Record (Khata/Patta)", "Bank Account Passbook", "Active Mobile Number"],
    application_steps: "1. Visit pmkisan.gov.in or visit nearest CSC\n2. Click New Farmer Registration\n3. Enter Aadhaar and land details\n4. Complete biometric e-KYC.",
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
    description: "Comprehensive crop insurance cover against non-preventable natural risks from pre-sowing to post-harvest at uniform low premiums (1.5% Rabi, 2% Kharif).",
    eligibility: "All farmers growing notified crops in notified areas including tenant farmers and sharecroppers.",
    benefits: "Full sum insured compensation for prevented sowing, localized calamities, mid-season adversity, and post-harvest losses.",
    required_documents: ["Land Possession Certificate", "Sowing Declaration", "Aadhaar Card", "Bank Passbook"],
    application_steps: "1. Apply via National Crop Insurance Portal or nearest bank branch\n2. Submit crop sowing details within cutoff dates\n3. Pay subsidized premium.",
    official_url: "https://pmfby.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Insurance", "Crop Damage", "Disaster Relief", "Agriculture"],
    is_subsidized: true
  },
  {
    id: "sch-soil-health",
    name: "Soil Health Card Scheme",
    category: "Agriculture",
    department: "Ministry of Agriculture and Farmers Welfare",
    description: "Periodic soil testing issuing personalized crop-wise nutrient and fertilizer dosage recommendations to improve farm productivity and reduce chemical costs.",
    eligibility: "All farmers owning or cultivating agricultural land across all states and UTs in India.",
    benefits: "Customized report on 12 vital soil parameters (NPK, micronutrients, pH, EC, organic carbon) with exact fertilizer dosage advisories.",
    required_documents: ["Soil Sample", "Land Survey Number", "Farmer Aadhaar Card"],
    application_steps: "1. Contact local Agricultural Extension Officer or Krishi Vigyan Kendra\n2. Provide soil core sample\n3. Download card from soilhealth.dac.gov.in.",
    official_url: "https://soilhealth.dac.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Soil Health", "Agriculture Advisory", "Fertilizer Optimization", "Crop Yield"],
    is_subsidized: true
  },
  {
    id: "sch-kcc",
    name: "Kisan Credit Card (KCC Loan Scheme)",
    category: "Agriculture",
    department: "Department of Agriculture & NABARD",
    description: "Timely and hassle-free institutional short-term credit for crop cultivation, post-harvest expenses, and animal husbandry at a subsidized 4% effective interest rate.",
    eligibility: "Individual/joint farmers, tenant farmers, oral lessees, sharecroppers, and SHGs of farmers.",
    benefits: "Revolving cash credit up to ₹3 Lakhs without collateral requirement up to ₹1.6 Lakhs, with 3% prompt repayment interest subvention.",
    required_documents: ["Application Form", "Land Record Documents", "Identity & Address Proof", "Passport Photo"],
    application_steps: "1. Download form from bank website or visit cooperative/commercial bank\n2. Submit land sowing details\n3. KCC Smart Card issued.",
    official_url: "https://www.myscheme.gov.in/schemes/kcc",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Credit", "Subsidized Loan", "Farmers", "NABARD"],
    is_subsidized: true
  },
  {
    id: "sch-enam",
    name: "e-NAM (National Agriculture Market)",
    category: "Agriculture",
    department: "Small Farmers Agribusiness Consortium (SFAC)",
    description: "Pan-India electronic trading portal networking physical APMC mandis to create a unified national market for agricultural commodities with transparent price discovery.",
    eligibility: "All farmers, Farmer Producer Organizations (FPOs), traders, and commission agents.",
    benefits: "Direct access to competitive online bidding across 1,300+ mandis, assaying quality certification, and direct bank account payment.",
    required_documents: ["Farmer Registration Details", "Bank Account Details", "Mandi Gate Entry Receipt"],
    application_steps: "1. Register on enam.gov.in or via mobile app\n2. Bring produce to registered e-NAM mandi\n3. Lot sampled, assayed, and bid online.",
    official_url: "https://enam.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Online Mandi", "Commodity Trading", "Farmers", "Fair Prices"],
    is_subsidized: false
  },
  {
    id: "sch-pmksy",
    name: "PMKSY - Per Drop More Crop (Micro Irrigation)",
    category: "Agriculture",
    department: "Department of Agriculture and Farmers Welfare",
    description: "Subsidies up to 55% for small/marginal farmers for installing precision drip and sprinkler irrigation systems to maximize water use efficiency.",
    eligibility: "All farmers with cultivable land holding and an assured irrigation water source.",
    benefits: "Financial assistance covering 45% to 55% of the capital cost of drip/sprinkler system installation.",
    required_documents: ["Land Ownership Records", "Water Source Certificate", "Aadhaar Card", "Bank Passbook"],
    application_steps: "1. Apply on state horticulture/agriculture portal\n2. Field inspection by horticulture officer\n3. Installation by empanelled agency.",
    official_url: "https://pmksy.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Micro Irrigation", "Drip Irrigation", "Water Conservation", "Farmer Subsidy"],
    is_subsidized: true
  },
  {
    id: "sch-pkvy",
    name: "Paramparagat Krishi Vikas Yojana (Organic Farming)",
    category: "Agriculture",
    department: "Ministry of Agriculture and Farmers Welfare",
    description: "Cluster-based promotion of chemical-free organic farming with PGS-India certification, input subsidies, and direct marketing linkages.",
    eligibility: "Farmer groups forming a cluster of minimum 20 hectares (50 farmers).",
    benefits: "₹50,000 per hectare assistance over 3 years, with ₹31,000 provided directly for organic inputs (seeds, bio-fertilizers, vermicompost).",
    required_documents: ["Cluster Registration Form", "Land Survey Records", "Bank Passbook", "Aadhaar of Members"],
    application_steps: "1. Form farmer cluster through local District Agriculture Officer\n2. Enroll in PGS-India portal\n3. Transition land to certified organic.",
    official_url: "https://pgsindia-ncof.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Organic Farming", "Cluster Farming", "Zero Chemical", "Farmer Grants"],
    is_subsidized: true
  },

  // 2. Healthcare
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
    id: "sch-pmbjp",
    name: "PMBJP (Pradhan Mantri Bharatiya Janaushadhi Pariyojana)",
    category: "Healthcare",
    department: "Pharmaceuticals & Medical Devices Bureau of India (PMBI)",
    description: "Providing quality generic medicines at 50% to 80% average savings compared to branded market alternatives through 10,000+ dedicated Kendras.",
    eligibility: "Open to all Indian citizens without any income ceiling or ration card restriction.",
    benefits: "Availability of 1,965+ generic medicines and 293 surgical equipments of WHO-GMP certified standards at affordable prices (50% to 80% cheaper).",
    required_documents: ["Doctor Prescription (for Rx medicines)", "No documents required for OTC items"],
    application_steps: "1. Locate nearest Kendra via janaushadhi.gov.in or Jan Aushadhi Sugam app\n2. Present prescription\n3. Purchase medicines.",
    official_url: "https://janaushadhi.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Generic Medicines", "Affordable Healthcare", "Prescriptions", "Open to All"],
    is_subsidized: true
  },
  {
    id: "sch-esanjeevani",
    name: "eSanjeevani National Telemedicine Service",
    category: "Healthcare",
    department: "Ministry of Health and Family Welfare",
    description: "Free government teleconsultation connecting citizens directly with registered MBBS doctors and medical specialists via video call from home.",
    eligibility: "Open to all Indian citizens across rural and urban locations.",
    benefits: "Free online doctor consultation, instant digital prescription, and specialist referral without travelling to tertiary hospitals.",
    required_documents: ["Active Mobile Number", "Patient Details", "Past Medical Records (optional)"],
    application_steps: "1. Visit esanjeevani.mohfw.gov.in or download eSanjeevani app\n2. Verify mobile OTP and enter symptoms\n3. Wait in digital clinic queue for video call.",
    official_url: "https://esanjeevani.mohfw.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Telemedicine", "Free Doctor Consultation", "Digital Health", "MoHFW"],
    is_subsidized: true
  },
  {
    id: "sch-indradhanush",
    name: "Mission Indradhanush (Universal Immunization)",
    category: "Healthcare",
    department: "Ministry of Health and Family Welfare",
    description: "Universal immunization coverage protecting children up to 2 years and pregnant women against 12 life-threatening vaccine-preventable diseases.",
    eligibility: "All infants, children aged 0-2 years, and pregnant mothers regardless of socio-economic status.",
    benefits: "Free vaccines for Polio, Measles-Rubella, Hepatitis B, Tetanus, Rotavirus, Pneumococcal (PCV), and DPT administered at Anganwadis and PHCs.",
    required_documents: ["Mother and Child Protection (MCP) Card", "Aadhaar Card (optional)"],
    application_steps: "1. Visit nearest Anganwadi centre, Primary Health Centre (PHC), or Community Health Centre\n2. Review vaccination schedule with ANM nurse.",
    official_url: "https://nhm.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Immunization", "Child Health", "Maternal Health", "Free Vaccines"],
    is_subsidized: true
  },

  // 3. Education & Skill
  {
    id: "sch-pmposhan",
    name: "PM POSHAN Shakti Nirman (Mid-Day Meal Scheme)",
    category: "Education",
    department: "Department of School Education & Literacy",
    description: "Nutritious hot cooked meals provided every school day to students in government and government-aided primary and upper primary classes.",
    eligibility: "All children enrolled in Classes 1 through 8 in government and government-aided schools across India.",
    benefits: "Daily wholesome meal providing minimum 450 calories and 12g protein (Primary) and 700 calories and 20g protein (Upper Primary) to combat malnutrition.",
    required_documents: ["School Enrollment Confirmation"],
    application_steps: "1. Automatic benefit upon admission into any government or government-aided school\n2. Managed directly by school administration.",
    official_url: "https://pmposhan.education.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Nutrition", "Mid Day Meal", "School Students", "Child Development"],
    is_subsidized: true
  },
  {
    id: "sch-nsp",
    name: "National Scholarship Portal (NSP Post-Matric & Merit Schemes)",
    category: "Education",
    department: "Ministry of Education & Social Justice",
    description: "One-stop digital platform for central and state scholarship disbursements for pre-matric, post-matric, higher education, and merit students.",
    eligibility: "Students enrolled in recognized schools, colleges, or universities meeting family income criteria (typically below ₹2.5 Lakhs).",
    benefits: "Tuition fee waiver, maintenance allowances of up to ₹1,200/month, book grants, and full course reimbursement directly through DBT.",
    required_documents: ["Previous Marksheet", "Income Certificate", "Caste Certificate (if applicable)", "Bank Passbook", "Aadhaar Card"],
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
    id: "sch-nmmss",
    name: "National Means-cum-Merit Scholarship Scheme (NMMSS)",
    category: "Education",
    department: "Department of School Education & Literacy",
    description: "Merit scholarships of ₹12,000 per year awarded to meritorious students from economically weaker sections to arrest dropout rates at class 8.",
    eligibility: "Students who scored at least 55% in Class 7 and whose parental annual income does not exceed ₹3,50,000 from all sources.",
    benefits: "₹12,000/year (₹1,000/month) credited directly to student bank accounts from Class 9 through Class 12.",
    required_documents: ["Class 7 Marksheet", "Income Certificate", "Caste Certificate", "Bank Account Passbook", "Aadhaar Card"],
    application_steps: "1. Appear for State-level Selection Test in Class 8\n2. Apply on scholarships.gov.in after qualifying\n3. Verified by school principal.",
    official_url: "https://scholarships.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Merit Scholarship", "Secondary School", "Dropout Prevention", "DBT"],
    is_subsidized: true
  },
  {
    id: "sch-pm-yasasvi",
    name: "PM-YASASVI Scholarship for OBC, EBC and DNT Students",
    category: "Education",
    department: "Ministry of Social Justice and Empowerment",
    description: "Top-class school education scholarships up to ₹1,25,000 per year for students belonging to OBC, Economically Backward, and De-notified Tribes.",
    eligibility: "Students studying in Classes 9 or 11 in designated Top-Class schools with parental income under ₹2.5 Lakhs/year.",
    benefits: "Up to ₹75,000 per year for Class 9-10 and up to ₹1,25,000 per year for Class 11-12 covering tuition and residential school fees.",
    required_documents: ["Income Certificate", "OBC/EBC/DNT Category Certificate", "Aadhaar Card", "School Bonafide Certificate"],
    application_steps: "1. Apply through scholarships.gov.in or YASASVI portal\n2. School level verification\n3. Direct bank disbursement.",
    official_url: "https://yet.nta.ac.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["OBC Scholarship", "Top Class Education", "Social Justice", "Students"],
    is_subsidized: true
  },
  {
    id: "sch-pragati",
    name: "AICTE Pragati Scholarship Scheme for Girls",
    category: "Education",
    department: "All India Council for Technical Education (AICTE)",
    description: "Empowerment scholarship providing ₹50,000 per annum to girl students pursuing technical diploma or degree courses in AICTE-approved institutions.",
    eligibility: "Female students admitted to 1st year of technical degree/diploma programs with annual family income less than ₹8 Lakhs (max 2 girls per family).",
    benefits: "₹50,000 per annum for every year of study towards college fees, books, equipment, laptops, and living expenses.",
    required_documents: ["Admission Allotment Letter", "Income Certificate", "10th/12th Marksheet", "Aadhaar Card", "Bank Passbook"],
    application_steps: "1. Apply on National Scholarship Portal\n2. Submit institute verification documents\n3. Disbursed directly via DBT.",
    official_url: "https://www.aicte-pragati-saksham-gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Girl Child", "Technical Education", "Engineering", "AICTE Scholarship"],
    is_subsidized: true
  },

  // 4. Financial Inclusion & MSME
  {
    id: "sch-mudra",
    name: "PM MUDRA Yojana (Micro Units Development & Refinance Agency)",
    category: "Financial Inclusion",
    department: "Ministry of Finance",
    description: "Collateral-free enterprise loans up to ₹20 Lakhs across four categories: Shishu (up to ₹50K), Kishore (₹50K–₹5L), Tarun (₹5L–₹10L), and Tarun Plus (₹10L–₹20L).",
    eligibility: "Non-corporate, non-farm small and micro enterprises, manufacturing units, shopkeepers, fruit/vegetable vendors, artisans, and service providers.",
    benefits: "No collateral required, competitive interest rates, flexible repayment periods up to 5 years, and loan amounts up to ₹20 Lakhs.",
    required_documents: ["Identity & Address Proof", "Business Registration / Udyam Certificate", "Past 6 Months Bank Statement", "Project Quotation"],
    application_steps: "1. Apply via udyamimitra.in portal or visit commercial banks/NBFCs\n2. Submit project report\n3. Sanction within statutory timeline.",
    official_url: "https://www.mudra.org.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["MSME", "Business Loan", "Zero Collateral", "Entrepreneurship", "Up to ₹20 Lakh"],
    is_subsidized: true
  },
  {
    id: "sch-pmsvanidhi",
    name: "PM SVANidhi (Street Vendor's AtmaNirbhar Nidhi)",
    category: "Financial Inclusion",
    department: "Ministry of Housing & Urban Affairs",
    description: "Collateral-free working capital micro-credit for urban street vendors with 7% interest subsidy and cashback incentives up to ₹1,200/year on digital transactions.",
    eligibility: "Street vendors and hawkers engaged in vending in urban areas holding a municipal Vending Certificate, ID card, or Letter of Recommendation (LOR).",
    benefits: "Structured in three tranches: First tranche: ₹15,000; Second tranche: ₹25,000; Third tranche: ₹50,000 on timely repayment with 7% interest subsidy.",
    required_documents: ["Vending Certificate / Letter of Recommendation (LOR)", "Aadhaar Card", "Bank Account Passbook"],
    application_steps: "1. Check eligibility on pmsvanidhi.mohua.gov.in\n2. Apply online or through nearest Common Service Centre (CSC)\n3. Disbursed directly into bank account.",
    official_url: "https://pmsvanidhi.mohua.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Street Vendors", "Working Capital", "Cashback", "Interest Subsidy", "₹15K-₹50K"],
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
    id: "sch-apy",
    name: "Atal Pension Yojana (APY - Guaranteed Social Security)",
    category: "Financial Inclusion",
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
    id: "sch-pmjjby",
    name: "Pradhan Mantri Jeevan Jyoti Bima Yojana (PMJJBY)",
    category: "Financial Inclusion",
    department: "Department of Financial Services, Ministry of Finance",
    description: "Ultra-affordable term life insurance scheme providing ₹2 Lakh life insurance cover for death due to any reason at a premium of ₹436 per year.",
    eligibility: "Bank account holders aged between 18 and 50 years who give consent to join/enable auto-debit.",
    benefits: "₹2,00,000 death benefit paid to the registered nominee in case of death of the insured member due to any cause.",
    required_documents: ["Aadhaar Card", "Bank Account with Auto-Debit", "Nominee Details"],
    application_steps: "1. Log into net banking or visit bank branch\n2. Enable PMJJBY auto-debit consent\n3. Policy issued instantly.",
    official_url: "https://financialservices.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Life Insurance", "Term Plan", "₹2 Lakh Cover", "Financial Security"],
    is_subsidized: true
  },
  {
    id: "sch-pmsby",
    name: "Pradhan Mantri Suraksha Bima Yojana (PMSBY)",
    category: "Financial Inclusion",
    department: "Department of Financial Services, Ministry of Finance",
    description: "World's most affordable accident insurance policy offering ₹2 Lakh accidental death and disability coverage for just ₹20 per year.",
    eligibility: "Bank account holders aged between 18 and 70 years with an active savings account.",
    benefits: "₹2,00,000 for accidental death or permanent total disability; ₹1,00,000 for permanent partial disability for an annual premium of ₹20.",
    required_documents: ["Aadhaar Card", "Bank Savings Account", "Nominee Details"],
    application_steps: "1. Submit auto-debit mandate via internet banking or bank branch\n2. Account debited annually in May.",
    official_url: "https://financialservices.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Accident Insurance", "Micro Insurance", "Affordable", "₹20 Premium"],
    is_subsidized: true
  },
  {
    id: "sch-standup",
    name: "Stand-Up India Scheme (SC, ST and Women Entrepreneurs)",
    category: "Financial Inclusion",
    department: "Department of Financial Services",
    description: "Bank loans between ₹10 Lakhs and ₹1 Crore to at least one SC/ST borrower and at least one woman borrower per bank branch for greenfield enterprises.",
    eligibility: "SC/ST and/or women entrepreneurs above 18 years of age setting up a new manufacturing, services, agri-allied, or trading enterprise.",
    benefits: "Composite loan (term loan + working capital) covering up to 85% of project cost between ₹10 Lakhs and ₹1 Crore at lowest applicable interest rate.",
    required_documents: ["Project Report", "Caste Certificate (if SC/ST)", "Identity & Address Proof", "Business Entity Documents"],
    application_steps: "1. Register on standupmitra.in portal\n2. Connect with handholding agencies or apply directly to preferred bank.",
    official_url: "https://www.standupmitra.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Women Entrepreneurs", "SC/ST Loans", "Greenfield Business", "High Value Credit"],
    is_subsidized: true
  },

  // 5. Energy, Housing & Infrastructure
  {
    id: "sch-pmsuryaghar",
    name: "PM Surya Ghar: Muft Bijli Yojana (Rooftop Solar)",
    category: "Sustainability",
    department: "Ministry of New and Renewable Energy",
    description: "National rooftop solar scheme providing up to 300 units of free solar electricity monthly to 1 crore households with direct capital subsidies up to ₹78,000.",
    eligibility: "Indian residential households with a suitable rooftop and an active grid electricity connection in their name.",
    benefits: "Direct central capital subsidy: ₹33,000 for 1 kW, ₹66,000 for 2 kW, and ₹78,000 for 3 kW+ systems, saving up to ₹15,000+ per year on electricity bills.",
    required_documents: ["Electricity Bill (last 6 months)", "Aadhaar Card", "Rooftop Photograph", "Bank Account Passbook"],
    application_steps: "1. Register on pmsuryaghar.gov.in with electricity consumer number\n2. Select registered vendor\n3. Net-meter inspection\n4. Direct subsidy transfer.",
    official_url: "https://pmsuryaghar.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Solar Power", "Free Electricity", "Clean Energy", "Subsidy up to ₹78K"],
    is_subsidized: true
  },
  {
    id: "sch-pmay",
    name: "Pradhan Mantri Awas Yojana (PMAY-Urban & Gramin)",
    category: "Housing",
    department: "Ministry of Housing and Urban Affairs",
    description: "Housing for All initiative providing pucca homes with basic amenities (water, electricity, toilet) to all eligible rural and urban homeless families.",
    eligibility: "Economically Weaker Section (EWS), Low Income Group (LIG), and rural families without a pucca house registered in SECC database.",
    benefits: "Direct financial assistance of ₹1.2 Lakh to ₹1.3 Lakhs in rural areas or interest subsidy up to ₹2.67 Lakhs on home loans in urban areas.",
    required_documents: ["Aadhaar Card", "Income Certificate", "Land Documents / Patta", "Bank Details"],
    application_steps: "1. Contact local Gram Panchayat or visit pmaymis.gov.in\n2. Submit household survey details\n3. Geo-tagging verification by engineer.",
    official_url: "https://pmaymis.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Housing", "Pucca Home", "Subsidized Loan", "Rural & Urban"],
    is_subsidized: true
  },
  {
    id: "sch-pmuy",
    name: "Pradhan Mantri Ujjwala Yojana 2.0 (Free LPG Connection)",
    category: "Sustainability",
    department: "Ministry of Petroleum and Natural Gas",
    description: "Deposit-free LPG connection along with free first refill and stove to adult women from poor households to eliminate indoor smoke pollution.",
    eligibility: "Adult woman belonging to poor households (SC/ST, PMAY, Antyodaya, Forest Dwellers, Most Backward Classes) without existing LPG connection.",
    benefits: "Free LPG cylinder, regulator, safety hose, domestic gas passbook, free first refill, and ongoing targeted subsidy of ₹300 per cylinder.",
    required_documents: ["Aadhaar of Applicant & Family Members", "Ration Card", "Bank Account Passbook"],
    application_steps: "1. Apply via pmuy.gov.in or nearest Indane/Bharatgas/HP gas distributor\n2. Complete biometric e-KYC\n3. Connection delivered to home.",
    official_url: "https://www.pmuy.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Clean Cooking", "LPG Cylinder", "Women Empowerment", "Subsidy"],
    is_subsidized: true
  },
  {
    id: "sch-jaljeevan",
    name: "Jal Jeevan Mission (Har Ghar Jal - Piped Tap Water)",
    category: "Sustainability",
    department: "Department of Drinking Water and Sanitation",
    description: "Universal provision of clean, potable drinking tap water at 55 litres per capita per day to every rural household across India.",
    eligibility: "All rural households, village schools, Anganwadi centres, and community wellness clinics.",
    benefits: "Safe treated drinking water delivered directly through functional household tap connections (FHTC) with regular water quality monitoring.",
    required_documents: ["Village Household Address Proof", "Village Panchayat Enrollment"],
    application_steps: "1. Implemented community-wide through Village Water and Sanitation Committees (VWSC)\n2. Track status on ejalshakti.gov.in.",
    official_url: "https://jaljeevanmission.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Drinking Water", "Piped Water", "Rural Health", "Infrastructure"],
    is_subsidized: true
  },
  {
    id: "sch-swachhbharat",
    name: "Swachh Bharat Mission (Grameen & Urban Toilet Assistance)",
    category: "Sustainability",
    department: "Ministry of Jal Shakti & MoHUA",
    description: "Individual household toilet construction incentive of ₹12,000 to eliminate open defecation and ensure 100% solid and liquid waste management.",
    eligibility: "Households without an existing toilet belonging to BPL, SC/ST, small/marginal farmers, or female-headed households.",
    benefits: "₹12,000 direct cash assistance disbursed to bank account in installments upon construction and geo-tagged verification.",
    required_documents: ["Aadhaar Card", "Bank Account Passbook", "Photograph of Applicant with Constructed Toilet"],
    application_steps: "1. Apply online via sbm.gov.in or through Gram Panchayat secretary\n2. Upload geo-tagged photo\n3. DBT credit.",
    official_url: "https://swachhbharatmission.ddws.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Sanitation", "Toilet Subsidy", "Clean India", "Public Health"],
    is_subsidized: true
  },

  // 6. Livelihoods & Social Welfare
  {
    id: "sch-vishwakarma",
    name: "PM Vishwakarma Yojana (Traditional Artisans & Craftsmen)",
    category: "Employment",
    department: "Ministry of Micro, Small & Medium Enterprises",
    description: "End-to-end holistic support for traditional artisans across 18 trades including basic & advanced skill training, ₹15,000 modern toolkit incentive, and collateral-free loans up to ₹3 Lakhs at 5% interest.",
    eligibility: "Artisans engaged in one of 18 trades (carpenter, blacksmith, potter, tailor, cobbler, mason, sculptor, etc.) aged 18+.",
    benefits: "PM Vishwakarma Certificate & ID, ₹500/day training stipend, ₹15,000 toolkit grant, and enterprise credit up to ₹3 Lakhs at 5% interest.",
    required_documents: ["Aadhaar Card", "Trade Verification Document", "Bank Passbook", "Active Mobile Number"],
    application_steps: "1. Register at nearest Common Service Centre (CSC) with trade proof\n2. Three-step verification (Gram Panchayat/ULB, District, Ministry)\n3. Training & loan sanction.",
    official_url: "https://pmvishwakarma.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Artisans", "Skill Training", "Toolkit Grant", "Subsidized Loan", "MSME"],
    is_subsidized: true
  },
  {
    id: "sch-daynrlm",
    name: "DAY-NRLM (Deendayal Antyodaya Yojana - National Rural Livelihoods)",
    category: "Employment",
    department: "Ministry of Rural Development",
    description: "Poverty alleviation through building strong community institutions of rural poor women into Self-Help Groups (SHGs) with collateral-free credit linkages.",
    eligibility: "Rural women from vulnerable households organized into affinity-based Self-Help Groups.",
    benefits: "Revolving Fund of ₹15,000, Community Investment Fund (CIF), and bank credit at subsidized 7% interest rate with 3% prompt repayment subvention.",
    required_documents: ["SHG Resolution Form", "Members Aadhaar Details", "Group Bank Account"],
    application_steps: "1. Contact local Block Mission Management Unit (BMMU) or Village Organization\n2. Form 10-15 member group\n3. Access bank linkage.",
    official_url: "https://nrlm.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Women SHG", "Microcredit", "Rural Livelihood", "Poverty Alleviation"],
    is_subsidized: true
  },
  {
    id: "sch-nsap",
    name: "NSAP (National Social Assistance Programme - Pensions)",
    category: "Senior Citizens",
    department: "Ministry of Rural Development",
    description: "Direct social security monthly pensions for poor elderly citizens (IGNOAPS), widows (IGNWPS), and persons with severe disabilities (IGNDPS).",
    eligibility: "BPL citizens aged 60+ for old age pension, BPL widows aged 40+, and BPL persons aged 18+ with 80%+ disability.",
    benefits: "Monthly pension of ₹1,000 to ₹3,000 (supplemented by state government contributions) credited straight into bank/post office accounts.",
    required_documents: ["BPL Card / Income Certificate", "Age Proof / Disability Certificate (UDID)", "Aadhaar Card", "Bank Account Details"],
    application_steps: "1. Apply via local Panchayat / Municipal office or nsap.nic.in\n2. Verification by Revenue Inspector\n3. Monthly DBT disbursal.",
    official_url: "https://nsap.nic.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Old Age Pension", "Widow Pension", "Disability Pension", "Social Security"],
    is_subsidized: true
  },
  {
    id: "sch-sukanya",
    name: "Sukanya Samriddhi Yojana (Beti Bachao Beti Padhao)",
    category: "Women & Child",
    department: "Department of Posts & Ministry of Finance",
    description: "Highest sovereign interest savings scheme dedicated to the education and marriage empowerment of the girl child with triple tax exemption (EEE).",
    eligibility: "Parents or legal guardians of a girl child from her birth until she reaches 10 years of age (maximum 2 girl children per family).",
    benefits: "High government savings interest rate (8.2%+ per annum), triple tax exemption under Section 80C, and guaranteed sovereign maturity value.",
    required_documents: ["Girl Child Birth Certificate", "Guardian Identity & Address Proof", "Passport Photo"],
    application_steps: "1. Visit nearest Post Office or authorized commercial bank\n2. Submit account opening form with deposit (minimum ₹250)\n3. Passbook issued.",
    official_url: "https://www.indiapost.gov.in",
    state: "All India Coverage",
    last_verified: "Verified Sep 2026",
    tags: ["Girl Child", "High Interest", "Tax Free", "Education Savings"],
    is_subsidized: true
  }
];

// Seed Complaints with deterministic tickets BS-1001 through BS-1005 (Priority 16)
export const DEMO_COMPLAINTS: Complaint[] = [
  {
    id: "cmp-1001",
    ticket_number: "BS-1001",
    title: "Deep Open Manhole Near Primary School Boundary Wall",
    description: "A heavy cast iron manhole cover was displaced and cracked during road construction. It is located 10 metres from the Government Primary School entrance gate. Deep 8-foot drop posing severe fatal hazard to school children and commuters.",
    category_id: "cat-drainage",
    category_name: "Drainage & Sewage",
    subcategory: "Open Manhole / Chamber",
    state: "Telangana",
    district: "Hyderabad",
    location_address: "Opposite Gate 1, Govt Primary School, Ward 12, Jubilee Hills",
    latitude: 17.4325,
    longitude: 78.4072,
    priority: "CRITICAL",
    priority_score: 92,
    status: "IN_PROGRESS",
    sla_hours: 24,
    created_at: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
    assigned_officer_name: "Rajesh Kumar (Nodal Engineer)",
    assigned_department_name: "Municipal Engineering & Drainage Wing",
    timeline: [
      { status: "SUBMITTED", timestamp: new Date(Date.now() - 6 * 3600 * 1000).toISOString(), remarks: "Grievance lodged. AI 4-Factor Engine flagged Critical Priority (+40 Safety, +25 School Vicinity, +15 Recurrence, +12 Public Health = 92/100)." },
      { status: "ASSIGNED", timestamp: new Date(Date.now() - 5 * 3600 * 1000).toISOString(), remarks: "Emergency drainage gang assigned. Barricades dispatched." },
      { status: "IN_PROGRESS", timestamp: new Date(Date.now() - 2 * 3600 * 1000).toISOString(), remarks: "Perimeter hazard tape secured. Replacement reinforced concrete manhole frame delivery in transit." }
    ]
  },
  {
    id: "cmp-1002",
    ticket_number: "BS-1002",
    title: "Main Drinking Water Pipeline Burst Causing Roadside Flooding",
    description: "High pressure 300mm drinking water main cracked near market junction. Clean drinking water gushing onto road, inundating 3 commercial lanes and causing severe pressure drop across 120 residential households.",
    category_id: "cat-water",
    category_name: "Water Supply & Drainage",
    subcategory: "Drinking Water Pipeline Leakage",
    state: "Telangana",
    district: "Hyderabad",
    location_address: "Subhash Market Junction, Khairatabad",
    latitude: 17.4124,
    longitude: 78.4632,
    priority: "HIGH",
    priority_score: 74,
    status: "ASSIGNED",
    sla_hours: 48,
    created_at: new Date(Date.now() - 14 * 3600 * 1000).toISOString(),
    assigned_officer_name: "K. Srinivas (Executive Engineer)",
    assigned_department_name: "Water Supply & Sewerage Board",
    timeline: [
      { status: "SUBMITTED", timestamp: new Date(Date.now() - 14 * 3600 * 1000).toISOString(), remarks: "High volume drinking water line rupture lodged." },
      { status: "ASSIGNED", timestamp: new Date(Date.now() - 11 * 3600 * 1000).toISOString(), remarks: "Valve isolation team deployed. Pressure diverted to secondary loop." }
    ]
  },
  {
    id: "cmp-1003",
    ticket_number: "BS-1003",
    title: "Uncollected Garbage Accumulation at Weekly Market Junction",
    description: "Solid vegetable waste, plastic refuse, and organic garbage uncollected for 4 consecutive days following weekly mandi. Decomposing waste generating severe foul stench and attracting stray animals.",
    category_id: "cat-waste",
    category_name: "Waste Management & Cleanliness",
    subcategory: "Garbage Pile / Sanitation",
    state: "Telangana",
    district: "Hyderabad",
    location_address: "Rythu Bazaar Corner, Mehdipatnam",
    latitude: 17.3916,
    longitude: 78.4398,
    priority: "MEDIUM",
    priority_score: 48,
    status: "SUBMITTED",
    sla_hours: 72,
    created_at: new Date(Date.now() - 20 * 3600 * 1000).toISOString(),
    assigned_officer_name: "Pending Nodal Assignment",
    assigned_department_name: "Sanitation & Solid Waste Management",
    timeline: [
      { status: "SUBMITTED", timestamp: new Date(Date.now() - 20 * 3600 * 1000).toISOString(), remarks: "Logged into municipal sanitation queue. AI priority score 48/100." }
    ]
  },
  {
    id: "cmp-1004",
    ticket_number: "BS-1004",
    title: "Streetlight LED Fixture Failure on Residential Crossroad",
    description: "Municipal 45W pole-mounted LED fixture flickers and turns off completely after dusk. Intersection is pitch black, making it unsafe for evening pedestrians and senior citizens.",
    category_id: "cat-elec",
    category_name: "Electricity & Power",
    subcategory: "Streetlight Maintenance",
    state: "Telangana",
    district: "Hyderabad",
    location_address: "Street 4, Sector B, Habsiguda",
    latitude: 17.4182,
    longitude: 78.5385,
    priority: "LOW",
    priority_score: 28,
    status: "RESOLVED",
    sla_hours: 120,
    created_at: new Date(Date.now() - 72 * 3600 * 1000).toISOString(),
    resolved_at: new Date(Date.now() - 18 * 3600 * 1000).toISOString(),
    assigned_officer_name: "A. Venkat (Assistant Engineer)",
    assigned_department_name: "Electricity & Public Lighting",
    resolution_proof_url: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80",
    resolution_notes: "Inspected by Ward Junior Engineer V. Sharma. Replacement 45W Philips LED luminaire fitted, wiring tested, and lumen level verified at 25 lux.",
    timeline: [
      { status: "SUBMITTED", timestamp: new Date(Date.now() - 72 * 3600 * 1000).toISOString(), remarks: "Streetlight defect lodged." },
      { status: "ASSIGNED", timestamp: new Date(Date.now() - 65 * 3600 * 1000).toISOString(), remarks: "Assigned to Ward Electrical Maintenance crew." },
      { status: "IN_PROGRESS", timestamp: new Date(Date.now() - 24 * 3600 * 1000).toISOString(), remarks: "Hydraulic sky-lift truck dispatched to replace bulb." },
      { status: "RESOLVED", timestamp: new Date(Date.now() - 18 * 3600 * 1000).toISOString(), remarks: "Lamp replaced and illumination certified. Resolution proof photo uploaded." }
    ],
    feedback: {
      rating: 5,
      comment: "Prompt replacement within SLA. The crossroad is safely lit again.",
      is_satisfied: true
    }
  },
  {
    id: "cmp-1005",
    ticket_number: "BS-1005",
    title: "Hanging Live Wire Sparking Over Pedestrian Footpath",
    description: "High tension 11kV feeder line snapped after gusty storm winds and is hanging 5 feet above the public sidewalk near bus shelter. Active sparking observed.",
    category_id: "cat-elec",
    category_name: "Electricity & Power",
    subcategory: "Live Electric Wire",
    state: "Telangana",
    district: "Hyderabad",
    location_address: "Near RTC Bus Stop, Charminar Main Road",
    latitude: 17.3616,
    longitude: 78.4747,
    priority: "CRITICAL",
    priority_score: 96,
    status: "ESCALATED",
    sla_hours: 24,
    created_at: new Date(Date.now() - 28 * 3600 * 1000).toISOString(), // 28 hours ago -> OVERDUE (SLA 24h)
    assigned_officer_name: "S. Murthy (Division Officer)",
    assigned_department_name: "State Electricity Distribution Corp",
    timeline: [
      { status: "SUBMITTED", timestamp: new Date(Date.now() - 28 * 3600 * 1000).toISOString(), remarks: "Critical public safety emergency lodged." },
      { status: "ASSIGNED", timestamp: new Date(Date.now() - 27 * 3600 * 1000).toISOString(), remarks: "Feeder breaker tripped for safety." },
      { status: "ESCALATED", timestamp: new Date(Date.now() - 4 * 3600 * 1000).toISOString(), remarks: "SLA breached: 24-hour limit exceeded. Escalated to Superintending Engineer." }
    ]
  },
  {
    id: "cmp-1006",
    ticket_number: "BS-1006",
    title: "Raw Sewage Overflow Inundating Colony Street",
    description: "Underground sewer trunk line choked with construction debris. Black sewage water flooding 200m stretch of residential road with severe disease risk.",
    category_id: "cat-drainage",
    category_name: "Drainage & Sewage",
    subcategory: "Sewage Overflow",
    state: "Telangana",
    district: "Hyderabad",
    location_address: "Road No. 5, Banjara Hills",
    latitude: 17.4156,
    longitude: 78.4485,
    priority: "HIGH",
    priority_score: 78,
    status: "IN_PROGRESS",
    sla_hours: 48,
    created_at: new Date(Date.now() - 54 * 3600 * 1000).toISOString(), // 54h ago -> OVERDUE (SLA 48h)
    assigned_officer_name: "P. Raghunath",
    assigned_department_name: "Water Supply & Sewerage Board",
    timeline: [
      { status: "SUBMITTED", timestamp: new Date(Date.now() - 54 * 3600 * 1000).toISOString(), remarks: "Sewage overflow reported." },
      { status: "IN_PROGRESS", timestamp: new Date(Date.now() - 40 * 3600 * 1000).toISOString(), remarks: "Suction jetting machine deployed at site." }
    ]
  }
];

// Categorized Emergency Helplines (Priority 2.4)
export const EMERGENCY_HELPLINES = {
  national: [
    { title: "National Emergency Service (All-in-One)", number: "112", description: "Police, Fire, and Ambulance universal emergency response", type: "CRITICAL" },
    { title: "Police Emergency", number: "100", description: "Direct state police PCR response", type: "POLICE" },
    { title: "Fire & Rescue Service", number: "101", description: "Municipal fire brigade and life rescue", type: "FIRE" },
    { title: "Ambulance Emergency Medical Response", number: "108", description: "Free emergency ambulance and trauma care", type: "MEDICAL" },
    { title: "National Childline", number: "1098", description: "24/7 emergency assistance for children in distress", type: "CHILDREN" },
    { title: "National Cyber Crime Helpline", number: "1930", description: "Immediate financial fraud reporting & cyber safety", type: "CYBER" },
    { title: "Women Helpline (All-India)", number: "1091", description: "Police emergency assistance for women", type: "WOMEN" }
  ],
  health: [
    { title: "National Health Helpline (MoHFW)", number: "1075", description: "Central epidemic, vaccine, and public health support", type: "HEALTH" },
    { title: "State Medical Consultation & Health Information", number: "104", description: "Free 24/7 medical advice, blood bank status, and hospital bed info", type: "HEALTH" },
    { title: "KIRAN National Mental Health Helpline", number: "1800-599-0019", description: "Psychological support and crisis counseling", type: "MENTAL_HEALTH" }
  ],
  stateSpecific: {
    "Telangana": [
      { title: "Telangana Prajavani (Public Grievance)", number: "1905", description: "Direct grievance intake for state welfare and civic administration" },
      { title: "Hyderabad Water Board Complaint Cell", number: "155313", description: "HMWSSB pipeline leaks, contaminated water, and sewer bursts" },
      { title: "Telangana Southern Power Distribution (TSSPDCL)", number: "1912", description: "Electricity failure, sparking transformer, live wires" }
    ],
    "Andhra Pradesh": [
      { title: "AP Spandana Public Grievance Helpline", number: "1902", description: "State government public service delivery redressal" },
      { title: "AP Discom Electricity Emergency", number: "1912", description: "Power cuts, transformer failures, electrical hazard" }
    ],
    "Uttar Pradesh": [
      { title: "UP CM Helpline (Jansunwai)", number: "1076", description: "Citizen grievance escalation to District Magistrate" },
      { title: "UP Power Corporation (UPPCL)", number: "1912", description: "24x7 electricity complaints" }
    ],
    "Karnataka": [
      { title: "Karnataka Janaspandana Helpline", number: "1902", description: "State citizen grievance redressing" },
      { title: "Bengaluru BESCOM Electricity Helpline", number: "1912", description: "Power outages, hazardous wires in BBMP area" }
    ],
    "Maharashtra": [
      { title: "Maharashtra Aaple Sarkar Helpline", number: "1800-120-8040", description: "Public complaints and service delivery" },
      { title: "MSEDCL Power Helpline", number: "1912", description: "State electricity distribution complaints" }
    ]
  }
};

export const DEMO_NOTIFICATIONS: Notification[] = [
  {
    id: "notif-1",
    title: "Grievance Under Field Inspection",
    message: "Your reported open manhole (BS-1001) has been assigned to Ward Engineer Rajesh Kumar. Inspection in progress.",
    type: "COMPLAINT_UPDATE",
    is_read: false,
    created_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    action_url: "/complaints/cmp-1001"
  },
  {
    id: "notif-2",
    title: "Scheme Recommendation: PM Surya Ghar",
    message: "Based on your household profile, you may qualify for up to ₹78,000 subsidy on residential rooftop solar.",
    type: "SCHEME_ALERT",
    is_read: false,
    created_at: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
    action_url: "/services"
  },
  {
    id: "notif-3",
    title: "Grievance Resolved: BS-1004",
    message: "Streetlight repair on Habsiguda Crossroad has been marked resolved. Please verify the resolution proof.",
    type: "COMPLAINT_UPDATE",
    is_read: true,
    created_at: new Date(Date.now() - 18 * 3600 * 1000).toISOString(),
    action_url: "/complaints/cmp-1004"
  }
];

export const DEMO_IMPACT_METRICS: ImpactMetrics = {
  citizens_served: 2480,
  issues_reported: 154,
  issues_resolved: 138,
  services_discovered: 32,
  avg_resolution_days: 2.4,
  average_resolution_hours: 38.0,
  sla_compliance_rate: 94.2,
  satisfaction_score: 4.73,
  user_satisfaction_percentage: 94.6,
  active_districts: 28,
  top_resolved_categories: [
    { category: "Roads & Infrastructure", count: 48 },
    { category: "Water Supply & Drainage", count: 36 },
    { category: "Electricity & Power", count: 28 },
    { category: "Sanitation & Waste", count: 16 },
    { category: "Public Safety & Other", count: 10 }
  ],
  prototype_notice: "DEMO / PROTOTYPE DATA — Prototype simulation across 28 municipal nodes for Viksit Bharat 2047 Innovation Challenge. Metrics are simulated demonstration data.",
  category_distribution: [
    { category: "Roads & Infrastructure", count: 52, percentage: 33.8 },
    { category: "Water Supply & Drainage", count: 40, percentage: 26.0 },
    { category: "Electricity & Power", count: 30, percentage: 19.5 },
    { category: "Sanitation & Waste", count: 18, percentage: 11.7 },
    { category: "Public Safety & Other", count: 14, percentage: 9.0 }
  ],
  status_distribution: [
    { status: "RESOLVED", count: 138, label: "Resolved & Closed" },
    { status: "IN_PROGRESS", count: 8, label: "Actively in Progress" },
    { status: "ASSIGNED", count: 5, label: "Officer Assigned" },
    { status: "SUBMITTED", count: 3, label: "Freshly Lodged" }
  ],
  priority_distribution: [
    { priority: "CRITICAL", count: 3, sla_hours: 24, compliance: 96.0 },
    { priority: "HIGH", count: 8, sla_hours: 48, compliance: 94.5 },
    { priority: "MEDIUM", count: 17, sla_hours: 72, compliance: 93.8 },
    { priority: "LOW", count: 9, sla_hours: 120, compliance: 95.0 }
  ],
  monthly_trends: [
    { month: "Apr", submitted: 18, resolved: 16 },
    { month: "May", submitted: 24, resolved: 22 },
    { month: "Jun", submitted: 31, resolved: 28 },
    { month: "Jul", submitted: 38, resolved: 35 },
    { month: "Aug", submitted: 41, resolved: 37 },
    { month: "Sep", submitted: 48, resolved: 44 }
  ],
  department_performance: [
    { department: "Municipal Engineering & Drainage", resolved_pct: 95.2, avg_hours: 24.5, total: 54 },
    { department: "Water Supply & Sewerage Board", resolved_pct: 92.8, avg_hours: 32.0, total: 40 },
    { department: "Electricity & Public Lighting", resolved_pct: 96.4, avg_hours: 18.0, total: 30 },
    { department: "Sanitation & Solid Waste Management", resolved_pct: 94.0, avg_hours: 28.2, total: 18 },
    { department: "Public Safety & Law Enforcement", resolved_pct: 91.5, avg_hours: 36.1, total: 12 }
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
