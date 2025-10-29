import type { CareerApplication } from "@/utils/careersData";
import jsPDF from "jspdf";

export type DirectoryHandle = FileSystemDirectoryHandle;

export function isFileSystemAccessSupported(): boolean {
  return typeof window !== "undefined" && !!(window as any).showDirectoryPicker;
}

export async function pickDirectory(): Promise<DirectoryHandle | null> {
  if (!isFileSystemAccessSupported()) return null;
  try {
    const dir = await (window as any).showDirectoryPicker({ mode: "readwrite" });
    return dir as DirectoryHandle;
  } catch {
    return null;
  }
}

function makeSafeFilename(input: string): string {
  return input
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\-_.]/g, "")
    .slice(0, 80);
}

export async function exportApplicationJSON(app: CareerApplication, dir: DirectoryHandle): Promise<void> {
  const safeName = makeSafeFilename(app.fullName || "application");
  const timestamp = app.createdAtIso?.replace(/[:.]/g, "-") ?? new Date().toISOString().replace(/[:.]/g, "-");
  const filename = `${timestamp}_${safeName}_${app.id}.json`;

  const fileHandle = await dir.getFileHandle(filename, { create: true });
  const writable = await fileHandle.createWritable();
  await writable.write(new Blob([JSON.stringify(app, null, 2)], { type: "application/json" }));
  await writable.close();
}

export async function exportAllApplicationsJSON(apps: CareerApplication[], dir: DirectoryHandle): Promise<void> {
  for (const app of apps) {
    await exportApplicationJSON(app, dir);
  }
}

function addWrappedText(doc: jsPDF, text: string, x: number, y: number, maxWidth: number, lineHeight: number): number {
  const lines = doc.splitTextToSize(text, maxWidth);
  for (const line of lines) {
    doc.text(line, x, y);
    y += lineHeight;
  }
  return y;
}

export async function exportApplicationPDF(app: CareerApplication, dir: DirectoryHandle): Promise<void> {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 48;
  const lineHeight = 18;
  const maxWidth = 595.28 - margin * 2; // A4 width in pt minus margins

  doc.setFontSize(18);
  doc.text("SynapsLogic - Career Application", margin, 64);

  doc.setFontSize(12);
  let y = 96;
  y = addWrappedText(doc, `Submitted: ${new Date(app.createdAtIso).toLocaleString()}`, margin, y, maxWidth, lineHeight);
  y += 8;

  const rows: Array<[string, string]> = [
    ["Type", app.type],
    ["Full Name", app.fullName],
    ["Email", app.email],
    ["Phone", app.phone ?? "-"],
    ["Location", app.location ?? "-"],
    ["Role/Interest", app.roleOrInterest ?? "-"],
    ["Experience (years)", app.experienceYears?.toString() ?? "-"],
    ["Availability (months)", app.availabilityMonths?.toString() ?? "-"],
    ["Portfolio", app.portfolioUrl ?? "-"],
  ];

  for (const [label, value] of rows) {
    doc.setFont(undefined, "bold");
    y = addWrappedText(doc, `${label}:`, margin, y, maxWidth, lineHeight);
    doc.setFont(undefined, "normal");
    y = addWrappedText(doc, value, margin + 100, y - lineHeight, maxWidth - 100, lineHeight);
    y += 6;
    if (y > 780) {
      doc.addPage();
      y = margin;
    }
  }

  if (app.coverLetter) {
    y += 8;
    doc.setFont(undefined, "bold");
    y = addWrappedText(doc, "Cover Letter:", margin, y, maxWidth, lineHeight);
    doc.setFont(undefined, "normal");
    y = addWrappedText(doc, app.coverLetter, margin, y, maxWidth, lineHeight);
  }

  const safeName = (app.fullName || "application").toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9\-_.]/g, "").slice(0, 80);
  const timestamp = app.createdAtIso?.replace(/[:.]/g, "-") ?? new Date().toISOString().replace(/[:.]/g, "-");
  const filename = `${timestamp}_${safeName}_${app.id}.pdf`;

  const fileHandle = await dir.getFileHandle(filename, { create: true });
  const writable = await fileHandle.createWritable();
  const blob = doc.output("blob");
  await writable.write(blob);
  await writable.close();
}

export async function exportAllApplicationsPDF(apps: CareerApplication[], dir: DirectoryHandle): Promise<void> {
  for (const app of apps) {
    await exportApplicationPDF(app, dir);
  }
}

export async function appendApplicationToJson(app: CareerApplication, dir: DirectoryHandle): Promise<void> {
  const fileHandle = await dir.getFileHandle("applications.json", { create: true });
  let existing: CareerApplication[] = [];
  try {
    const file = await fileHandle.getFile();
    const text = await file.text();
    const parsed = JSON.parse(text || "[]");
    existing = Array.isArray(parsed) ? parsed : [];
  } catch {
    existing = [];
  }
  existing.unshift(app);
  const writable = await fileHandle.createWritable();
  await writable.write(new Blob([JSON.stringify(existing, null, 2)], { type: "application/json" }));
  await writable.close();
}

export function downloadApplicationsJson(apps: CareerApplication[], filename = "applications.json"): void {
  const blob = new Blob([JSON.stringify(apps, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}


