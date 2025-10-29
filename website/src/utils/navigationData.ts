import { autoCreateVersion } from "./versionControl";

export interface NavigationItem {
  name: string;
  path: string;
}

export interface NavigationData {
  logo: {
    src: string;
    alt: string;
    text: string;
  };
  navItems: NavigationItem[];
  getStartedButton: {
    text: string;
    path: string;
  };
}

export interface FooterData {
  companyInfo: {
    logo: {
      src: string;
      alt: string;
    };
    name: string;
    description: string;
    location: string;
  };
  quickLinks: {
    title: string;
    links: NavigationItem[];
  };
  contact: {
    title: string;
    email: string;
    phone: string;
  };
  copyright: string;
}

export interface NavigationFooterData {
  navigation: NavigationData;
  footer: FooterData;
}

const STORAGE_KEY = "synapslogic.navigation.footer.data";

const defaultNavigationFooterData: NavigationFooterData = {
  navigation: {
    logo: {
      src: "/lovable-uploads/2c794bc3-b6ce-4d79-ba05-f1033e8d500c.png",
      alt: "SynapsLogic Logo",
      text: "SynapsLogic"
    },
    navItems: [
      { name: "Home", path: "/" },
      { name: "Services", path: "/services" },
      { name: "Careers", path: "/careers" },
      { name: "Contact", path: "/contact" }
    ],
    getStartedButton: {
      text: "Get Started",
      path: "/contact"
    }
  },
  footer: {
    companyInfo: {
      logo: {
        src: "/lovable-uploads/2c794bc3-b6ce-4d79-ba05-f1033e8d500c.png",
        alt: "SynapsLogic Logo"
      },
      name: "SynapsLogic",
      description: "Professional tech solutions including Web Development, App Development & AI Services. Creating innovative digital experiences since July 2025.",
      location: "Coimbatore, Tamil Nadu, India"
    },
    quickLinks: {
      title: "Quick Links",
      links: [
        { name: "Home", path: "/" },
        { name: "Services", path: "/services" },
        { name: "Contact", path: "/contact" }
      ]
    },
    contact: {
      title: "Contact",
      email: "synapslogic49@gmail.com",
      phone: "+91 7810085629"
    },
    copyright: "© 2025 SynapsLogic. All rights reserved."
  }
};

function read(): NavigationFooterData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultNavigationFooterData;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return defaultNavigationFooterData;
    return { ...defaultNavigationFooterData, ...parsed };
  } catch {
    return defaultNavigationFooterData;
  }
}

function write(data: NavigationFooterData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function getNavigationFooterData(): NavigationFooterData {
  return read();
}

export function saveNavigationFooterData(data: NavigationFooterData) {
  write(data);
}

export function resetNavigationFooterData() {
  write(defaultNavigationFooterData);
}

export default { getNavigationFooterData, saveNavigationFooterData, resetNavigationFooterData };