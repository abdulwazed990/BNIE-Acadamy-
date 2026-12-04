import { getAuth } from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getDocs,
  query,
  setDoc,
  where,
  writeBatch
} from "firebase/firestore";
import { db, sanitizeForFirestore } from "./firebase";
import { DiplomaSubjectRecord } from "../types";
import {
  BTEB_2022_ELECTRICAL_SUBJECTS,
  ELECTRICAL_2022_META,
  buildDiplomaSubjectId,
  getYearMetaFromSemester,
  sortDiplomaSubjects
} from "../data/electrical2022Catalog";

const COLLECTION_NAME = "diploma_subjects";
const LOCAL_STORAGE_KEY = "bnie_bteb_2022_electrical_67_v1";
export const ELECTRICAL_2022_UPDATED_EVENT = "bnie_electrical_2022_updated";

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write"
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  let currentUser: ReturnType<typeof getAuth>["currentUser"] = null;
  try {
    currentUser = getAuth().currentUser;
  } catch {
    currentUser = null;
  }

  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid ?? null,
      email: currentUser?.email ?? null,
      emailVerified: currentUser?.emailVerified ?? null,
      isAnonymous: currentUser?.isAnonymous ?? null,
      tenantId: currentUser?.tenantId ?? null,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email
        })) || []
    },
    operationType,
    path
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionTested = false;
async function testConnection(): Promise<void> {
  if (connectionTested || typeof window === "undefined") return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (error instanceof Error && error.message.includes("the client is offline")) {
      console.error("Please check your Firebase configuration.");
    }
  }
}

export function getLocalElectrical2022Subjects(): DiplomaSubjectRecord[] {
  if (typeof window === "undefined") {
    return sortDiplomaSubjects(BTEB_2022_ELECTRICAL_SUBJECTS);
  }
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return sortDiplomaSubjects(parsed as DiplomaSubjectRecord[]);
      }
    }
  } catch (e) {
    console.warn("Failed to read cached Electrical 2022 subjects:", e);
  }
  return sortDiplomaSubjects(BTEB_2022_ELECTRICAL_SUBJECTS);
}

function saveLocalElectrical2022Subjects(subjects: DiplomaSubjectRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    const sorted = sortDiplomaSubjects(subjects);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(sorted));
    window.dispatchEvent(new CustomEvent(ELECTRICAL_2022_UPDATED_EVENT, { detail: sorted }));
  } catch (e) {
    console.warn("Failed to cache Electrical 2022 subjects locally:", e);
  }
}

export async function fetchElectrical2022Subjects(): Promise<DiplomaSubjectRecord[]> {
  void testConnection();
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where("technologyCode", "==", ELECTRICAL_2022_META.technologyCode),
      where("regulation", "==", ELECTRICAL_2022_META.regulation)
    );
    const snap = await getDocs(q);

    if (snap.empty) {
      const batch = writeBatch(db);
      for (const subject of BTEB_2022_ELECTRICAL_SUBJECTS) {
        const ref = doc(db, COLLECTION_NAME, subject.id);
        batch.set(ref, sanitizeForFirestore(subject));
      }
      await batch.commit();
      saveLocalElectrical2022Subjects(BTEB_2022_ELECTRICAL_SUBJECTS);
      return sortDiplomaSubjects(BTEB_2022_ELECTRICAL_SUBJECTS);
    }

    const fetched: DiplomaSubjectRecord[] = [];
    snap.forEach((docSnap) => {
      fetched.push(docSnap.data() as DiplomaSubjectRecord);
    });
    const sorted = sortDiplomaSubjects(fetched);
    saveLocalElectrical2022Subjects(sorted);
    return sorted;
  } catch (error) {
    const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
    if (msg.includes("permission") || msg.includes("insufficient")) {
      handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
    }
    console.warn("Firestore read failed for Electrical 2022 curriculum, using local fallback:", error);
    return getLocalElectrical2022Subjects();
  }
}

export interface DiplomaSubjectInput {
  id?: string;
  subjectCode: string;
  subjectName: string;
  semesterNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  theoryHours: number;
  practicalHours: number;
  credits: number;
  displayOrder?: number;
}

export async function saveElectrical2022Subject(
  input: DiplomaSubjectInput,
  currentSubjects: DiplomaSubjectRecord[]
): Promise<DiplomaSubjectRecord[]> {
  const cleanCode = input.subjectCode.trim().slice(0, 24);
  const cleanName = input.subjectName.trim().slice(0, 160);
  if (!cleanCode || cleanCode.length < 2) {
    throw new Error("Subject code must be at least 2 characters.");
  }
  if (!cleanName || cleanName.length < 2) {
    throw new Error("Subject name must be at least 2 characters.");
  }

  const duplicate = currentSubjects.find(
    (s) => s.subjectCode.trim().toLowerCase() === cleanCode.toLowerCase() && s.id !== input.id
  );
  if (duplicate) {
    throw new Error(`Subject code ${cleanCode} already exists in ${duplicate.semesterLabel}.`);
  }

  const { yearNumber, yearLabel, semesterLabel } = getYearMetaFromSemester(input.semesterNumber);
  const existing = input.id ? currentSubjects.find((s) => s.id === input.id) : undefined;
  const now = new Date().toISOString();

  let docId = existing?.id || buildDiplomaSubjectId(cleanCode, input.semesterNumber);
  if (!existing && currentSubjects.some((s) => s.id === docId)) {
    docId = `${docId}-${Date.now().toString(36)}`;
  }
  docId = docId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 128);

  const sameSemesterCount = currentSubjects.filter(
    (s) => s.semesterNumber === input.semesterNumber && s.id !== docId
  ).length;

  const record: DiplomaSubjectRecord = {
    id: docId,
    technologyCode: ELECTRICAL_2022_META.technologyCode,
    technologyName: ELECTRICAL_2022_META.technologyName,
    regulation: ELECTRICAL_2022_META.regulation,
    yearNumber,
    yearLabel,
    semesterNumber: input.semesterNumber,
    semesterLabel,
    subjectCode: cleanCode,
    subjectName: cleanName,
    theoryHours: Math.min(24, Math.max(0, Number(input.theoryHours) || 0)),
    practicalHours: Math.min(48, Math.max(0, Number(input.practicalHours) || 0)),
    credits: Math.min(20, Math.max(0.5, Number(input.credits) || 1)),
    displayOrder: Math.min(
      999,
      Math.max(1, Math.round(Number(input.displayOrder) || sameSemesterCount + 1))
    ),
    createdAt: existing?.createdAt || now,
    updatedAt: now
  };

  const docPath = `${COLLECTION_NAME}/${record.id}`;
  try {
    await setDoc(doc(db, COLLECTION_NAME, record.id), sanitizeForFirestore(record));
  } catch (error) {
    handleFirestoreError(error, existing ? OperationType.UPDATE : OperationType.CREATE, docPath);
  }

  const updated = existing
    ? currentSubjects.map((s) => (s.id === record.id ? record : s))
    : [...currentSubjects, record];
  const sorted = sortDiplomaSubjects(updated);
  saveLocalElectrical2022Subjects(sorted);
  return sorted;
}

export async function deleteElectrical2022Subject(
  subjectId: string,
  currentSubjects: DiplomaSubjectRecord[]
): Promise<DiplomaSubjectRecord[]> {
  const docPath = `${COLLECTION_NAME}/${subjectId}`;
  try {
    await deleteDoc(doc(db, COLLECTION_NAME, subjectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }

  const updated = sortDiplomaSubjects(currentSubjects.filter((s) => s.id !== subjectId));
  saveLocalElectrical2022Subjects(updated);
  return updated;
}

export async function resetElectrical2022CatalogToOfficial(
  currentSubjects: DiplomaSubjectRecord[]
): Promise<DiplomaSubjectRecord[]> {
  const now = new Date().toISOString();
  const seedIds = new Set(BTEB_2022_ELECTRICAL_SUBJECTS.map((s) => s.id));
  try {
    const batch = writeBatch(db);
    for (const old of currentSubjects) {
      if (!seedIds.has(old.id)) {
        batch.delete(doc(db, COLLECTION_NAME, old.id));
      }
    }
    for (const seed of BTEB_2022_ELECTRICAL_SUBJECTS) {
      batch.set(
        doc(db, COLLECTION_NAME, seed.id),
        sanitizeForFirestore({ ...seed, updatedAt: now })
      );
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, COLLECTION_NAME);
  }

  const fresh = BTEB_2022_ELECTRICAL_SUBJECTS.map((s) => ({ ...s, updatedAt: now }));
  const sorted = sortDiplomaSubjects(fresh);
  saveLocalElectrical2022Subjects(sorted);
  return sorted;
}
