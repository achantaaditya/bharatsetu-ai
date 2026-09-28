import random
from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session

from app.core.database import SessionLocal, Base, engine
from app.core.security import hash_password
from app.models.user import User, Role, Permission, UserRole, Profile
from app.models.service import Department, ServiceCategory, Service, Scheme, SavedService
from app.models.complaint import (
    ComplaintCategory,
    Complaint,
    ComplaintStatusHistory,
    ComplaintAssignment,
    ComplaintComment,
    ComplaintFeedback
)
from app.models.common import Notification, Location, AuditLog

DEFAULT_PASSWORD = hash_password("Demo@1234")

DEPARTMENTS = [
    {"name": "Municipal Corporation & Urban Development", "code": "MUNICIPAL_CORP", "state": "All India", "email": "urban@demo.gov.in"},
    {"name": "Roads & Buildings Department", "code": "R_AND_B", "state": "All India", "email": "roads@demo.gov.in"},
    {"name": "Water Supply & Sewerage Board", "code": "WATER_DEPT", "state": "All India", "email": "water@demo.gov.in"},
    {"name": "State Electricity Distribution Company", "code": "POWER_DEPT", "state": "All India", "email": "power@demo.gov.in"},
    {"name": "Department of Agriculture & Farmers Welfare", "code": "AGRI_DEPT", "state": "All India", "email": "agri@demo.gov.in"},
    {"name": "Health & Family Welfare Department", "code": "HEALTH_DEPT", "state": "All India", "email": "health@demo.gov.in"},
    {"name": "Department of School & Higher Education", "code": "EDU_DEPT", "state": "All India", "email": "edu@demo.gov.in"},
    {"name": "Department of Social Welfare & Women Development", "code": "SOCIAL_WELFARE", "state": "All India", "email": "welfare@demo.gov.in"},
]

SERVICE_CATEGORIES = [
    {"name": "Education", "slug": "education", "icon": "GraduationCap", "description": "Scholarships, school admissions, digital learning and career counseling."},
    {"name": "Healthcare", "slug": "healthcare", "icon": "HeartPulse", "description": "Public health insurance, medicine assistance, hospitals and teleconsultation."},
    {"name": "Agriculture", "slug": "agriculture", "icon": "Sprout", "description": "Crop insurance, soil testing, subsidized machinery, and market linkages."},
    {"name": "Employment", "slug": "employment", "icon": "Briefcase", "description": "Skill development, vocational programs, apprenticeship, and job fairs."},
    {"name": "Financial Inclusion", "slug": "financial-inclusion", "icon": "Landmark", "description": "Zero-balance accounts, micro-credit, pensions, and insurance cover."},
    {"name": "Housing", "slug": "housing", "icon": "Home", "description": "Affordable housing schemes, rural housing subsidies, and title verification."},
    {"name": "Transport", "slug": "transport", "icon": "Bus", "description": "Public transit passes, driver licenses, vehicle registration, and green transport."},
    {"name": "Women & Child Welfare", "slug": "women-child", "icon": "Users", "description": "Maternity benefits, girl child education support, nutrition programs."},
    {"name": "Senior Citizens", "slug": "senior-citizens", "icon": "UserCheck", "description": "Old age pension, assisted healthcare devices, and civic concession cards."},
    {"name": "Disability Support", "slug": "disability-support", "icon": "Accessibility", "description": "UDID card issuance, assistive aids, educational allowances, and reservations."},
    {"name": "Environment", "slug": "environment", "icon": "Leaf", "description": "Tree plantation, air quality monitoring, rainwater harvesting grants."},
    {"name": "Public Services", "slug": "public-services", "icon": "FileText", "description": "Certificates, utility bill redressal, ration cards, and civic identity."},
]

COMPLAINT_CATEGORIES = [
    {"name": "Roads & Transport", "slug": "roads", "dept_code": "R_AND_B", "sla": 72, "desc": "Potholes, broken roads, footpath encroachments, street lights."},
    {"name": "Water Supply & Drainage", "slug": "water", "dept_code": "WATER_DEPT", "sla": 48, "desc": "Pipeline leaks, water contamination, sewage overflows."},
    {"name": "Electricity & Power", "slug": "electricity", "dept_code": "POWER_DEPT", "sla": 24, "desc": "Power outages, hanging high-voltage cables, transformer faults."},
    {"name": "Waste Management", "slug": "waste-management", "dept_code": "MUNICIPAL_CORP", "sla": 48, "desc": "Illegal garbage dumping, uncollected domestic waste, bin overflow."},
    {"name": "Public Transport", "slug": "public-transport", "dept_code": "R_AND_B", "sla": 72, "desc": "Bus stop maintenance, bus irregularity, commuter safety."},
    {"name": "Healthcare Facilities", "slug": "healthcare", "dept_code": "HEALTH_DEPT", "sla": 48, "desc": "PHC clinic sanitation, medicine unavailability, emergency ambulance delay."},
    {"name": "Education & Schools", "slug": "education", "dept_code": "EDU_DEPT", "sla": 96, "desc": "Government school infrastructure, midday meal quality, teacher shortages."},
    {"name": "Agriculture Support", "slug": "agriculture", "dept_code": "AGRI_DEPT", "sla": 96, "desc": "Crop loss claims, canal irrigation blockages, subsidized fertilizer delays."},
    {"name": "Environment & Pollution", "slug": "environment", "dept_code": "MUNICIPAL_CORP", "sla": 72, "desc": "Industrial smoke, lake encroachment, hazardous chemical dumping."},
    {"name": "Public Safety", "slug": "public-safety", "dept_code": "MUNICIPAL_CORP", "sla": 24, "desc": "Broken manholes, missing guardrails, stray animal hazards."},
    {"name": "Other Civic Issues", "slug": "other", "dept_code": "MUNICIPAL_CORP", "sla": 120, "desc": "General civic administrative complaints and municipal queries."}
]

LOCATIONS_DATA = [
    {"name": "Gachibowli", "district": "Hyderabad", "state": "Telangana", "pin": "500032", "lat": 17.4401, "lon": 78.3489, "zone": "Urban"},
    {"name": "Indiranagar", "district": "Bengaluru Urban", "state": "Karnataka", "pin": "560038", "lat": 12.9784, "lon": 77.6408, "zone": "Urban"},
    {"name": "Connaught Place", "district": "New Delhi", "state": "Delhi", "pin": "110001", "lat": 28.6315, "lon": 77.2167, "zone": "Urban"},
    {"name": "Bandra West", "district": "Mumbai City", "state": "Maharashtra", "pin": "400050", "lat": 19.0596, "lon": 72.8295, "zone": "Urban"},
    {"name": "Hazratganj", "district": "Lucknow", "state": "Uttar Pradesh", "pin": "226001", "lat": 26.8489, "lon": 80.9450, "zone": "Urban"},
    {"name": "C-Scheme", "district": "Jaipur", "state": "Rajasthan", "pin": "302001", "lat": 26.9080, "lon": 75.8010, "zone": "Urban"},
    {"name": "T. Nagar", "district": "Chennai", "state": "Tamil Nadu", "pin": "600017", "lat": 13.0418, "lon": 80.2341, "zone": "Urban"},
    {"name": "Salt Lake Sector V", "district": "Kolkata", "state": "West Bengal", "pin": "700091", "lat": 22.5804, "lon": 88.4378, "zone": "Urban"},
    {"name": "Kankarbagh", "district": "Patna", "state": "Bihar", "pin": "800020", "lat": 25.5996, "lon": 85.1550, "zone": "Urban"},
    {"name": "MP Nagar", "district": "Bhopal", "state": "Madhya Pradesh", "pin": "462011", "lat": 23.2332, "lon": 77.4350, "zone": "Urban"},
]

def seed_database_if_empty(db: Session):
    # Check if already seeded
    if db.query(Role).count() > 0 and db.query(Service).count() > 20:
        return

    print("Seeding BharatSetu AI database with realistic Viksit Bharat 2047 demo data...")

    # 1. Roles
    roles = {
        "CITIZEN": Role(name="CITIZEN", description="Standard citizen access"),
        "OFFICER": Role(name="OFFICER", description="Departmental nodal officer"),
        "ADMIN": Role(name="ADMIN", description="District/Department administrator"),
        "SUPER_ADMIN": Role(name="SUPER_ADMIN", description="National system super administrator")
    }
    for r in roles.values():
        db.add(r)
    db.commit()

    # 2. Permissions
    permissions = [
        "VIEW_SERVICES", "APPLY_SERVICES", "LODGE_COMPLAINT", "VIEW_COMPLAINT",
        "ASSIGN_COMPLAINT", "RESOLVE_COMPLAINT", "VIEW_OFFICER_METRICS",
        "MANAGE_DEPARTMENTS", "MANAGE_SERVICES", "VIEW_ADMIN_ANALYTICS", "AUDIT_ACCESS"
    ]
    for p in permissions:
        db.add(Permission(name=p, description=f"Permission for {p}"))
    db.commit()

    # 3. Departments
    dept_objs = {}
    for d in DEPARTMENTS:
        obj = Department(
            name=d["name"],
            code=d["code"],
            state=d["state"],
            contact_email=d["email"],
            phone="+91-1800-11-2047",
            description=f"Official departmental nodal authority for {d['name']}."
        )
        db.add(obj)
        dept_objs[d["code"]] = obj
    db.commit()

    # 4. Service Categories
    cat_objs = {}
    for c in SERVICE_CATEGORIES:
        obj = ServiceCategory(
            name=c["name"],
            slug=c["slug"],
            icon=c["icon"],
            description=c["description"]
        )
        db.add(obj)
        cat_objs[c["slug"]] = obj
    db.commit()

    # 5. Complaint Categories
    comp_cat_objs = {}
    for cc in COMPLAINT_CATEGORIES:
        dept = dept_objs.get(cc["dept_code"])
        obj = ComplaintCategory(
            name=cc["name"],
            slug=cc["slug"],
            description=cc["desc"],
            default_sla_hours=cc["sla"],
            default_department_id=dept.id if dept else None
        )
        db.add(obj)
        comp_cat_objs[cc["slug"]] = obj
    db.commit()

    # 6. Locations
    for loc in LOCATIONS_DATA:
        db.add(Location(
            name=loc["name"],
            district=loc["district"],
            state=loc["state"],
            pin_code=loc["pin"],
            latitude=loc["lat"],
            longitude=loc["lon"],
            zone=loc["zone"]
        ))
    db.commit()

    # 7. Users
    created_users = []
    
    # 2 Admins
    admin1 = User(email="admin@demo.local", hashed_password=DEFAULT_PASSWORD, full_name="Vikram Sethi", phone_number="+91-9876543210")
    db.add(admin1)
    db.commit()
    db.add(UserRole(user_id=admin1.id, role_id=roles["ADMIN"].id))
    db.add(Profile(user_id=admin1.id, state="Telangana", district="Hyderabad", preferred_language="en", occupation="District Administrator"))
    created_users.append(admin1)

    superadmin = User(email="superadmin@demo.local", hashed_password=DEFAULT_PASSWORD, full_name="Dr. Anita Deshmukh", phone_number="+91-9876543211")
    db.add(superadmin)
    db.commit()
    db.add(UserRole(user_id=superadmin.id, role_id=roles["SUPER_ADMIN"].id))
    db.add(Profile(user_id=superadmin.id, state="Delhi", district="New Delhi", preferred_language="en", occupation="National Mission Director"))
    created_users.append(superadmin)

    # 5 Officers
    officers = []
    officer_data = [
        ("officer@demo.local", "Rajesh Kumar", "R_AND_B", "Hyderabad"),
        ("officer.water@demo.local", "Sunita Nair", "WATER_DEPT", "Bengaluru Urban"),
        ("officer.power@demo.local", "Mohit Verma", "POWER_DEPT", "New Delhi"),
        ("officer.agri@demo.local", "Gurpreet Singh", "AGRI_DEPT", "Ludhiana"),
        ("officer.health@demo.local", "Dr. Kavita Reddy", "HEALTH_DEPT", "Hyderabad"),
    ]
    for email, name, dcode, dist in officer_data:
        u = User(email=email, hashed_password=DEFAULT_PASSWORD, full_name=name, phone_number="+91-9812345678")
        db.add(u)
        db.commit()
        db.add(UserRole(user_id=u.id, role_id=roles["OFFICER"].id))
        db.add(Profile(user_id=u.id, state="Telangana", district=dist, preferred_language="en", occupation=f"Nodal Officer - {dcode}"))
        officers.append(u)
        created_users.append(u)

    # 20 Citizens (including primary demo profiles)
    citizens = []
    citizen_profiles = [
        ("citizen@demo.local", "Aditya Rao", "Telangana", "Hyderabad", "en", False, False, "Software Professional"),
        ("farmer.citizen@demo.local", "Ramesh Patel", "Telangana", "Warangal", "te", True, False, "Agricultural Farmer"),
        ("student.citizen@demo.local", "Priya Sharma", "Karnataka", "Bengaluru Urban", "en", False, True, "Engineering Undergraduate"),
        ("rohit.kumar@demo.local", "Rohit Kumar", "Delhi", "New Delhi", "hi", False, False, "Small Business Owner"),
        ("lakshmi.devi@demo.local", "Lakshmi Devi", "Andhra Pradesh", "Vijayawada", "te", False, False, "Handloom Artisan"),
        ("ananya.sen@demo.local", "Ananya Sen", "West Bengal", "Kolkata", "en", False, True, "Research Scholar"),
        ("vijay.chavan@demo.local", "Vijay Chavan", "Maharashtra", "Mumbai City", "en", False, False, "Logistics Associate"),
        ("manpreet.kaur@demo.local", "Manpreet Kaur", "Punjab", "Amritsar", "hi", True, False, "Horticulturist"),
        ("suresh.meena@demo.local", "Suresh Meena", "Rajasthan", "Jaipur", "hi", False, False, "Government School Teacher"),
        ("divya.nair@demo.local", "Divya Nair", "Kerala", "Thiruvananthapuram", "en", False, False, "Healthcare Worker"),
        ("deepak.yadav@demo.local", "Deepak Yadav", "Uttar Pradesh", "Lucknow", "hi", True, False, "Dairy Farmer"),
        ("pooja.patil@demo.local", "Pooja Patil", "Maharashtra", "Pune", "en", False, True, "Polytechnic Student"),
        ("karthik.s@demo.local", "Karthik Subramanian", "Tamil Nadu", "Chennai", "en", False, False, "Electrician"),
        ("neha.gupta@demo.local", "Neha Gupta", "Madhya Pradesh", "Bhopal", "hi", False, False, "Self Help Group Leader"),
        ("arjun.reddy@demo.local", "Arjun Reddy", "Telangana", "Nizamabad", "te", True, False, "Paddy Cultivator"),
        ("sneha.das@demo.local", "Sneha Das", "Assam", "Guwahati", "en", False, False, "Eco-tourism Organizer"),
        ("alok.mishra@demo.local", "Alok Mishra", "Bihar", "Patna", "hi", False, False, "Civil Contractor"),
        ("meenakshi.s@demo.local", "Meenakshi Sundaram", "Tamil Nadu", "Madurai", "en", False, False, "Senior Citizen Advocate"),
        ("tarun.joshi@demo.local", "Tarun Joshi", "Uttarakhand", "Dehradun", "hi", False, True, "Forestry Student"),
        ("fatima.begum@demo.local", "Fatima Begum", "Telangana", "Hyderabad", "te", False, False, "Micro Entrepreneur")
    ]

    for email, name, st, dist, lang, is_f, is_s, occ in citizen_profiles:
        u = User(email=email, hashed_password=DEFAULT_PASSWORD, full_name=name, phone_number=f"+91-9{random.randint(100000000, 999999999)}")
        db.add(u)
        db.commit()
        db.add(UserRole(user_id=u.id, role_id=roles["CITIZEN"].id))
        db.add(Profile(
            user_id=u.id,
            state=st,
            district=dist,
            preferred_language=lang,
            is_farmer=is_f,
            is_student=is_s,
            occupation=occ,
            social_category="General" if not is_f else "OBC",
            annual_income_range="₹2.5L - ₹5L"
        ))
        citizens.append(u)
        created_users.append(u)
    db.commit()

    # 8. 30 Comprehensive Services
    services_data = [
        # Education
        ("PM e-VIDYA Digital Learning Platform", "education", "EDU_DEPT", "Unified multi-mode digital education ecosystem offering free e-courses, NCERT curriculum, and TV broadcast channels.", "Students enrolled in Class 1 to 12 and university level.", ["Student ID", "Aadhaar Card"], "https://pmevidya.education.gov.in", "All India", True, "education, courses, students, digital"),
        ("National Overseas Scholarship", "education", "EDU_DEPT", "Financial support for low-income disadvantaged students to pursue Master's and Ph.D. abroad.", "Family income < ₹8 LPA; First-class degree.", ["Income Certificate", "Passport", "Admission Letter"], "https://nosmsje.gov.in", "All India", True, "scholarship, overseas, higher education"),
        ("SWAYAM Free Online Certification", "education", "EDU_DEPT", "Access over 2000 free MOOC courses from IITs, IIMs, and Central Universities with credit transfer.", "Open to all lifelong learners and college students.", ["Valid Email / Mobile Number"], "https://swayam.gov.in", "All India", False, "skill, swayam, university, online"),
        
        # Healthcare
        ("Ayushman Bharat PM-JAY Cashless Health Cover", "healthcare", "HEALTH_DEPT", "World's largest public health assurance program providing ₹5,00,000 per family per year for secondary/tertiary care.", "Identified families as per SECC 2011 database.", ["Ration Card", "Aadhaar Card"], "https://pmjay.gov.in", "All India", True, "health, insurance, hospital, ayushman"),
        ("eSanjeevani National Teleconsultation", "healthcare", "HEALTH_DEPT", "Free doctor-to-citizen video teleconsultation service with digital prescription generation.", "Available to all citizens without geographical limits.", ["Mobile Number", "Previous Medical Records if any"], "https://esanjeevani.in", "All India", False, "doctor, teleconsultation, online clinic"),
        ("Pradhan Mantri Bhartiya Janaushadhi Pariyojana", "healthcare", "HEALTH_DEPT", "Dedicated pharmacies offering quality generic medicines at 50% to 90% lower prices.", "Open to the general public.", ["Doctor Prescription"], "https://janaushadhi.gov.in", "All India", True, "generic medicine, pharmacy, low cost"),
        
        # Agriculture
        ("PM Kisan Samman Nidhi (PM-KISAN)", "agriculture", "AGRI_DEPT", "Direct financial income support of ₹6,000 per year in three equal installments to eligible landholding farmers.", "Landholding farmer families with cultivable land.", ["Land Records / Khatauni", "Aadhaar", "Bank Account Details"], "https://pmkisan.gov.in", "All India", True, "kisan, farmer, cash transfer, agriculture"),
        ("Pradhan Mantri Fasal Bima Yojana (PMFBY)", "agriculture", "AGRI_DEPT", "Low-premium comprehensive crop insurance covering non-preventable natural disaster crop damages.", "Farmers growing notified crops in notified administrative units.", ["Land Possession Certificate", "Sowing Declaration", "Bank Passbook"], "https://pmfby.gov.in", "All India", True, "crop insurance, damage, flood, drought"),
        ("Kisan Credit Card (KCC) Scheme", "agriculture", "AGRI_DEPT", "Institutional short-term credit at concessional interest rates for farm cultivation and allied activities.", "All farmers, sharecroppers, self-help groups, and animal husbandry practitioners.", ["Identity Proof", "Land Ownership / Tenancy Agreement"], "https://agricoop.nic.in", "All India", True, "loan, credit, fertilizer, tractor"),
        ("Soil Health Card Scheme", "agriculture", "AGRI_DEPT", "Scientific soil quality assessment and customized crop fertilizer dosage advisory issued every 2 years.", "All agricultural landholders in participating panchayats.", ["Soil Sample submission at local Krishi Vigyan Kendra"], "https://soilhealth.dac.gov.in", "All India", False, "soil, testing, yield, fertilizer"),
        
        # Employment & Skills
        ("Pradhan Mantri Kaushal Vikas Yojana (PMKVY 4.0)", "employment", "EDU_DEPT", "Industry-relevant short-term skill training and National Skills Qualifications Framework certification.", "Indian citizens aged 15-45 looking for employment or upskilling.", ["Aadhaar Card", "Educational Marksheets"], "https://pmkvyofficial.org", "All India", True, "skill, job, vocational, training"),
        ("National Career Service (NCS) Portal", "employment", "MUNICIPAL_CORP", "Digital marketplace connecting active job seekers, skill providers, and government/private employers.", "Any job seeker or apprentice.", ["Resume / Bio-data", "Identity Card"], "https://ncs.gov.in", "All India", False, "employment, job fair, recruitment"),
        
        # Financial Inclusion
        ("Pradhan Mantri Jan Dhan Yojana (PMJDY)", "financial-inclusion", "MUNICIPAL_CORP", "Universal zero-balance savings bank account with RuPay debit card and built-in accidental insurance.", "Any individual without an active bank account.", ["Aadhaar or Voter ID"], "https://pmjdy.gov.in", "All India", True, "bank account, zero balance, jan dhan"),
        ("Atal Pension Yojana (APY)", "financial-inclusion", "SOCIAL_WELFARE", "Guaranteed monthly pension of ₹1,000 to ₹5,000 for unorganized sector workers post-60 years.", "Citizens aged 18 to 40 with a savings bank account.", ["Savings Bank Account", "Aadhaar Card"], "https://npscra.nsdl.co.in", "All India", True, "pension, retirement, social security"),
        ("Pradhan Mantri Mudra Yojana (PMMY)", "financial-inclusion", "MUNICIPAL_CORP", "Collateral-free micro loans up to ₹10 Lakhs under Shishu, Kishore, and Tarun categories.", "Non-corporate, non-farm small/micro enterprises.", ["Business Plan", "PAN Card", "Bank Statements"], "https://mudra.org.in", "All India", True, "business loan, microfinance, startup"),
        
        # Housing
        ("Pradhan Mantri Awas Yojana - Urban (PMAY-U)", "housing", "MUNICIPAL_CORP", "Central interest subsidy and financial assistance for pucca house construction in urban areas.", "Families in EWS/LIG/MIG brackets not owning a pucca house in India.", ["Income Certificate", "Land Documents / Rent Agreement", "Aadhaar"], "https://pmaymis.gov.in", "All India", True, "housing, home loan, subsidy, shelter"),
        ("PMAY-Gramin (Rural Housing)", "housing", "MUNICIPAL_CORP", "Direct financial grant for constructing durable houses with hygienic cooking spaces in rural villages.", "Homeless and households living in kutcha/dilapidated homes in SECC 2011.", ["Gram Sabha verified beneficiary list", "Aadhaar", "Bank Account"], "https://pmayg.nic.in", "All India", True, "rural housing, grant, village"),
        
        # Transport & Public Works
        ("Vahan & Sarathi Citizen Services", "transport", "R_AND_B", "Contactless online learner license, vehicle registration, and national permit renewal.", "Eligible vehicle owners and citizens above 18.", ["Proof of Age", "Address Proof", "Medical Fitness Form"], "https://parivahan.gov.in", "All India", False, "driving license, vehicle rc, transport"),
        ("FAME India Electric Vehicle Subsidy", "transport", "MUNICIPAL_CORP", "Demand incentive and subsidy on purchase of certified two-wheeler, three-wheeler, and commercial electric vehicles.", "Retail buyers of approved electric vehicles across India.", ["Aadhaar", "Vehicle Invoice"], "https://fame2.heavyindustries.gov.in", "All India", True, "electric vehicle, ev, subsidy, green"),
        
        # Women & Child Welfare
        ("Pradhan Mantri Matru Vandana Yojana (PMMVY)", "women-child", "SOCIAL_WELFARE", "Direct cash incentive of ₹5,000 for pregnant women and lactating mothers for improved health & nutrition.", "Pregnant women and lactating mothers for first living child.", ["Mother and Child Protection Card", "Aadhaar Card", "Bank Account"], "https://pmmvy.wcd.gov.in", "All India", True, "maternity, mother, nutrition, women"),
        ("Sukanya Samriddhi Yojana (SSY)", "women-child", "SOCIAL_WELFARE", "High-interest savings scheme dedicated for the education and marriage fund of the girl child.", "Parents/guardians of girl children aged up to 10 years.", ["Girl Child Birth Certificate", "Guardian Identity Proof"], "https://www.indiapost.gov.in", "All India", True, "girl child, savings, high interest"),
        ("Poshan Abhiyaan (National Nutrition Mission)", "women-child", "SOCIAL_WELFARE", "Holistic nutrition delivery for stunting and anemia reduction in infants and adolescent girls.", "Children aged 0-6 years, adolescent girls, and pregnant women.", ["Anganwadi Registration"], "https://poshanabhiyaan.gov.in", "All India", False, "nutrition, anganwadi, child health"),
        
        # Senior Citizens & Disability
        ("Rashtriya Vayoshri Yojana", "senior-citizens", "SOCIAL_WELFARE", "Free physical aids and assisted-living devices for senior citizens belonging to BPL category.", "Senior citizens aged 60+ belonging to BPL households.", ["Age Proof", "BPL Ration Card", "Medical Certificate"], "https://socialjustice.gov.in", "All India", True, "senior citizen, wheelchair, spectacles"),
        ("Unique Disability ID (UDID) Card", "disability-support", "SOCIAL_WELFARE", "One single digital verification card providing nationwide access to disability welfare schemes.", "Persons with benchmark disabilities exceeding 40%.", ["Disability Certificate", "Photo", "Aadhaar"], "https://swavlambancard.gov.in", "All India", False, "udid, disability, accessibility, concession"),
        
        # Environment & Sustainability
        ("National Clean Air Programme Grievance Cell", "environment", "MUNICIPAL_CORP", "Report particulate air pollution hotspots, industrial emissions, and open biomass burning.", "All residents in 131 non-attainment cities.", ["Geo-tagged Photo / Video"], "https://prana.cpcb.gov.in", "All India", False, "pollution, clean air, environment, smoke"),
        ("Solar Rooftop Subsidy (PM Surya Ghar)", "environment", "POWER_DEPT", "Direct financial subsidy up to ₹78,000 for rooftop solar panels providing 300 units free solar power monthly.", "Residential households with eligible terrace space and grid connection.", ["Electricity Bill", "Terrace Ownership Proof"], "https://pmsuryaghar.gov.in", "All India", True, "solar, electricity, clean energy, rooftop"),
        
        # Public Services & Civic Infrastructure
        ("DigiLocker Digital Document Wallet", "public-services", "MUNICIPAL_CORP", "Cloud repository for legally valid electronic access to driving licenses, Aadhaar, degree certificates, and vehicle RC.", "All Indian residents holding an Aadhaar number.", ["Aadhaar Number", "Mobile OTP"], "https://digilocker.gov.in", "All India", False, "documents, digilocker, certificates, verify"),
        ("CPGRAMS Public Grievance Portal", "public-services", "MUNICIPAL_CORP", "Central portal to lodge administrative grievances against any central or state government department.", "Any citizen facing grievance with public service delivery.", ["Grievance Brief", "Supporting Proof"], "https://pgportal.gov.in", "All India", False, "complaint, cpgrams, government service"),
        ("PM SVANidhi Micro-Credit for Street Vendors", "financial-inclusion", "MUNICIPAL_CORP", "Affordable collateral-free working capital loan of ₹10,000 to ₹50,000 for urban street vendors.", "Street vendors and hawkers operational before March 2020.", ["Vendor Identity Card / Letter of Recommendation"], "https://pmsvanidhi.mohua.gov.in", "All India", True, "street vendor, svanidhi, loan, livelihood"),
        ("National Voter Service Portal (ECI)", "public-services", "MUNICIPAL_CORP", "Online application for new Voter ID (Form 6), address update, and polling station locator.", "Indian citizens who have reached 18 years of age.", ["Age Proof", "Residence Proof", "Passport Photo"], "https://voters.eci.gov.in", "All India", False, "voter id, election, democracy, citizen")
    ]

    service_objs = []
    for name, cslug, dcode, desc, elig, docs, url, st, is_sch, tags in services_data:
        cat = cat_objs.get(cslug)
        dept = dept_objs.get(dcode)
        slug = name.lower().replace(" ", "-").replace("(", "").replace(")", "").replace("/", "-")[:80]
        s = Service(
            name=name,
            slug=slug,
            category_id=cat.id if cat else list(cat_objs.values())[0].id,
            department_id=dept.id if dept else list(dept_objs.values())[0].id,
            description=desc,
            eligibility=elig,
            required_documents=docs,
            application_process=f"Apply online through {url} or visit the local common service center (CSC) with listed documents.",
            official_url=url,
            state=st,
            district="All Districts",
            is_active=True,
            is_scheme=is_sch,
            tags=tags
        )
        db.add(s)
        service_objs.append(s)
    db.commit()

    # 9. 20 Realistic Schemes
    schemes_data = [
        ("PM Kisan Samman Nidhi", "PM-KISAN", "Ministry of Agriculture & Farmers Welfare", "agriculture", "AGRI_DEPT", "Provide income support to landholding farmers to purchase quality inputs.", "₹6,000 / year", "Direct Benefit Transfer", "Small and marginal farmers", "https://pmkisan.gov.in"),
        ("Pradhan Mantri Fasal Bima Yojana", "PMFBY", "Ministry of Agriculture & Farmers Welfare", "agriculture", "AGRI_DEPT", "Affordable crop insurance coverage against natural disaster damages.", "Subsidized premium", "Insurance Claim Settlement", "All farmers growing notified crops", "https://pmfby.gov.in"),
        ("Ayushman Bharat - PMJAY", "PM-JAY", "Ministry of Health and Family Welfare", "healthcare", "HEALTH_DEPT", "Ensure cashless secondary and tertiary hospitalization cover up to ₹5 Lakhs.", "₹5,00,000 / family / year", "Cashless Hospitalization", "Vulnerable rural and urban families (SECC)", "https://pmjay.gov.in"),
        ("Pradhan Mantri Awas Yojana (Urban)", "PMAY-U", "Ministry of Housing and Urban Affairs", "housing", "MUNICIPAL_CORP", "Construct pucca houses with basic amenities for urban poor and middle class.", "Credit Linked Subsidy up to ₹2.67 Lakhs", "Interest Subsidy", "EWS / LIG / MIG households", "https://pmaymis.gov.in"),
        ("PM e-VIDYA Digital Initiative", "PMEVIDYA", "Ministry of Education", "education", "EDU_DEPT", "Unify all digital educational efforts to enable multi-mode access to education.", "Free Public Access", "In-Kind / Digital Education", "Students across India", "https://pmevidya.education.gov.in"),
        ("Skill India Mission (PMKVY 4.0)", "PMKVY", "Ministry of Skill Development & Entrepreneurship", "employment", "EDU_DEPT", "Provide industry-relevant skill training to youth for sustainable livelihoods.", "Free Training + ₹8,000 reward", "Skill Certification & Stipend", "Unemployed Indian youth aged 15-45", "https://pmkvyofficial.org"),
        ("Pradhan Mantri Jan Dhan Yojana", "PMJDY", "Ministry of Finance", "financial-inclusion", "MUNICIPAL_CORP", "Ensure universal access to banking facilities with at least one basic account per household.", "Zero Balance + ₹2 Lakh accident cover", "Banking & Insurance", "All unbanked adults", "https://pmjdy.gov.in"),
        ("Pradhan Mantri Mudra Yojana", "PMMY", "Ministry of Finance", "financial-inclusion", "MUNICIPAL_CORP", "Refinance and credit facility for micro enterprises up to ₹10 Lakhs.", "Up to ₹10 Lakhs Collateral-Free", "Micro Loan", "Non-farm micro entrepreneurs", "https://mudra.org.in"),
        ("Atal Pension Yojana", "APY", "Ministry of Finance", "financial-inclusion", "SOCIAL_WELFARE", "Provide a defined guaranteed monthly pension based on monthly contributions.", "₹1,000 to ₹5,000 monthly pension", "Pension", "Unorganized sector workers 18-40 years", "https://npscra.nsdl.co.in"),
        ("Sukanya Samriddhi Yojana", "SSY", "Ministry of Finance", "women-child", "SOCIAL_WELFARE", "Encourage parents to build a long-term education and marriage fund for girl child.", "8.2% annual compounded interest", "Tax-Free Savings", "Parents of girls under 10 years", "https://www.indiapost.gov.in"),
        ("PM Surya Ghar Muft Bijli Yojana", "PMSURYA", "Ministry of New and Renewable Energy", "environment", "POWER_DEPT", "Equip 1 crore households with rooftop solar systems providing 300 free units monthly.", "Up to ₹78,000 subsidy", "Direct Subsidy", "Residential grid-connected homeowners", "https://pmsuryaghar.gov.in"),
        ("PM SVANidhi Scheme", "PMSVANIDHI", "Ministry of Housing and Urban Affairs", "financial-inclusion", "MUNICIPAL_CORP", "Working capital loan for urban street vendors to resume business livelihoods.", "₹10,000 to ₹50,000 subsidized loan", "Concessional Loan + 7% interest subsidy", "Urban street vendors", "https://pmsvanidhi.mohua.gov.in"),
        ("Pradhan Mantri Matru Vandana Yojana", "PMMVY", "Ministry of Women and Child Development", "women-child", "SOCIAL_WELFARE", "Cash incentive for wage loss compensation during pregnancy and child nutrition.", "₹5,000 in two installments", "Direct Benefit Transfer", "Pregnant women and lactating mothers", "https://pmmvy.wcd.gov.in"),
        ("National Overseas Scholarship Scheme", "NOS", "Ministry of Social Justice & Empowerment", "education", "EDU_DEPT", "Financial support for higher degrees abroad for low income students.", "Full Tuition + Living Allowance", "Scholarship", "Low-income students pursuing Master/Ph.D.", "https://nosmsje.gov.in"),
        ("Pradhan Mantri Ujjwala Yojana (PMUY 2.0)", "PMUY", "Ministry of Petroleum and Natural Gas", "women-child", "MUNICIPAL_CORP", "Clean LPG cooking fuel connection for poor women with free first refill and stove.", "Free LPG Connection", "In-Kind Subsidy", "Adult women of BPL households", "https://pmuy.gov.in"),
        ("Kisan Credit Card Facility", "KCC", "Ministry of Agriculture & Farmers Welfare", "agriculture", "AGRI_DEPT", "Timely access to credit for crop cultivation expenses at 4% effective interest rate.", "Concessional Credit Limit", "Working Capital Loan", "Farmers and fishers", "https://agricoop.nic.in"),
        ("Deendayal Antyodaya Yojana - DAY-NRLM", "NRLM", "Ministry of Rural Development", "employment", "SOCIAL_WELFARE", "Poverty alleviation through building sustainable Self Help Group institutions.", "Revolving Fund + Community Investment Support", "Grant / Subsidy", "Rural poor women", "https://aajeevika.gov.in"),
        ("Unique Disability Identity Card (UDID)", "UDID", "Ministry of Social Justice & Empowerment", "disability-support", "SOCIAL_WELFARE", "Unified digital identification ensuring seamless access to national concessions and assistive aids.", "Free Card + Welfare Concessions", "Identity & Concession", "Persons with benchmark disabilities", "https://swavlambancard.gov.in"),
        ("Rashtriya Vayoshri Yojana", "RVY", "Ministry of Social Justice & Empowerment", "senior-citizens", "SOCIAL_WELFARE", "Free distribution of age-related assistive devices (hearing aids, wheelchairs, spectacles).", "Free Assistive Devices", "In-Kind Welfare", "BPL senior citizens aged 60+", "https://socialjustice.gov.in"),
        ("Swachh Bharat Mission (Urban & Gramin)", "SBM", "Ministry of Housing and Urban Affairs", "environment", "MUNICIPAL_CORP", "Ensure 100% open defecation free status and scientific municipal solid waste processing.", "₹12,000 for individual household latrines", "Grant", "Households lacking sanitation facilities", "https://swachhbharatmission.ddws.gov.in")
    ]

    for name, code, min_name, cslug, dcode, obj_text, outlay, btype, target, url in schemes_data:
        cat = cat_objs.get(cslug)
        dept = dept_objs.get(dcode)
        db.add(Scheme(
            name=name,
            code=code,
            ministry=min_name,
            category_id=cat.id if cat else list(cat_objs.values())[0].id,
            department_id=dept.id if dept else list(dept_objs.values())[0].id,
            objective=obj_text,
            financial_outlay=outlay,
            benefit_type=btype,
            target_group=target,
            eligibility_criteria=f"Eligible applicants must satisfy criteria: {target}. Application via official portal.",
            application_url=url,
            is_active=True
        ))
    db.commit()

    # 10. 50 Complaints with varied statuses, priorities, realistic locations
    complaint_templates = [
        ("Damaged Road with Dangerous Potholes on Main Junction", "Severe deep potholes near the bus stop causing heavy vehicle skidding and severe traffic gridlock. Risk of accidents for two-wheelers.", "roads", "Potholes & Road Damage", "R_AND_B", "HIGH", 72, True, False),
        ("Contaminated Water Supply in Residential Colony", "Drinking water supplied through municipal taps is turbid with foul odor and sewage seepage. Immediate health danger to families and children.", "water", "Pipeline Leakage / Contamination", "WATER_DEPT", "CRITICAL", 24, True, True),
        ("Transformer Sparking and Hanging Live Power Cable", "High voltage electrical transformer continuously sparking near the government primary school gate. Hanging wire poses immediate threat.", "electricity", "Power Outage / Hanging Wires", "POWER_DEPT", "CRITICAL", 24, True, True),
        ("Illegal Garbage Dumping Near Public Park & Drainage Block", "Massive uncollected garbage mound rotting on the pavement attracting stray animals and choking stormwater drainage.", "waste-management", "Illegal Dumping / Overflowing Bins", "MUNICIPAL_CORP", "MEDIUM", 48, True, False),
        ("Severe Crop Loss Following Untimely Hailstorm", "Over 4 acres of ripening cotton and paddy crops completely damaged due to unexpected hailstorms. Requesting prompt village survey for PMFBY compensation.", "agriculture", "Crop Damage & Compensation", "AGRI_DEPT", "HIGH", 96, False, True),
        ("Primary Health Centre Medicine Stock Depletion", "Local government PHC clinic lacks essential emergency medicines including anti-rabies and basic antibiotics for over three weeks.", "healthcare", "Facility Maintenance / Medicine Shortage", "HEALTH_DEPT", "HIGH", 48, True, True),
        ("Broken Footpath & Missing Manhole Cover on Commercial Street", "Uncovered deep storm manhole on busy pedestrian sidewalk without any barricade or caution indicator. Severe safety hazard.", "public-safety", "Broken manholes / hazard", "MUNICIPAL_CORP", "CRITICAL", 24, True, False),
        ("Dilapidated Government High School Roof Leaking", "Heavy monsoon rainwater leaking inside classrooms 6 and 7, damaging desks and electrical fixtures. Classes currently halted.", "education", "School Infrastructure", "EDU_DEPT", "HIGH", 72, True, True),
        ("Frequent Power Fluctuation Damaging Home Appliances", "Severe voltage fluctuations occurring every evening between 6 PM to 10 PM. Refrigerator and water motor burnt out.", "electricity", "Voltage Fluctuation", "POWER_DEPT", "MEDIUM", 48, False, False),
        ("Main Sewer Line Clogged & Backflowing into Basements", "Underground drainage line choked. Sewage water backing up onto roads and residential apartment parking basements.", "water", "Drainage Overflow", "WATER_DEPT", "HIGH", 48, True, False),
    ]

    statuses_flow = [
        "RESOLVED", "RESOLVED", "IN_PROGRESS", "ASSIGNED", "ACKNOWLEDGED",
        "SUBMITTED", "IN_PROGRESS", "RESOLVED", "CLOSED", "WAITING_FOR_INFORMATION"
    ]

    complaints_created = []
    now = datetime.now(timezone.utc)

    for i in range(50):
        tmpl = complaint_templates[i % len(complaint_templates)]
        citizen = citizens[i % len(citizens)]
        officer = officers[i % len(officers)]
        loc = LOCATIONS_DATA[i % len(LOCATIONS_DATA)]
        st = statuses_flow[i % len(statuses_flow)]
        
        ticket_number = f"BS-2026-{10000 + i}"
        cat = comp_cat_objs.get(tmpl[2])
        dept = dept_objs.get(tmpl[4])
        
        created_time = now - timedelta(days=random.randint(1, 14), hours=random.randint(1, 23))
        sla_hours = tmpl[6]
        due_time = created_time + timedelta(hours=sla_hours)

        priority_exp = (
            f"Priority '{tmpl[5]}' recommended because:\n"
            f" • Category base weight: {cat.name if cat else 'Civic'} priority factor.\n"
            f" • Public infrastructure impact: {'Flagged' if tmpl[7] else 'Localized'}.\n"
            f" • Vulnerability flag: {'High concern area' if tmpl[8] else 'Standard'}.\n"
            f" • SLA standard: {sla_hours} hours."
        )

        c = Complaint(
            ticket_number=ticket_number,
            citizen_id=citizen.id,
            title=f"{tmpl[0]} (#{i+1})",
            description=f"{tmpl[1]} Location landmark: Near {loc['name']} community center.",
            category_id=cat.id if cat else list(comp_cat_objs.values())[0].id,
            subcategory=tmpl[3],
            department_id=dept.id if dept else list(dept_objs.values())[0].id,
            state=loc["state"],
            district=loc["district"],
            location_address=f"Street No. {random.randint(1, 25)}, {loc['name']}, {loc['district']}",
            latitude=loc["lat"] + (random.uniform(-0.02, 0.02)),
            longitude=loc["lon"] + (random.uniform(-0.02, 0.02)),
            preferred_language=citizen.profile.preferred_language if citizen.profile else "en",
            status=st,
            priority=tmpl[5],
            priority_reason=priority_exp,
            sla_hours=sla_hours,
            sla_due_date=due_time,
            ai_sentiment="URGENT" if tmpl[5] in ["CRITICAL", "HIGH"] else "CONCERNED",
            ai_confidence=round(random.uniform(0.88, 0.96), 2),
            duplicate_probability=round(random.uniform(0.05, 0.18), 2),
            is_duplicate=(i % 12 == 0),
            resolution_notes=f"Inspected by field engineering team from {dept.name if dept else 'Department'}. Remediation work completed and quality check approved." if st in ["RESOLVED", "CLOSED"] else None,
            resolved_at=created_time + timedelta(hours=sla_hours - random.randint(2, 10)) if st in ["RESOLVED", "CLOSED"] else None,
            closed_at=created_time + timedelta(hours=sla_hours + 4) if st == "CLOSED" else None,
            created_at=created_time,
            updated_at=created_time + timedelta(hours=1)
        )
        db.add(c)
        db.commit()
        db.refresh(c)
        complaints_created.append(c)

        # Status History
        h1 = ComplaintStatusHistory(
            complaint_id=c.id,
            from_status=None,
            to_status="SUBMITTED",
            changed_by_user_id=citizen.id,
            remarks="Citizen submitted grievance. AI auto-categorization and priority SLA assigned.",
            created_at=created_time
        )
        db.add(h1)

        if st in ["ACKNOWLEDGED", "ASSIGNED", "IN_PROGRESS", "RESOLVED", "CLOSED", "WAITING_FOR_INFORMATION"]:
            h2 = ComplaintStatusHistory(
                complaint_id=c.id,
                from_status="SUBMITTED",
                to_status="ACKNOWLEDGED",
                changed_by_user_id=admin1.id,
                remarks="Automated civic routing acknowledged receipt and assigned to department.",
                created_at=created_time + timedelta(minutes=30)
            )
            db.add(h2)

        if st in ["ASSIGNED", "IN_PROGRESS", "RESOLVED", "CLOSED", "WAITING_FOR_INFORMATION"]:
            assign = ComplaintAssignment(
                complaint_id=c.id,
                officer_id=officer.id,
                assigned_by_user_id=admin1.id,
                department_id=c.department_id,
                remarks=f"Assigned to {officer.full_name} for field inspection and resolution.",
                is_active=True,
                assigned_at=created_time + timedelta(hours=1)
            )
            db.add(assign)
            h3 = ComplaintStatusHistory(
                complaint_id=c.id,
                from_status="ACKNOWLEDGED",
                to_status="ASSIGNED",
                changed_by_user_id=admin1.id,
                remarks=f"Assigned to Nodal Officer {officer.full_name}.",
                created_at=created_time + timedelta(hours=1)
            )
            db.add(h3)

        if st in ["IN_PROGRESS", "RESOLVED", "CLOSED"]:
            h4 = ComplaintStatusHistory(
                complaint_id=c.id,
                from_status="ASSIGNED",
                to_status="IN_PROGRESS",
                changed_by_user_id=officer.id,
                remarks="Officer verified grievance on-site. Repair crew dispatched with necessary equipment.",
                created_at=created_time + timedelta(hours=3)
            )
            db.add(h4)

        if st in ["RESOLVED", "CLOSED"]:
            h5 = ComplaintStatusHistory(
                complaint_id=c.id,
                from_status="IN_PROGRESS",
                to_status="RESOLVED",
                changed_by_user_id=officer.id,
                remarks="Field work completed. Quality verification passed. Photographic resolution proof uploaded.",
                created_at=c.resolved_at or (created_time + timedelta(hours=24))
            )
            db.add(h5)

        if st == "CLOSED":
            h6 = ComplaintStatusHistory(
                complaint_id=c.id,
                from_status="RESOLVED",
                to_status="CLOSED",
                changed_by_user_id=citizen.id,
                remarks="Citizen confirmed satisfactory redressal and closed the ticket.",
                created_at=c.closed_at or (created_time + timedelta(hours=30))
            )
            db.add(h6)
            # Add feedback
            db.add(ComplaintFeedback(
                complaint_id=c.id,
                citizen_id=citizen.id,
                rating=5,
                comment="Prompt response and clear communication. Road was resurfaced cleanly.",
                is_satisfied=True,
                created_at=c.closed_at
            ))

        # Add comment
        if i % 3 == 0:
            db.add(ComplaintComment(
                complaint_id=c.id,
                user_id=officer.id,
                message=f"Departmental team has reviewed the location coordinates at {loc['name']}. Work is scheduled.",
                is_internal=False,
                created_at=created_time + timedelta(hours=2)
            ))
        db.commit()

    # 11. 100 Notifications
    notification_types = ["COMPLAINT_UPDATE", "ASSIGNMENT", "RESOLUTION", "RECOMMENDATION", "SYSTEM"]
    for i in range(100):
        target_user = created_users[i % len(created_users)]
        ntype = notification_types[i % len(notification_types)]
        is_read = (i % 3 != 0)  # 33% unread, 67% read

        if ntype == "COMPLAINT_UPDATE":
            title = f"Grievance Status Update: Ticket #BS-2026-{10000 + (i % 50)}"
            msg = "Your reported complaint has advanced to the next stage in resolution workflow."
            url = f"/complaints/{complaints_created[i % len(complaints_created)].id}"
        elif ntype == "ASSIGNMENT":
            title = "New Field Assignment Alert"
            msg = "A high-priority grievance in your district has been routed to your officer console."
            url = "/officer/dashboard"
        elif ntype == "RESOLUTION":
            title = "Complaint Resolved Successfully"
            msg = "The nodal authority has completed corrective action. Please confirm closure."
            url = f"/complaints/{complaints_created[i % len(complaints_created)].id}"
        elif ntype == "RECOMMENDATION":
            title = "New Public Scheme Opportunity"
            msg = "Based on your citizen profile, a new government subsidy matches your eligibility."
            url = "/services"
        else:
            title = "BharatSetu Platform Update"
            msg = "Viksit Bharat 2047 Innovation updates are now active on your digital public interface."
            url = "/dashboard"

        notif = Notification(
            user_id=target_user.id,
            title=title,
            message=msg,
            notification_type=ntype,
            link_url=url,
            is_read=is_read,
            created_at=now - timedelta(days=random.randint(0, 10), hours=random.randint(0, 23))
        )
        db.add(notif)
    db.commit()

    # 12. Bookmarks for primary demo user
    demo_citizen = citizens[0]
    for s in service_objs[:4]:
        db.add(SavedService(user_id=demo_citizen.id, service_id=s.id))
    db.commit()

    print("BharatSetu AI database seeding complete! 20+ users, 8 departments, 30 services, 20 schemes, 50 complaints, 100 notifications created.")

if __name__ == "__main__":
    Base.metadata.create_all(bind=engine)
    session = SessionLocal()
    try:
        seed_database_if_empty(session)
    finally:
        session.close()
