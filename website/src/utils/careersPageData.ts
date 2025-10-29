import { autoCreateVersion } from "./versionControl";

export interface JobPosition {
  id: string;
  title: string;
  type: "full-time" | "internship" | "contract";
  department: string;
  location: string;
  requirements: string[];
  responsibilities: string[];
  benefits: string[];
  isActive: boolean;
}

export interface CareersPageData {
  hero: {
    title: string;
    subtitle: string;
    description: string;
  };
  positions: JobPosition[];
  benefits: {
    title: string;
    description: string;
    items: Array<{
      title: string;
      description: string;
      icon?: string;
    }>;
  };
  culture: {
    title: string;
    description: string;
    values: string[];
  };
  application: {
    title: string;
    description: string;
    ctaText: string;
    roleOptions: string[];
  };
}

const STORAGE_KEY = "synapslogic.careers.data";

const defaultCareersData: CareersPageData = {
  hero: {
    title: "Join SynapsLogic",
    subtitle: "Careers",
    description: "Apply for full-time roles or internships. We're excited to meet talented people!"
  },
  positions: [
    {
      id: "frontend-developer",
      title: "Frontend Developer",
      type: "full-time",
      department: "Engineering",
      location: "Coimbatore / Remote",
      requirements: [
        "3+ years experience with React/Next.js",
        "Strong TypeScript skills",
        "Experience with modern CSS frameworks",
        "Knowledge of responsive design principles",
        "Familiarity with Git and version control"
      ],
      responsibilities: [
        "Build responsive web applications",
        "Collaborate with design team",
        "Optimize application performance",
        "Write clean, maintainable code",
        "Participate in code reviews"
      ],
      benefits: [
        "Competitive salary",
        "Flexible working hours",
        "Remote work options",
        "Learning budget",
        "Health insurance"
      ],
      isActive: true
    },
    {
      id: "fullstack-intern",
      title: "Full-Stack Development Intern",
      type: "internship",
      department: "Engineering",
      location: "Coimbatore / Remote",
      requirements: [
        "Currently pursuing CS/IT degree",
        "Basic knowledge of React and Node.js",
        "Understanding of databases (SQL/NoSQL)",
        "Good problem-solving skills",
        "Eager to learn and grow"
      ],
      responsibilities: [
        "Assist in web application development",
        "Work on small features and bug fixes",
        "Learn from senior developers",
        "Participate in team meetings",
        "Document your work"
      ],
      benefits: [
        "Mentorship program",
        "Flexible schedule",
        "Certificate of completion",
        "Potential full-time offer",
        "Real project experience"
      ],
      isActive: true
    }
  ],
  benefits: {
    title: "Why Work With Us?",
    description: "We offer competitive benefits and a great work environment",
    items: [
      {
        title: "Flexible Hours",
        description: "Work when you're most productive",
        icon: "Clock"
      },
      {
        title: "Remote Work",
        description: "Work from anywhere in India",
        icon: "MapPin"
      },
      {
        title: "Learning Budget",
        description: "Annual budget for courses and conferences",
        icon: "BookOpen"
      },
      {
        title: "Health Insurance",
        description: "Comprehensive health coverage",
        icon: "Shield"
      }
    ]
  },
  culture: {
    title: "Our Culture",
    description: "We believe in innovation, collaboration, and continuous learning.",
    values: [
      "Innovation First",
      "Collaborate Openly",
      "Learn Continuously",
      "Deliver Quality",
      "Respect Everyone"
    ]
  },
  application: {
    title: "Ready to Apply?",
    description: "Submit your application below and we'll get back to you within 48 hours.",
    ctaText: "Apply Now",
    roleOptions: [
      "Fullstack Developer",
      "UI/UX Designer",
      "Project Manager",
      "Software Developer",
      "Business Analyst",
      "Data Analyst",
      "Product Manager",
      "Assistant Product Manager",
      "Cloud Engineer",
      "Network Engineer"
    ]
  }
};

function read(): CareersPageData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultCareersData;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return defaultCareersData;
    return { ...defaultCareersData, ...parsed };
  } catch {
    return defaultCareersData;
  }
}

function write(data: CareersPageData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function getCareersPageData(): CareersPageData {
  return read();
}

export function saveCareersPageData(data: CareersPageData) {
  write(data);
}

export function resetCareersPageData() {
  write(defaultCareersData);
}

export default { getCareersPageData, saveCareersPageData, resetCareersPageData };