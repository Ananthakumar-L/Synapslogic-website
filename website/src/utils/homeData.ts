import heroTechImage from "@/assets/hero-tech.jpg";
import { autoCreateVersion } from "./versionControl";

export interface HomeData {
  hero: {
    title: string;
    description: string;
    primaryButtonText: string;
    secondaryButtonText: string;
    backgroundImage?: string;
  };
  trustedPartners: {
    title: string;
    enabled: boolean;
    partners: Array<{
      id: string;
      name: string;
      logoUrl: string;
      altText: string;
    }>;
  };
  about: {
    title: string;
    description: string;
    enabled: boolean;
    features: Array<{
      id: string;
      title: string;
      description: string;
      icon: string;
    }>;
    stats: Array<{
      id: string;
      number: string;
      label: string;
    }>;
  };
  services: {
    title: string;
    description: string;
  };
  cta: {
    title: string;
    description: string;
    buttonText: string;
  };
}

const STORAGE_KEY = "synapslogic.home.data";

const defaultHomeData: HomeData = {
  hero: {
    title: "Transform Your Vision into Digital Reality",
    description: "We craft cutting-edge web applications, mobile apps, and AI solutions that drive innovation and accelerate your business growth.",
    primaryButtonText: "Start Your Project",
    secondaryButtonText: "View Our Work",
    backgroundImage: heroTechImage
  },
  trustedPartners: {
    title: "Trusted by Leading Brands",
    enabled: true,
    partners: [
      {
        id: "google",
        name: "Google",
        logoUrl: "https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg",
        altText: "Google"
      },
      {
        id: "amazon",
        name: "Amazon",
        logoUrl: "https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg",
        altText: "Amazon"
      },
      {
        id: "microsoft",
        name: "Microsoft",
        logoUrl: "https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg",
        altText: "Microsoft"
      },
      {
        id: "ibm",
        name: "IBM",
        logoUrl: "https://upload.wikimedia.org/wikipedia/commons/5/51/IBM_logo.svg",
        altText: "IBM"
      },
      {
        id: "sass",
        name: "Sass",
        logoUrl: "https://upload.wikimedia.org/wikipedia/commons/9/96/Sass_Logo_Color.svg",
        altText: "Sass"
      },
      {
        id: "react",
        name: "React",
        logoUrl: "https://upload.wikimedia.org/wikipedia/commons/a/a7/React-icon.svg",
        altText: "React"
      }
    ]
  },
  about: {
    title: "Why Choose SynapsLogic?",
    description: "We combine technical expertise with creative vision to deliver solutions that not only meet your requirements but exceed your expectations.",
    enabled: true,
    features: [
      {
        id: "modern-tech",
        title: "Modern Technology",
        description: "Using cutting-edge technologies to deliver exceptional results",
        icon: "Code"
      },
      {
        id: "expert-team",
        title: "Expert Team", 
        description: "Skilled professionals dedicated to your success",
        icon: "Users"
      },
      {
        id: "fast-delivery",
        title: "Fast Delivery",
        description: "Quick turnaround times without compromising quality", 
        icon: "Zap"
      },
      {
        id: "reliable-solutions",
        title: "Reliable Solutions",
        description: "Robust and scalable solutions built to last",
        icon: "Shield"
      }
    ],
    stats: [
      { id: "projects", number: "50+", label: "Projects Completed" },
      { id: "clients", number: "20+", label: "Happy Clients" },
      { id: "experience", number: "3+", label: "Years Experience" },
      { id: "support", number: "24/7", label: "Support Available" }
    ]
  },
  services: {
    title: "Our Expertise",
    description: "Comprehensive technology solutions designed to transform your business"
  },
  cta: {
    title: "Ready to Build Something Amazing?",
    description: "Let's discuss your project and bring your ideas to life with our expert development team.",
    buttonText: "Get Free Consultation"
  }
};

function read(): HomeData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultHomeData;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return defaultHomeData;
    
    // Deep merge to ensure all new properties are included
    const mergedData = {
      ...defaultHomeData,
      ...parsed,
      hero: { ...defaultHomeData.hero, ...(parsed.hero || {}) },
      trustedPartners: { 
        ...defaultHomeData.trustedPartners, 
        ...(parsed.trustedPartners || {}),
        partners: parsed.trustedPartners?.partners || defaultHomeData.trustedPartners.partners
      },
      about: { 
        ...defaultHomeData.about, 
        ...(parsed.about || {}),
        features: parsed.about?.features || defaultHomeData.about.features,
        stats: parsed.about?.stats || defaultHomeData.about.stats
      },
      services: { ...defaultHomeData.services, ...(parsed.services || {}) },
      cta: { ...defaultHomeData.cta, ...(parsed.cta || {}) }
    };
    
    return mergedData;
  } catch {
    return defaultHomeData;
  }
}

function write(data: HomeData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function getHomeData(): HomeData {
  return read();
}

export function saveHomeData(data: HomeData) {
  write(data);
}

export function resetHomeData() {
  write(defaultHomeData);
}

export default { getHomeData, saveHomeData, resetHomeData };