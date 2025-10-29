export interface WebsiteVersion {
  id: string;
  version: string;
  timestamp: string;
  description: string;
  data: {
    home: any;
    services: any;
    contact: any;
    careers: any;
    navigation: any;
  };
  isActive: boolean;
  createdBy: string;
}

const VERSIONS_STORAGE_KEY = "synapslogic.website.versions";
const CURRENT_VERSION_KEY = "synapslogic.website.currentVersion";

// Import all data utilities
import { getHomeData } from "./homeData";
import { getServicesPageData } from "./serviceData";
import { getContactData } from "./contactData";
import { getCareersPageData } from "./careersPageData";
import { getNavigationFooterData } from "./navigationData";

import { saveHomeData } from "./homeData";
import { saveServicesPageData } from "./serviceData";
import { saveContactData } from "./contactData";
import { saveCareersPageData } from "./careersPageData";
import { saveNavigationFooterData } from "./navigationData";

function generateVersionNumber(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hour = String(now.getHours()).padStart(2, '0');
  const minute = String(now.getMinutes()).padStart(2, '0');
  
  return `v${year}.${month}.${day}.${hour}${minute}`;
}

function readVersions(): WebsiteVersion[] {
  try {
    const raw = localStorage.getItem(VERSIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

function writeVersions(versions: WebsiteVersion[]) {
  localStorage.setItem(VERSIONS_STORAGE_KEY, JSON.stringify(versions));
}

function getCurrentVersionId(): string | null {
  return localStorage.getItem(CURRENT_VERSION_KEY);
}

function setCurrentVersionId(versionId: string) {
  localStorage.setItem(CURRENT_VERSION_KEY, versionId);
}

export function createVersion(description: string, createdBy: string = "Admin"): WebsiteVersion {
  const versions = readVersions();
  
  // Mark all previous versions as inactive
  versions.forEach(v => v.isActive = false);
  
  const newVersion: WebsiteVersion = {
    id: crypto.randomUUID(),
    version: generateVersionNumber(),
    timestamp: new Date().toISOString(),
    description,
    data: {
      home: getHomeData(),
      services: getServicesPageData(),
      contact: getContactData(),
      careers: getCareersPageData(),
      navigation: getNavigationFooterData()
    },
    isActive: true,
    createdBy
  };
  
  // Add new version to the beginning
  versions.unshift(newVersion);
  
  // Keep only last 20 versions (more storage for history)
  if (versions.length > 20) {
    versions.splice(20);
  }
  
  writeVersions(versions);
  setCurrentVersionId(newVersion.id);
  
  // Dispatch event to notify UI components
  window.dispatchEvent(new CustomEvent('versionUpdated'));
  
  return newVersion;
}

export function getVersions(): WebsiteVersion[] {
  return readVersions();
}

export function getVersion(versionId: string): WebsiteVersion | null {
  const versions = readVersions();
  return versions.find(v => v.id === versionId) || null;
}

export function getCurrentVersion(): WebsiteVersion | null {
  const currentId = getCurrentVersionId();
  if (!currentId) return null;
  return getVersion(currentId);
}

export function rollbackToVersion(versionId: string): boolean {
  const version = getVersion(versionId);
  if (!version) return false;
  
  try {
    // Restore all data from the version
    saveHomeData(version.data.home);
    saveServicesPageData(version.data.services);
    saveContactData(version.data.contact);
    saveCareersPageData(version.data.careers);
    saveNavigationFooterData(version.data.navigation);
    
    // Update version statuses
    const versions = readVersions();
    versions.forEach(v => v.isActive = v.id === versionId);
    writeVersions(versions);
    setCurrentVersionId(versionId);
    
    // Dispatch event to notify UI components
    window.dispatchEvent(new CustomEvent('versionUpdated'));
    
    return true;
  } catch (error) {
    console.error("Failed to rollback to version:", error);
    return false;
  }
}

export function upgradeToLatestVersion(): boolean {
  const versions = readVersions();
  if (versions.length === 0) return false;
  
  const latestVersion = versions[0]; // First item is the latest
  return rollbackToVersion(latestVersion.id);
}

export function deleteVersion(versionId: string): boolean {
  const versions = readVersions();
  const index = versions.findIndex(v => v.id === versionId);
  
  if (index === -1) return false;
  if (versions[index].isActive) return false; // Cannot delete active version
  
  versions.splice(index, 1);
  writeVersions(versions);
  
  // Dispatch event to notify UI components
  window.dispatchEvent(new CustomEvent('versionUpdated'));
  
  return true;
}

export function initializeVersionControl(): void {
  const versions = readVersions();
  const currentId = getCurrentVersionId();
  
  // If no versions exist or no current version is set, create initial version
  if (versions.length === 0 || !currentId || !versions.find(v => v.id === currentId)) {
    createVersion("Initial website version", "System");
  }
}

// Auto-create version when significant changes are made
export function autoCreateVersion(description: string): void {
  const lastVersion = getVersions()[0];
  
  // Only auto-create if last version is older than 1 hour
  if (!lastVersion || new Date().getTime() - new Date(lastVersion.timestamp).getTime() > 60 * 60 * 1000) {
    createVersion(description, "Auto-Save");
  }
}

export default {
  createVersion,
  getVersions,
  getVersion,
  getCurrentVersion,
  rollbackToVersion,
  upgradeToLatestVersion,
  deleteVersion,
  initializeVersionControl,
  autoCreateVersion
};