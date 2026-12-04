import { DiplomaSubjectRecord, SubjectGrade, getDiplomaGradePointFromMarks, getDiplomaLetterGrade } from "../types";

export const ELECTRICAL_2022_META = {
  technologyCode: "67",
  technologyName: "Electrical Technology",
  regulation: "2022",
  regulationTitle: "BTEB Diploma in Engineering Regulation 2022 (Probidhan-2022)",
  duration: "4 Years",
  totalSemesters: 8
} as const;

export const DIPLOMA_YEARS = [
  { yearNumber: 1 as const, yearLabel: "1st Year" as const, transcriptYear: "FIRST YEAR" as const, semesters: [1, 2] as const },
  { yearNumber: 2 as const, yearLabel: "2nd Year" as const, transcriptYear: "SECOND YEAR" as const, semesters: [3, 4] as const },
  { yearNumber: 3 as const, yearLabel: "3rd Year" as const, transcriptYear: "THIRD YEAR" as const, semesters: [5, 6] as const },
  { yearNumber: 4 as const, yearLabel: "4th Year" as const, transcriptYear: "FOURTH YEAR" as const, semesters: [7, 8] as const }
];

export const DIPLOMA_SEMESTERS = [
  { semesterNumber: 1 as const, semesterLabel: "1st Semester", yearNumber: 1 as const, yearLabel: "1st Year" as const },
  { semesterNumber: 2 as const, semesterLabel: "2nd Semester", yearNumber: 1 as const, yearLabel: "1st Year" as const },
  { semesterNumber: 3 as const, semesterLabel: "3rd Semester", yearNumber: 2 as const, yearLabel: "2nd Year" as const },
  { semesterNumber: 4 as const, semesterLabel: "4th Semester", yearNumber: 2 as const, yearLabel: "2nd Year" as const },
  { semesterNumber: 5 as const, semesterLabel: "5th Semester", yearNumber: 3 as const, yearLabel: "3rd Year" as const },
  { semesterNumber: 6 as const, semesterLabel: "6th Semester", yearNumber: 3 as const, yearLabel: "3rd Year" as const },
  { semesterNumber: 7 as const, semesterLabel: "7th Semester", yearNumber: 4 as const, yearLabel: "4th Year" as const },
  { semesterNumber: 8 as const, semesterLabel: "8th Semester", yearNumber: 4 as const, yearLabel: "4th Year" as const }
];

export function getYearMetaFromSemester(semesterNumber: number): {
  yearNumber: 1 | 2 | 3 | 4;
  yearLabel: "1st Year" | "2nd Year" | "3rd Year" | "4th Year";
  semesterLabel: string;
} {
  const found = DIPLOMA_SEMESTERS.find((s) => s.semesterNumber === semesterNumber) || DIPLOMA_SEMESTERS[0];
  return {
    yearNumber: found.yearNumber,
    yearLabel: found.yearLabel,
    semesterLabel: found.semesterLabel
  };
}

export function getTranscriptYearFromNumber(yearNumber: number): string {
  switch (yearNumber) {
    case 1:
      return "FIRST YEAR";
    case 2:
      return "SECOND YEAR";
    case 3:
      return "THIRD YEAR";
    default:
      return "FOURTH YEAR";
  }
}

export function buildDiplomaSubjectId(subjectCode: string, semesterNumber: number): string {
  const cleanCode = subjectCode.trim().replace(/[^a-zA-Z0-9_-]/g, "").toLowerCase() || "sub";
  return `bteb-2022-67-s${semesterNumber}-${cleanCode}`;
}

interface SeedEntry {
  semesterNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  subjectCode: string;
  subjectName: string;
  theoryHours: number;
  practicalHours: number;
  credits: number;
  displayOrder: number;
}

const RAW_BTEB_2022_ELECTRICAL_ENTRIES: SeedEntry[] = [
  // ==================== 1ST YEAR ====================
  // 1st Semester (Verified Official BTEB Probidhan-2022)
  { semesterNumber: 1, subjectCode: "26711", subjectName: "Basic Electricity", theoryHours: 3, practicalHours: 3, credits: 4, displayOrder: 1 },
  { semesterNumber: 1, subjectCode: "26712", subjectName: "Electrical Engineering Materials", theoryHours: 2, practicalHours: 0, credits: 2, displayOrder: 2 },
  { semesterNumber: 1, subjectCode: "25711", subjectName: "Bangla-I", theoryHours: 2, practicalHours: 0, credits: 2, displayOrder: 3 },
  { semesterNumber: 1, subjectCode: "25712", subjectName: "English-I", theoryHours: 2, practicalHours: 0, credits: 2, displayOrder: 4 },
  { semesterNumber: 1, subjectCode: "25911", subjectName: "Mathematics-I", theoryHours: 3, practicalHours: 3, credits: 4, displayOrder: 5 },
  { semesterNumber: 1, subjectCode: "25912", subjectName: "Physics-I", theoryHours: 3, practicalHours: 3, credits: 4, displayOrder: 6 },
  { semesterNumber: 1, subjectCode: "21011", subjectName: "Engineering Drawing", theoryHours: 0, practicalHours: 6, credits: 2, displayOrder: 7 },
  { semesterNumber: 1, subjectCode: "25812", subjectName: "Physical Education & Life Skill Development", theoryHours: 0, practicalHours: 3, credits: 1, displayOrder: 8 },

  // 2nd Semester (Verified Official BTEB Probidhan-2022)
  { semesterNumber: 2, subjectCode: "26721", subjectName: "Electrical Circuits-I", theoryHours: 3, practicalHours: 3, credits: 4, displayOrder: 1 },
  { semesterNumber: 2, subjectCode: "26722", subjectName: "Electrical Engineering Drawing", theoryHours: 1, practicalHours: 6, credits: 3, displayOrder: 2 },
  { semesterNumber: 2, subjectCode: "26811", subjectName: "Basic Electronics", theoryHours: 2, practicalHours: 3, credits: 3, displayOrder: 3 },
  { semesterNumber: 2, subjectCode: "25721", subjectName: "Bangla-II", theoryHours: 2, practicalHours: 0, credits: 2, displayOrder: 4 },
  { semesterNumber: 2, subjectCode: "25722", subjectName: "English-II", theoryHours: 2, practicalHours: 0, credits: 2, displayOrder: 5 },
  { semesterNumber: 2, subjectCode: "25921", subjectName: "Mathematics-II", theoryHours: 3, practicalHours: 3, credits: 4, displayOrder: 6 },
  { semesterNumber: 2, subjectCode: "25922", subjectName: "Physics-II", theoryHours: 3, practicalHours: 3, credits: 4, displayOrder: 7 },

  // ==================== 2ND YEAR ====================
  // 3rd Semester (Verified Official BTEB Probidhan-2022)
  { semesterNumber: 3, subjectCode: "26731", subjectName: "Electrical Circuits-II", theoryHours: 3, practicalHours: 3, credits: 4, displayOrder: 1 },
  { semesterNumber: 3, subjectCode: "26732", subjectName: "Electrical Appliances", theoryHours: 2, practicalHours: 3, credits: 3, displayOrder: 2 },
  { semesterNumber: 3, subjectCode: "26833", subjectName: "Industrial Electronics", theoryHours: 3, practicalHours: 3, credits: 4, displayOrder: 3 },
  { semesterNumber: 3, subjectCode: "28511", subjectName: "Computer Office Application", theoryHours: 0, practicalHours: 6, credits: 2, displayOrder: 4 },
  { semesterNumber: 3, subjectCode: "25931", subjectName: "Mathematics-III", theoryHours: 3, practicalHours: 3, credits: 4, displayOrder: 5 },
  { semesterNumber: 3, subjectCode: "25913", subjectName: "Chemistry", theoryHours: 3, practicalHours: 3, credits: 4, displayOrder: 6 },
  { semesterNumber: 3, subjectCode: "25811", subjectName: "Social Science", theoryHours: 2, practicalHours: 0, credits: 2, displayOrder: 7 },

  // 4th Semester (Verified Official BTEB Probidhan-2022)
  { semesterNumber: 4, subjectCode: "26741", subjectName: "Electrical Installation, Planning and Estimating", theoryHours: 3, practicalHours: 3, credits: 4, displayOrder: 1 },
  { semesterNumber: 4, subjectCode: "26742", subjectName: "DC Machine", theoryHours: 3, practicalHours: 3, credits: 4, displayOrder: 2 },
  { semesterNumber: 4, subjectCode: "26743", subjectName: "Electrical Engineering Project-I", theoryHours: 0, practicalHours: 6, credits: 2, displayOrder: 3 },
  { semesterNumber: 4, subjectCode: "26845", subjectName: "Digital Electronics", theoryHours: 3, practicalHours: 3, credits: 4, displayOrder: 4 },
  { semesterNumber: 4, subjectCode: "27044", subjectName: "Applied Mechanics", theoryHours: 2, practicalHours: 3, credits: 3, displayOrder: 5 },
  { semesterNumber: 4, subjectCode: "25841", subjectName: "Accounting", theoryHours: 2, practicalHours: 0, credits: 2, displayOrder: 6 },

  // ==================== 3RD YEAR ====================
  // 5th Semester (Verified Official BTEB Probidhan-2022)
  { semesterNumber: 5, subjectCode: "26751", subjectName: "Generation of Electrical Power", theoryHours: 3, practicalHours: 3, credits: 4, displayOrder: 1 },
  { semesterNumber: 5, subjectCode: "26752", subjectName: "Electrical & Electronic Measurements-I", theoryHours: 2, practicalHours: 3, credits: 3, displayOrder: 2 },
  { semesterNumber: 5, subjectCode: "26753", subjectName: "Testing and Maintenance of Electrical Equipment", theoryHours: 2, practicalHours: 3, credits: 3, displayOrder: 3 },
  { semesterNumber: 5, subjectCode: "26754", subjectName: "Electrical Engineering Project-II", theoryHours: 0, practicalHours: 6, credits: 2, displayOrder: 4 },
  { semesterNumber: 5, subjectCode: "26853", subjectName: "Microprocessor & Microcontroller", theoryHours: 3, practicalHours: 3, credits: 4, displayOrder: 5 },
  { semesterNumber: 5, subjectCode: "25851", subjectName: "Principle of Marketing", theoryHours: 2, practicalHours: 0, credits: 2, displayOrder: 6 },
  { semesterNumber: 5, subjectCode: "25852", subjectName: "Industrial Management", theoryHours: 2, practicalHours: 0, credits: 2, displayOrder: 7 },

  // 6th Semester (Verified Official BTEB Probidhan-2022)
  { semesterNumber: 6, subjectCode: "26761", subjectName: "AC Machine-I", theoryHours: 3, practicalHours: 3, credits: 4, displayOrder: 1 },
  { semesterNumber: 6, subjectCode: "26762", subjectName: "Transmission and Distribution of Electrical Power-I", theoryHours: 3, practicalHours: 3, credits: 4, displayOrder: 2 },
  { semesterNumber: 6, subjectCode: "26763", subjectName: "Electrical & Electronic Measurements-II", theoryHours: 2, practicalHours: 3, credits: 3, displayOrder: 3 },
  { semesterNumber: 6, subjectCode: "26842", subjectName: "Communication Engineering", theoryHours: 2, practicalHours: 3, credits: 3, displayOrder: 4 },
  { semesterNumber: 6, subjectCode: "28567", subjectName: "Programming in C", theoryHours: 2, practicalHours: 3, credits: 3, displayOrder: 5 },
  { semesterNumber: 6, subjectCode: "29041", subjectName: "Environmental Studies", theoryHours: 2, practicalHours: 3, credits: 3, displayOrder: 6 },

  // ==================== 4TH YEAR ====================
  // 7th Semester (Verified Official BTEB Probidhan-2022)
  { semesterNumber: 7, subjectCode: "26771", subjectName: "AC Machine-II", theoryHours: 3, practicalHours: 3, credits: 4, displayOrder: 1 },
  { semesterNumber: 7, subjectCode: "26772", subjectName: "Transmission and Distribution of Electrical Power-II", theoryHours: 3, practicalHours: 3, credits: 4, displayOrder: 2 },
  { semesterNumber: 7, subjectCode: "26773", subjectName: "Switchgear and Protection", theoryHours: 3, practicalHours: 3, credits: 4, displayOrder: 3 },
  { semesterNumber: 7, subjectCode: "26774", subjectName: "Electrical Engineering Project-III", theoryHours: 0, practicalHours: 6, credits: 2, displayOrder: 4 },
  { semesterNumber: 7, subjectCode: "26875", subjectName: "Automation Engineering & PLC", theoryHours: 3, practicalHours: 3, credits: 4, displayOrder: 5 },
  { semesterNumber: 7, subjectCode: "25831", subjectName: "Business Communication", theoryHours: 2, practicalHours: 0, credits: 2, displayOrder: 6 },
  { semesterNumber: 7, subjectCode: "25853", subjectName: "Innovation & Entrepreneurship", theoryHours: 2, practicalHours: 0, credits: 2, displayOrder: 7 },

  // 8th Semester (Verified Official BTEB Probidhan-2022)
  { semesterNumber: 8, subjectCode: "26781", subjectName: "Industrial Attachment", theoryHours: 0, practicalHours: 36, credits: 12, displayOrder: 1 }
];

const SEED_TIMESTAMP = "2026-12-04T00:00:00.000Z";

export const BTEB_2022_ELECTRICAL_SUBJECTS: DiplomaSubjectRecord[] = RAW_BTEB_2022_ELECTRICAL_ENTRIES.map((entry) => {
  const { yearNumber, yearLabel, semesterLabel } = getYearMetaFromSemester(entry.semesterNumber);
  return {
    id: buildDiplomaSubjectId(entry.subjectCode, entry.semesterNumber),
    technologyCode: ELECTRICAL_2022_META.technologyCode,
    technologyName: ELECTRICAL_2022_META.technologyName,
    regulation: ELECTRICAL_2022_META.regulation,
    yearNumber,
    yearLabel,
    semesterNumber: entry.semesterNumber,
    semesterLabel,
    subjectCode: entry.subjectCode,
    subjectName: entry.subjectName,
    theoryHours: entry.theoryHours,
    practicalHours: entry.practicalHours,
    credits: entry.credits,
    displayOrder: entry.displayOrder,
    createdAt: SEED_TIMESTAMP,
    updatedAt: SEED_TIMESTAMP
  };
});

export function sortDiplomaSubjects(subjects: DiplomaSubjectRecord[]): DiplomaSubjectRecord[] {
  return [...subjects].sort((a, b) => {
    if (a.semesterNumber !== b.semesterNumber) return a.semesterNumber - b.semesterNumber;
    if (a.displayOrder !== b.displayOrder) return a.displayOrder - b.displayOrder;
    return a.subjectCode.localeCompare(b.subjectCode);
  });
}

export function toStudentSubjectGrades(
  records: DiplomaSubjectRecord[],
  defaultMarks = 78
): SubjectGrade[] {
  const sorted = sortDiplomaSubjects(records);
  return sorted.map((rec, idx) => {
    const marks = Math.min(98, Math.max(40, defaultMarks));
    const gp = getDiplomaGradePointFromMarks(marks);
    return {
      id: rec.id,
      serialNo: String(idx + 1).padStart(2, "0"),
      displayOrder: idx + 1,
      subjectCode: rec.subjectCode,
      subjectName: rec.subjectName,
      credit: rec.credits,
      credits: rec.credits,
      year: getTranscriptYearFromNumber(rec.yearNumber),
      marks,
      gradePoint: gp,
      letterGrade: getDiplomaLetterGrade(gp)
    };
  });
}
