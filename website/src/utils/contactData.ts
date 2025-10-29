import { autoCreateVersion } from "./versionControl";

export interface ContactInfo {
  icon?: string;
  title: string;
  value: string;
  action?: string | null;
  description: string;
}

export interface FAQ {
  question: string;
  answer: string;
}

export interface ContactData {
  hero: {
    title: string;
    subtitle: string;
    description: string;
  };
  contactInfo: ContactInfo[];
  faqs: FAQ[];
  cta: {
    title: string;
    description: string;
    buttonText: string;
  };
  directContact: {
    title: string;
    description: string;
    emailText: string;
    phoneText: string;
    email: string;
    phone: string;
  };
  projectForm: {
    title: string;
    description: string;
    steps: Array<{
      number: string;
      title: string;
      description: string;
    }>;
    responseInfo: {
      title: string;
      description: string;
    };
    budgetOptions: Array<{
      value: string;
      label: string;
    }>;
    projectTypeOptions: Array<{
      value: string;
      label: string;
    }>;
    timelineOptions: Array<{
      value: string;
      label: string;
    }>;
  };
}

const STORAGE_KEY = "synapslogic.contact.data";

const defaultContactData: ContactData = {
  hero: {
    title: "Get in Touch",
    subtitle: "Contact Us",
    description: "Ready to transform your ideas into reality? Let's discuss your project and explore how we can help you achieve your goals."
  },
  contactInfo: [
    {
      title: "Email",
      value: "synapslogic49@gmail.com",
      action: "mailto:synapslogic49@gmail.com",
      description: "Drop us a line anytime"
    },
    {
      title: "Phone",
      value: "+91 7810085629",
      action: "tel:+917810085629",
      description: "Call us for immediate assistance"
    },
    {
      title: "Location",
      value: "Coimbatore, Tamil Nadu",
      action: "https://maps.google.com/?q=Coimbatore",
      description: "Visit our office or work remotely"
    },
    {
      title: "Business Hours",
      value: "Mon - Sat: 9:00 AM - 7:00 PM",
      action: null,
      description: "We're available during these hours"
    }
  ],
  faqs: [
    {
      question: "What services does SynapsLogic offer?",
      answer: "We specialize in Web Development, App Development, and AI Services. Our team creates custom solutions tailored to your business needs."
    },
    {
      question: "How long does a typical project take?",
      answer: "Project timelines vary based on complexity. Web projects typically take 2-8 weeks, mobile apps 4-12 weeks, and AI solutions are custom scoped."
    },
    {
      question: "Do you provide ongoing support?",
      answer: "Yes! We offer comprehensive maintenance and support packages to ensure your solutions remain updated and perform optimally."
    },
    {
      question: "What's your development process?",
      answer: "We follow an agile approach: Discovery → Planning → Development → Testing → Deployment → Support. You'll receive regular updates throughout."
    },
    {
      question: "Can you work with existing systems?",
      answer: "Absolutely! We're experienced in integrating with existing platforms, APIs, and databases to enhance your current infrastructure."
    },
    {
      question: "Do you offer custom AI solutions?",
      answer: "Yes, we develop custom AI solutions including chatbots, machine learning models, data analysis tools, and process automation systems."
    }
  ],
  cta: {
    title: "Ready to Start Your Project?",
    description: "Let's turn your vision into reality. Contact us today for a free consultation.",
    buttonText: "Start Your Project"
  },
  directContact: {
    title: "Prefer Direct Contact?",
    description: "Reach out to us directly via email or phone for immediate assistance",
    emailText: "Send Email",
    phoneText: "Call Now",
    email: "synapslogic49@gmail.com",
    phone: "+917810085629"
  },
  projectForm: {
    title: "Start Your Project Today",
    description: "Fill out our project inquiry form and we'll get back to you within 24 hours with a detailed proposal and timeline.",
    steps: [
      {
        number: "1",
        title: "Project Analysis",
        description: "We review your requirements and provide initial feedback"
      },
      {
        number: "2", 
        title: "Free Consultation",
        description: "Schedule a call to discuss your project in detail"
      },
      {
        number: "3",
        title: "Custom Proposal",
        description: "Receive a detailed proposal with timeline and pricing"
      }
    ],
    responseInfo: {
      title: "Quick Response",
      description: "We typically respond to all inquiries within 2-4 hours during business hours"
    },
    budgetOptions: [
      { value: "5k-25k", label: "₹5,000 - ₹25,000" },
      { value: "25k-50k", label: "₹25,000 - ₹50,000" },
      { value: "50k-1l", label: "₹50,000 - ₹1,00,000" },
      { value: "1l-2l", label: "₹1,00,000 - ₹2,00,000" },
      { value: "2l-5l", label: "₹2,00,000 - ₹5,00,000" },
      { value: "5l-10l", label: "₹5,00,000 - ₹10,00,000" },
      { value: "above-10l", label: "Above ₹10,00,000" }
    ],
    projectTypeOptions: [
      { value: "web-development", label: "Web Development" },
      { value: "app-development", label: "App Development" },
      { value: "ai-services", label: "AI Services" },
      { value: "consulting", label: "Consulting" },
      { value: "other", label: "Other" }
    ],
    timelineOptions: [
      { value: "asap", label: "ASAP" },
      { value: "1-month", label: "Within 1 month" },
      { value: "2-3-months", label: "2-3 months" },
      { value: "3-6-months", label: "3-6 months" },
      { value: "flexible", label: "Flexible" }
    ]
  }
};

function read(): ContactData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultContactData;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return defaultContactData;
    return { ...defaultContactData, ...parsed };
  } catch {
    return defaultContactData;
  }
}

function write(data: ContactData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function getContactData(): ContactData {
  return read();
}

export function saveContactData(data: ContactData) {
  write(data);
}

export function resetContactData() {
  write(defaultContactData);
}

export default { getContactData, saveContactData, resetContactData };