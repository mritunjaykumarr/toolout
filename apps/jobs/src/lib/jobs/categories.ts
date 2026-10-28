export interface JobCategory {
  id: string;
  name: string;
  slug: string;
  iconName?: string;
  description?: string;
  subcategories: string[];
}

export const ALL_JOB_CATEGORIES: JobCategory[] = [
  {
    id: "it-technology",
    name: "IT and Technology",
    slug: "it-technology",
    iconName: "Code",
    description: "Software development, cloud architecture, cybersecurity, and data systems.",
    subcategories: [
      "Software Development",
      "Cloud & DevOps",
      "Data Science & AI",
      "Cybersecurity",
      "Product Management",
      "QA & Automation",
    ],
  },
  {
    id: "engineering-manufacturing",
    name: "Engineering and Manufacturing",
    slug: "engineering-manufacturing",
    iconName: "Cpu",
    description: "Mechanical, electrical, civil, industrial, and manufacturing engineering.",
    subcategories: [
      "Mechanical Engineering",
      "Electrical & Electronics",
      "Civil Engineering",
      "Industrial & Production",
      "Automotive Engineering",
    ],
  },
  {
    id: "banking-finance-accounting",
    name: "Banking, Finance and Accounting",
    slug: "banking-finance-accounting",
    iconName: "Landmark",
    description: "Financial analysis, accounting, wealth management, and banking operations.",
    subcategories: [
      "Chartered Accounting",
      "Financial Analysis",
      "Investment Banking",
      "Risk Management & Audit",
      "Commercial Banking",
    ],
  },
  {
    id: "government-public-sector",
    name: "Government and Public Sector",
    slug: "government-public-sector",
    iconName: "Building2",
    description: "Public examinations, administrative, defence, and public undertaking vacancies.",
    subcategories: [
      "Civil Services & Admin",
      "Public Sector Undertakings (PSU)",
      "Defence & Police",
      "Municipal & State Services",
    ],
  },
  {
    id: "healthcare-pharma",
    name: "Healthcare and Pharmaceuticals",
    slug: "healthcare-pharma",
    iconName: "HeartPulse",
    description: "Clinical medicine, nursing, pharmacy research, and healthcare administration.",
    subcategories: [
      "Doctors & Physicians",
      "Nursing & Patient Care",
      "Pharmacy & Clinical Research",
      "Medical Laboratory",
      "Healthcare Administration",
    ],
  },
  {
    id: "education-training",
    name: "Education and Training",
    slug: "education-training",
    iconName: "GraduationCap",
    description: "Teaching, university faculty, corporate training, and educational curriculum.",
    subcategories: [
      "K-12 School Teaching",
      "College & University Faculty",
      "Corporate Training",
      "EdTech Content & Curriculum",
    ],
  },
  {
    id: "sales-business-dev",
    name: "Sales and Business Development",
    slug: "sales-business-dev",
    iconName: "TrendingUp",
    description: "B2B enterprise sales, field sales, account executive, and revenue development.",
    subcategories: [
      "Enterprise & B2B Sales",
      "Inside Sales & SDR",
      "Channel & Partner Sales",
      "Retail Sales",
    ],
  },
  {
    id: "marketing-advertising-seo",
    name: "Marketing, Advertising and SEO",
    slug: "marketing-advertising-seo",
    iconName: "Megaphone",
    description: "Digital marketing, brand strategy, performance ads, content, and SEO.",
    subcategories: [
      "Digital Marketing & SEO",
      "Brand Strategy & PR",
      "Content & Copywriting",
      "Performance & Growth Ads",
    ],
  },
  {
    id: "hr-recruitment-admin",
    name: "HR, Recruitment and Administration",
    slug: "hr-recruitment-admin",
    iconName: "Users",
    description: "Talent acquisition, human resources operations, payroll, and office administration.",
    subcategories: [
      "Talent Acquisition & Sourcing",
      "HR Business Partner (HRBP)",
      "Payroll & Compliance",
      "Office Administration",
    ],
  },
  {
    id: "customer-service-bpo",
    name: "Customer Service, BPO and Call Centers",
    slug: "customer-service-bpo",
    iconName: "Headphones",
    description: "Customer success, support specialists, voice/non-voice BPO, and helpline operations.",
    subcategories: [
      "Technical Support",
      "Customer Success Management",
      "Voice & Call Center",
      "Chat & Email Support",
    ],
  },
  {
    id: "retail-ecommerce",
    name: "Retail and E-commerce",
    slug: "retail-ecommerce",
    iconName: "ShoppingCart",
    description: "Store management, catalog operations, merchandising, and e-commerce growth.",
    subcategories: [
      "Store & Branch Operations",
      "E-commerce Marketplace Management",
      "Visual Merchandising",
      "Inventory Control",
    ],
  },
  {
    id: "hospitality-tourism",
    name: "Hospitality, Hotels and Restaurants",
    slug: "hospitality-tourism",
    iconName: "Utensils",
    description: "Hotel operations, culinary arts, front desk, catering, and guest experiences.",
    subcategories: [
      "Culinary & Chefs",
      "Front Office & Concierge",
      "Food & Beverage Service",
      "Hotel Management",
    ],
  },
  {
    id: "logistics-supply-chain",
    name: "Logistics, Supply Chain and Delivery",
    slug: "logistics-supply-chain",
    iconName: "Truck",
    description: "Warehouse management, freight forwarding, dispatch, and supply chain strategy.",
    subcategories: [
      "Supply Chain Planning",
      "Warehouse & Fulfillment",
      "Fleet & Dispatch Operations",
      "Procurement & Vendor Management",
    ],
  },
  {
    id: "construction-real-estate",
    name: "Construction and Real Estate",
    slug: "construction-real-estate",
    iconName: "Hammer",
    description: "Site engineering, project management, property sales, and architecture.",
    subcategories: [
      "Site Supervision & Engineering",
      "Architecture & Urban Planning",
      "Real Estate Advisory & Sales",
      "Safety & Quality Inspection",
    ],
  },
  {
    id: "legal-compliance",
    name: "Legal and Compliance",
    slug: "legal-compliance",
    iconName: "Scale",
    description: "Corporate counsel, contract law, litigation, intellectual property, and regulatory compliance.",
    subcategories: [
      "Corporate Legal Counsel",
      "Regulatory Compliance & Risk",
      "Contract Drafting & Management",
      "Intellectual Property & Patents",
    ],
  },
  {
    id: "insurance",
    name: "Insurance",
    slug: "insurance",
    iconName: "Shield",
    description: "Actuarial science, underwriting, claims settlement, and policy distribution.",
    subcategories: [
      "Underwriting & Risk Assessment",
      "Claims Processing & Investigation",
      "Actuarial Science",
      "Insurance Advisory",
    ],
  },
  {
    id: "media-design-creative",
    name: "Media, Design and Creative",
    slug: "media-design-creative",
    iconName: "Palette",
    description: "Graphic design, video production, journalism, UX/UI, animation, and photography.",
    subcategories: [
      "Graphic Design & Illustration",
      "UI/UX Design",
      "Video Editing & Motion Graphics",
      "Journalism & Broadcasting",
    ],
  },
  {
    id: "agriculture-food-production",
    name: "Agriculture and Food Production",
    slug: "agriculture-food-production",
    iconName: "Wheat",
    description: "Agronomy, food technology, dairy science, organic farming, and agricultural trade.",
    subcategories: [
      "Agronomy & Crop Science",
      "Food Processing & Quality",
      "Farm Operations & Management",
      "Agri-Business & Trading",
    ],
  },
  {
    id: "security-facility-mgmt",
    name: "Security and Facility Management",
    slug: "security-facility-mgmt",
    iconName: "ShieldAlert",
    description: "Physical security, electronic surveillance, facility management, and safety protocols.",
    subcategories: [
      "Facility Operations",
      "Physical Security & Guarding",
      "Surveillance & Access Control",
      "Occupational Health & Safety",
    ],
  },
  {
    id: "research-science",
    name: "Research and Science",
    slug: "research-science",
    iconName: "Microscope",
    description: "Scientific research, chemical laboratories, biotechnology, and academic investigation.",
    subcategories: [
      "Biotechnology & Life Sciences",
      "Chemical & Material Research",
      "Data & Statistical Analysis",
      "Laboratory Operations",
    ],
  },
  {
    id: "travel-aviation",
    name: "Travel and Aviation",
    slug: "travel-aviation",
    iconName: "Plane",
    description: "Aviation engineering, cabin crew, ground handling, tourism, and ticketing.",
    subcategories: [
      "Cabin Crew & Ground Staff",
      "Flight Operations & Maintenance",
      "Travel Planning & Ticketing",
      "Tour Guiding & Management",
    ],
  },
  {
    id: "skilled-trades-technicians",
    name: "Skilled Trades and Technician Roles",
    slug: "skilled-trades-technicians",
    iconName: "Wrench",
    description: "Electricians, plumbers, HVAC technicians, automotive mechanics, and machine operators.",
    subcategories: [
      "Electrician & Wiring",
      "HVAC & Refrigeration",
      "Plumbing & Piping",
      "Automotive & Heavy Equipment",
      "CNC & Machine Operation",
    ],
  },
  {
    id: "nonprofit-social-impact",
    name: "Nonprofit and Social Impact",
    slug: "nonprofit-social-impact",
    iconName: "Heart",
    description: "NGO program management, community development, fundraising, and sustainability.",
    subcategories: [
      "Program & Field Management",
      "Fundraising & Grants",
      "Community Outreach",
      "Environmental Sustainability",
    ],
  },
  {
    id: "remote-freelance",
    name: "Remote and Freelance Opportunities",
    slug: "remote-freelance",
    iconName: "Laptop",
    description: "Distributed work, contract assignments, digital nomad roles, and freelance consulting.",
    subcategories: [
      "Freelance Writing & Translation",
      "Virtual Assistance",
      "Remote Consulting",
      "Contract Engineering",
    ],
  },
  {
    id: "internships-apprenticeships",
    name: "Internships and Apprenticeships",
    slug: "internships-apprenticeships",
    iconName: "BookOpen",
    description: "Student internships, graduate trainees, industrial training, and apprenticeships.",
    subcategories: [
      "Graduate Trainee (GET/MT)",
      "Technical Internship",
      "Summer & Winter Traineeships",
      "Apprenticeship Programs",
    ],
  },
  {
    id: "part-time-temporary",
    name: "Part-time and Temporary Work",
    slug: "part-time-temporary",
    iconName: "Clock",
    description: "Flexible hour roles, weekend shifts, temporary project staffing, and seasonal work.",
    subcategories: [
      "Weekend & Evening Shifts",
      "Event & Exhibition Staffing",
      "Seasonal Operations",
      "Temporary Assignment",
    ],
  },
];

export function getCategoryBySlug(slug: string): JobCategory | undefined {
  return ALL_JOB_CATEGORIES.find((cat) => cat.slug === slug);
}

export function getAllCategorySlugs(): string[] {
  return ALL_JOB_CATEGORIES.map((cat) => cat.slug);
}

export interface QualificationOption {
  id: string;
  label: string;
}

export const QUALIFICATION_LEVELS: QualificationOption[] = [
  { id: "all", label: "All Qualifications" },
  { id: "10th_pass", label: "10th Pass (High School)" },
  { id: "12th_pass", label: "12th Pass (Intermediate)" },
  { id: "diploma", label: "Diploma / Polytechnic" },
  { id: "graduate", label: "Graduate (B.Tech / B.Sc / B.Com / B.A)" },
  { id: "postgraduate", label: "Postgraduate (M.Tech / MBA / M.Sc / M.A)" },
  { id: "doctorate", label: "Doctorate / Ph.D" },
];

export const MAJOR_INDIAN_STATES = [
  "All States",
  "Maharashtra",
  "Karnataka",
  "Delhi NCR",
  "Telangana",
  "Tamil Nadu",
  "Uttar Pradesh",
  "Gujarat",
  "West Bengal",
  "Rajasthan",
  "Kerala",
  "Madhya Pradesh",
  "Bihar",
  "Punjab",
  "Haryana",
  "Odisha",
  "Assam",
];
