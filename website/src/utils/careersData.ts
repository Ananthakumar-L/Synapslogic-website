export type ApplicationType = "job" | "internship";

export interface CareerApplication {
  id: string;
  createdAtIso: string;
  type: ApplicationType;
  fullName: string;
  email: string;
  phone?: string;
  location?: string;
  roleOrInterest?: string;
  experienceYears?: number;
  availabilityMonths?: number;
  portfolioUrl?: string;
  coverLetter?: string;
}

const STORAGE_KEY = "synapslogic.careers.applications";

function readAll(): CareerApplication[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAll(applications: CareerApplication[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
}

export function saveApplication(app: Omit<CareerApplication, "id" | "createdAtIso">): CareerApplication {
  const newApp: CareerApplication = {
    ...app,
    id: crypto.randomUUID(),
    createdAtIso: new Date().toISOString(),
  };
  const all = readAll();
  all.unshift(newApp);
  writeAll(all);
  return newApp;
}

export function listApplications(): CareerApplication[] {
  return readAll();
}

export function clearApplications(): void {
  writeAll([]);
}


