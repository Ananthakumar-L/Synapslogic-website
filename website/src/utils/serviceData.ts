import webDevIcon from "@/assets/web-dev-icon.jpg";
import appDevIcon from "@/assets/app-dev-icon.jpg";
import aiServicesIcon from "@/assets/ai-services-icon.jpg";
import { autoCreateVersion } from "./versionControl";

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  image?: string;
  features: string[];
  price?: string;
}

export interface ProcessStep {
  id: string;
  step: string;
  title: string;
  description: string;
}

export interface ServicesPageData {
  hero: {
    title: string;
    subtitle: string;
    description: string;
  };
  services: ServiceItem[];
  process: {
    title: string;
    subtitle: string;
    description: string;
    steps: ProcessStep[];
  };
  cta: {
    title: string;
    description: string;
    buttonText: string;
  };
}

const STORAGE_KEY = "synapslogic.services.data";

const defaultServicesPageData: ServicesPageData = {
  hero: {
    title: "Our Services",
    subtitle: "Our",
    description: "Comprehensive tech solutions tailored to transform your business and drive digital innovation"
  },
  services: [
    {
      id: "web-development",
      title: "Web Development",
      description: "Modern, responsive websites and web applications built with cutting-edge technologies",
      image: webDevIcon,
      features: [
        "Responsive Design",
        "Modern Frameworks (React, Next.js)",
        "SEO Optimization",
        "Performance Optimization",
        "E-commerce Solutions",
        "Content Management Systems"
      ],
      price: "Starting from ₹25,000"
    },
    {
      id: "app-development",
      title: "App Development",
      description: "Native and cross-platform mobile applications for iOS and Android platforms",
      image: appDevIcon,
      features: [
        "Native iOS & Android Apps",
        "Cross-platform Development",
        "UI/UX Design",
        "API Integration",
        "App Store Deployment",
        "Maintenance & Support"
      ],
      price: "Starting from ₹50,000"
    },
    {
      id: "ai-services",
      title: "AI Services",
      description: "Custom AI solutions and intelligent automation based on your specific requirements",
      image: aiServicesIcon,
      features: [
        "Custom AI Solutions",
        "Machine Learning Models",
        "Chatbot Development",
        "Data Analysis",
        "Process Automation",
        "Consultation & Strategy"
      ],
      price: "Custom Pricing"
    }
  ],
  process: {
    title: "Our Process",
    subtitle: "Our",
    description: "A streamlined approach to deliver exceptional results",
    steps: [
      {
        id: "discovery",
        step: "01",
        title: "Discovery",
        description: "Understanding your requirements and goals"
      },
      {
        id: "planning",
        step: "02", 
        title: "Planning",
        description: "Creating detailed project roadmap and timeline"
      },
      {
        id: "development",
        step: "03",
        title: "Development", 
        description: "Building your solution with regular updates"
      },
      {
        id: "delivery",
        step: "04",
        title: "Delivery",
        description: "Testing, deployment, and ongoing support"
      }
    ]
  },
  cta: {
    title: "Ready to Start Your Project?",
    description: "Contact us today to discuss your requirements and get a custom quote",
    buttonText: "Get Free Consultation"
  }
};

function read(): ServicesPageData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultServicesPageData;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return defaultServicesPageData;
    
    // Deep merge to ensure all new properties are included
    const mergedData = {
      ...defaultServicesPageData,
      ...parsed,
      hero: { ...defaultServicesPageData.hero, ...(parsed.hero || {}) },
      services: parsed.services || defaultServicesPageData.services,
      process: { 
        ...defaultServicesPageData.process, 
        ...(parsed.process || {}),
        steps: parsed.process?.steps || defaultServicesPageData.process.steps
      },
      cta: { ...defaultServicesPageData.cta, ...(parsed.cta || {}) }
    };
    
    return mergedData;
  } catch {
    return defaultServicesPageData;
  }
}

function write(data: ServicesPageData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function getServicesPageData(): ServicesPageData {
  return read();
}

export function saveServicesPageData(data: ServicesPageData) {
  write(data);
}

export function resetServicesPageData() {
  write(defaultServicesPageData);
}

// Legacy functions for backward compatibility
export function getServices(): ServiceItem[] {
  return read().services;
}

export function saveServices(list: ServiceItem[]) {
  const data = read();
  data.services = list;
  write(data);
}

export function resetServices() {
  write(defaultServicesPageData);
}

export default { getServices, saveServices, resetServices };
