import { promises as fs } from "node:fs";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), "data");

export interface StoredQuote {
  id: string;
  createdAt: string;
  origin: string;
  destination: string;
  equipment: string;
  weightLbs: number;
  commodity: string;
  pickupDate: string;
  contactName: string;
  company: string;
  email: string;
  phone: string;
  notes?: string;
  estimatedTotalUsd: number;
  estimatedLowUsd: number;
  estimatedHighUsd: number;
  distanceMiles: number;
  crossBorder: boolean;
  emailSent: boolean;
}

export interface StoredApplication {
  id: string;
  createdAt: string;
  fullName: string;
  email: string;
  phone: string;
  licenseClass: string;
  yearsExperience: number;
  endorsements: string[];
  preferredDivision: string;
  cleanAbstract: boolean;
  notes?: string;
  emailSent: boolean;
}

async function ensureDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readJsonArray<T>(filename: string): Promise<T[]> {
  await ensureDir();
  const fullPath = path.join(DATA_DIR, filename);
  try {
    const raw = await fs.readFile(fullPath, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function appendJsonArray<T>(filename: string, record: T): Promise<T[]> {
  const list = await readJsonArray<T>(filename);
  const next = [record, ...list].slice(0, 500);
  const fullPath = path.join(DATA_DIR, filename);
  const tmpPath = `${fullPath}.${Date.now()}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(next, null, 2), "utf8");
  await fs.rename(tmpPath, fullPath);
  return next;
}

export async function saveQuote(record: StoredQuote) {
  return appendJsonArray<StoredQuote>("quotes.json", record);
}

export async function listQuotes() {
  return readJsonArray<StoredQuote>("quotes.json");
}

export async function saveApplication(record: StoredApplication) {
  return appendJsonArray<StoredApplication>("applications.json", record);
}

export async function listApplications() {
  return readJsonArray<StoredApplication>("applications.json");
}
