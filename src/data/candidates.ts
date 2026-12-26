import type { PlatformCandidate } from '../types/platform';

export const DEMO_CANDIDATES: PlatformCandidate[] = [
  {
    id: 'cand-aarav-kulkarni',
    electionId: 'el-campus-senate-2027',
    fullName: 'Aarav Kulkarni',
    position: 'Student Senate President',
    organization: 'Northbridge Institute of Technology',
    avatarColor: '#4338CA',
    shortBio: 'Third-year engineering senator focused on transparent club budgets and extended library access.',
    biography:
      'Aarav has served two terms as Department Representative, coordinating the annual open-data budget summary and establishing peer mentoring circles across first-year cohorts.',
    experience: [
      'Department Representative, Computer Engineering (2025–2026)',
      'Treasurer, Student Technology Forum (2024–2025)',
      'Volunteer Coordinator, Annual Civic Debate Week',
    ],
    vision: 'A campus senate where every student can inspect funding decisions and track project milestones easily.',
    mission: 'Modernize student governance with clear quarterly reports, accessible feedback polls, and fairer lab scheduling.',
    priorities: [
      'Extend quiet study room hours during examination weeks',
      'Publish plain-language quarterly student council budgets',
      'Create a micro-grant track for interdisciplinary student clubs',
    ],
  },
  {
    id: 'cand-meera-iyer',
    electionId: 'el-campus-senate-2027',
    fullName: 'Meera Iyer',
    position: 'Student Senate President',
    organization: 'Northbridge Institute of Technology',
    avatarColor: '#7C3AED',
    shortBio: 'Campus sustainability lead advocating for solar transit shuttles and accessible mental wellness spaces.',
    biography:
      'Meera founded the Campus Green Initiative, uniting 400+ students to cut single-use plastics by half across campus dining halls and expand bicycle parking.',
    experience: [
      'President, Campus Green Initiative (2025–2026)',
      'Member, Academic Curriculum Review Board (2024–2026)',
      'Peer Wellness Ambassador, Student Support Office',
    ],
    vision: 'An inclusive, low-carbon campus designed around student health and everyday affordability.',
    mission: 'Bridge communication between student organizations and campus administration on sustainability and student welfare.',
    priorities: [
      'Expand subsidized evening shuttle routes near student hostels',
      'Upgrade accessible ramps and assistive signage across lecture halls',
      'Partner with local mentors for career readiness workshops',
    ],
  },
  {
    id: 'cand-rohan-nair',
    electionId: 'el-campus-senate-2027',
    fullName: 'Rohan Nair',
    position: 'Vice President of Student Affairs',
    organization: 'Northbridge Institute of Technology',
    avatarColor: '#0891B2',
    shortBio: 'Inter-collegiate athletics captain working to improve hostel maintenance response times and club spaces.',
    biography:
      'Rohan has represented the institute in national athletics while helping reorganize equipment-booking calendars used by 24 sports and cultural clubs.',
    experience: [
      'Captain, Institute Athletics Guild (2025–2026)',
      'Logistics Lead, Cultural & Arts Festival (2024–2025)',
      'Hostel Committee Liaison, Block C',
    ],
    vision: 'Responsive student services where maintenance requests and club bookings never stall important events.',
    mission: 'Deliver practical operational fixes across campus housing, sports facilities, and shared rehearsal rooms.',
    priorities: [
      'Digital queue tracking for hostel repair tickets',
      'Fairer shared studio schedules for smaller cultural clubs',
      'Upgrade hydration stations across athletic fields',
    ],
  },
  {
    id: 'cand-kavya-sharma',
    electionId: 'el-harborview-committee',
    fullName: 'Kavya Sharma',
    position: 'Committee Chairperson',
    organization: 'Harborview Residency Society',
    avatarColor: '#4338CA',
    shortBio: 'Architect and 8-year resident proposing phased solar rooftop savings and safer pedestrian walkways.',
    biography:
      'Kavya brings 12 years of sustainable architecture experience and previously chaired the society landscaping subcommittee without exceeding annual budget limits.',
    experience: [
      'Chair, Landscaping & Safety Subcommittee (2024–2026)',
      'Principal Architect, Civic Studio Partners',
      'Resident Representative, Tower B (2022–2024)',
    ],
    vision: 'Lower recurring maintenance costs through preventive engineering and well-lit community spaces.',
    mission: 'Run open monthly resident meetings with published vendor bids and clear repair timelines.',
    priorities: [
      'Phase-1 rooftop solar feasibility audit with resident Q&A',
      'Dedicated evening walking path lighting for seniors',
      'Transparent vendor quote comparison packets ahead of every AGM',
    ],
  },
  {
    id: 'cand-vikram-patel',
    electionId: 'el-harborview-committee',
    fullName: 'Vikram Patel',
    position: 'Committee Secretary',
    organization: 'Harborview Residency Society',
    avatarColor: '#059669',
    shortBio: 'Chartered accountant committed to timely audit disclosures and modernized visitor parking guidelines.',
    biography:
      'Vikram has advised housing cooperatives across the city on transparent reserve-fund accounting and dispute prevention for over a decade.',
    experience: [
      'Treasurer, Harborview Cultural Wing (2023–2025)',
      'Senior Audit Consultant, Meridian Accounting',
      'Member, Municipal Water Conservation Drive',
    ],
    vision: 'Zero surprise special levies backed by predictable five-year maintenance reserves.',
    mission: 'Keep society records accessible, digitized, and straightforward for every homeowner and tenant.',
    priorities: [
      'Quarterly reserve fund snapshots shared in plain English',
      'Balanced guest parking slots near community clubhouse',
      'Rainwater harvesting tank maintenance schedule',
    ],
  },
  {
    id: 'cand-sneha-joshi',
    electionId: 'el-meridian-council',
    fullName: 'Sneha Joshi',
    position: 'Employee Council Delegate',
    organization: 'Meridian Systems Pvt. Ltd.',
    avatarColor: '#7C3AED',
    shortBio: 'Staff product designer championing flexible hybrid schedules and stronger cross-team learning budgets.',
    biography:
      'Sneha has worked across product, accessibility, and engineering guilds for 6 years, leading company-wide design mentorship circles.',
    experience: [
      'Staff Product Designer, Meridian Systems (2023–Present)',
      'Co-lead, Accessibility Guild (2022–Present)',
      'Onboarding Buddy Program Coordinator',
    ],
    vision: 'A workplace where hybrid collaboration stays intentional, inclusive, and free of meeting burnout.',
    mission: 'Translate anonymous team pulse insights into clear, actionable policy proposals for leadership.',
    priorities: [
      'Protected focus-time blocks across engineering and design teams',
      'Annual stipend for certifications and external workshops',
      'Clearer internal mobility paths across departments',
    ],
  },
  {
    id: 'cand-dev-malhotra',
    electionId: 'el-meridian-council',
    fullName: 'Dev Malhotra',
    position: 'Employee Council Delegate',
    organization: 'Meridian Systems Pvt. Ltd.',
    avatarColor: '#0891B2',
    shortBio: 'Backend platform lead advocating transparent parental leave guidance and commuter stipends.',
    biography:
      'Dev has helped scale distributed platform teams across Pune and Bengaluru while mentoring early-career developers on sustainable on-call practices.',
    experience: [
      'Lead Backend Engineer, Meridian Systems (2022–Present)',
      'Chair, Engineering On-Call Fairness Review',
      'Technical Mentor, Women in Systems Cohort',
    ],
    vision: 'Healthy operational standards and practical benefits that genuinely support growing teams.',
    mission: 'Represent both in-office and remote engineers equally during annual workplace policy reviews.',
    priorities: [
      'Public transport and EV charging support at office campuses',
      'Structured handoff guidelines for balanced on-call rotations',
      'Streamlined equipment refresh cycles',
    ],
  },
  {
    id: 'cand-priya-verma',
    electionId: 'el-uni-alumni-board',
    fullName: 'Priya Verma',
    position: 'Alumni Advisory Member',
    organization: 'Westfield State University Alumni',
    avatarColor: '#4338CA',
    shortBio: 'Biomedical researcher building scholarship pipelines for first-generation graduate students.',
    biography:
      'An alumna from the class of 2016, Priya has mentored 30+ undergraduates into research fellowships and coordinated regional alumni chapters.',
    experience: [
      'Senior Research Fellow, BioCore Labs (2021–Present)',
      'Regional Chapter Lead, Westfield Alumni (2022–2026)',
      'Scholarship Selection Committee Reviewer',
    ],
    vision: 'An active global alumni network creating tangible academic mentorship and career doors.',
    mission: 'Connect graduates across industries directly with students through structured quarterly clinics.',
    priorities: [
      'Double first-generation undergraduate summer research stipends',
      'Host virtual mock-interview panels ahead of placement season',
      'Maintain an opt-in alumni mentorship directory',
    ],
  },
  {
    id: 'cand-nikhil-rao',
    electionId: 'el-uni-alumni-board',
    fullName: 'Nikhil Rao',
    position: 'Alumni Advisory Member',
    organization: 'Westfield State University Alumni',
    avatarColor: '#D97706',
    shortBio: 'Civic technology founder helping connect alumni startups with university innovation labs.',
    biography:
      'Nikhil co-founded two public-sector software ventures after graduating in 2014 and currently advises the university entrepreneurship cell.',
    experience: [
      'Co-founder, OpenCivic Systems (2019–Present)',
      'Advisor, Westfield Innovation Hub (2023–Present)',
      'Guest Lecturer, Product & Ethics Seminar',
    ],
    vision: 'Practical bridge-building between university research and responsible community startups.',
    mission: 'Offer early-career founders honest guidance, workspace access, and ethical product review.',
    priorities: [
      'Semester-long alumni office hours for student founders',
      'Expand open-source fellowship grants',
      'Transparent annual alumni showcase reports',
    ],
  },
  {
    id: 'cand-aditi-menon',
    electionId: 'el-library-hours-poll',
    fullName: 'Option A: Extended Sunday Hours',
    position: 'Weekend Schedule Proposal',
    organization: 'Oakridge Civic Forum',
    avatarColor: '#059669',
    shortBio: 'Open reading rooms and study booths from 8:00 AM to 8:00 PM on Sundays with evening volunteer shifts.',
    biography:
      'This illustrative poll option proposes keeping main reading rooms and quiet desks open later on Sundays to accommodate working learners and students preparing for exams.',
    experience: [
      'Estimated staffing: 2 library coordinators + 3 community volunteers',
      'Covers study booths, Wi-Fi lounge, and book return kiosk',
    ],
    vision: 'Consistent weekend civic access for learners of every age group.',
    mission: 'Maximize existing municipal library spaces during peak Sunday study demand.',
    priorities: [
      'Keep main quiet zone open until 8:00 PM on Sundays',
      'Run rotating volunteer story-time mornings for children',
      'Offer reserved group project tables online',
    ],
  },
  {
    id: 'cand-library-sat',
    electionId: 'el-library-hours-poll',
    fullName: 'Option B: Late Saturday Evenings',
    position: 'Weekend Schedule Proposal',
    organization: 'Oakridge Civic Forum',
    avatarColor: '#0891B2',
    shortBio: 'Shift extended budget toward Saturday nights until 9:30 PM while maintaining Sunday daytime hours.',
    biography:
      'This illustrative poll option prioritizes Saturday evening community lectures, maker-space workshops, and quiet reading access.',
    experience: [
      'Estimated staffing: 3 library coordinators + facility security',
      'Includes acoustic reading terrace lighting upgrade',
    ],
    vision: 'Turn Saturday evenings into a vibrant neighborhood learning hub.',
    mission: 'Balance staff rest schedules while widening Saturday cultural and study programming.',
    priorities: [
      'Open library until 9:30 PM every Saturday',
      'Host monthly local author talks and book swaps',
      'Keep standard 10:00 AM – 5:00 PM Sunday hours',
    ],
  },
  {
    id: 'cand-tara-bose',
    electionId: 'el-metro-lens-curator',
    fullName: 'Tara Bose',
    position: 'Exhibition Curator (2026)',
    organization: 'Metro Lens Collective',
    avatarColor: '#7C3AED',
    shortBio: 'Documentary photographer curating urban architecture and everyday street stories across the region.',
    biography:
      'Tara has organized 9 independent photo exhibitions featuring emerging neighborhood photographers and bilingual gallery guides.',
    experience: [
      'Lead Curator, City Transit Stories (2025)',
      'Editorial Photographer, Regional Arts Review',
      'Mentor, Youth Darkroom Workshop',
    ],
    vision: 'Approachable community exhibitions showcasing underrepresented local voices.',
    mission: 'Deliver free-entry photography shows accompanied by live artist walkthroughs.',
    priorities: [
      'Reserve 40% gallery wall space for first-time exhibitors',
      'Provide audio descriptions for every featured photograph',
      'Publish a community-funded exhibition booklet',
    ],
  },
  {
    id: 'cand-kabir-sethi',
    electionId: 'el-metro-lens-curator',
    fullName: 'Kabir Sethi',
    position: 'Exhibition Curator (2026)',
    organization: 'Metro Lens Collective',
    avatarColor: '#4338CA',
    shortBio: 'Analog print archivist highlighting heritage markets, monsoon light, and classic film craft.',
    biography:
      'Kabir oversees a shared community darkroom and has spent 7 years archiving regional street photography onto open-access digital catalogs.',
    experience: [
      'Archivist, Heritage Frame Initiative (2021–Present)',
      'Co-organizer, Monsoon Print Fair (2024–2025)',
      'Judge, Student Photo Essay Prize',
    ],
    vision: 'Preserve local cultural memory while teaching accessible analog and digital storytelling.',
    mission: 'Build tactile print exhibitions that invite visitors to slow down and reflect.',
    priorities: [
      'Hands-on weekend printmaking demo tables',
      'Digital catalog archived openly for future members',
      'Outdoor pop-up display in the central courtyard',
    ],
  },
  {
    id: 'cand-farah-khan',
    electionId: 'el-greenway-park-2026',
    fullName: 'Farah Khan',
    position: 'Community Coordinator',
    organization: 'Riverbend Neighborhood Coalition',
    avatarColor: '#059669',
    shortBio: 'Urban botanist leading native tree planting drives and accessible community garden beds.',
    biography:
      'Farah has organized 18 weekend park cleanups and secured shaded benches along the river trail through collaborative resident planning.',
    experience: [
      'Lead Volunteer, Riverbend Canopy Project (2023–2026)',
      'Consultant, Native Pollinator Gardens',
      'Coordinator, Weekend Compost Exchange',
    ],
    vision: 'Thriving shaded green corridors designed for families, cyclists, and older residents alike.',
    mission: 'Keep neighborhood revitalization grounded in resident feedback and transparent spending.',
    priorities: [
      'Plant 200 drought-resilient native shade trees',
      'Add wheelchair-accessible raised herb planters',
      'Monthly open garden maintenance mornings',
    ],
  },
  {
    id: 'cand-sanjay-kamat',
    electionId: 'el-greenway-park-2026',
    fullName: 'Sanjay Kamat',
    position: 'Community Coordinator',
    organization: 'Riverbend Neighborhood Coalition',
    avatarColor: '#D97706',
    shortBio: 'Civil engineer prioritizing rainwater drainage, safe cycling markings, and clear park signage.',
    biography:
      'Sanjay spent 15 years designing municipal footpaths and storm-water swales and volunteers weekends teaching neighborhood safety audits.',
    experience: [
      'Safety Lead, Safe Streets Coalition (2022–2026)',
      'Senior Civil Engineer, Urban Grid Associates',
      'Organizer, School Crossing Awareness Drive',
    ],
    vision: 'Clean, flood-resilient parks and safer pedestrian routes connecting nearby schools.',
    mission: 'Deliver measurable engineering upgrades with clear seasonal upkeep checklists.',
    priorities: [
      'Clear storm-water channels before monsoon season',
      'Repaint reflective cycle lane boundaries',
      'Install bilingual park direction signs',
    ],
  },
];

export function getCandidateById(id: string): PlatformCandidate | undefined {
  return DEMO_CANDIDATES.find((candidate) => candidate.id === id);
}

export function getCandidatesForElection(electionId: string): PlatformCandidate[] {
  return DEMO_CANDIDATES.filter((candidate) => candidate.electionId === electionId);
}
