import { SemesterResult, SubjectGrade, getDiplomaGradePointFromMarks, getDiplomaLetterGrade } from "../types";
import { distributeDegreeSemesterGrades } from "../lib/diplomaGradeDistributor";

export interface DegreeCourse {
  id?: string;
  serialNo?: string | number;
  displayOrder?: number;
  subjectCode: string;
  subjectName: string;
  credits: number;
  period: string; // "1st Year", "2nd Year", "3rd Year" or "1st Semester", "2nd Semester", etc.
  defaultMarks?: number;
}

export interface DegreeProgram {
  code: string;
  name: string;
  nameBn: string;
  academicLevel: "Degree Pass" | "Honours" | "Masters";
  department: string;
  duration: string;
  structureType: "Year-wise" | "Semester-wise";
  periods: string[]; // List of Year 1, Year 2... or Semester 1, Semester 2...
  majorSubjects: string[];
  defaultCourses: DegreeCourse[];
}

export const DEGREE_PROGRAMS_CATALOG: DegreeProgram[] = [
  // ==================== DEGREE PASS PROGRAMS (3-Year Annual Structure) ====================
  {
    code: "BA-PASS",
    name: "Bachelor of Arts (B.A. Pass)",
    nameBn: "স্নাতক (পাস) কলা ও মানবিক",
    academicLevel: "Degree Pass",
    department: "Faculty of Arts & Humanities",
    duration: "3 Years",
    structureType: "Year-wise",
    periods: ["1st Year", "2nd Year", "3rd Year"],
    majorSubjects: [
      "Bengali National & Modern Literature",
      "English Language & Communicative English",
      "History of Bangladesh & South Asian Civilization",
      "Islamic Studies & Islamic Civilization",
      "Political Science & Governance",
      "Philosophy & Ethics"
    ],
    defaultCourses: [
      { subjectCode: "BA-101", subjectName: "National Language & Bengali Literature", credits: 4, period: "1st Year", defaultMarks: 78 },
      { subjectCode: "BA-102", subjectName: "English Language & Foundational Writing", credits: 4, period: "1st Year", defaultMarks: 74 },
      { subjectCode: "BA-103", subjectName: "History of the Emergence of Independent Bangladesh", credits: 4, period: "1st Year", defaultMarks: 82 },
      { subjectCode: "BA-201", subjectName: "Major Subject Paper I", credits: 4, period: "2nd Year", defaultMarks: 76 },
      { subjectCode: "BA-202", subjectName: "Major Subject Paper II", credits: 4, period: "2nd Year", defaultMarks: 80 },
      { subjectCode: "BA-203", subjectName: "Social History & Philosophical Thought", credits: 4, period: "2nd Year", defaultMarks: 75 },
      { subjectCode: "BA-301", subjectName: "Major Subject Paper III", credits: 4, period: "3rd Year", defaultMarks: 84 },
      { subjectCode: "BA-302", subjectName: "Major Subject Paper IV (Advanced Studies)", credits: 4, period: "3rd Year", defaultMarks: 81 },
      { subjectCode: "BA-303", subjectName: "Contemporary Socio-Cultural Studies & Comprehensive Viva", credits: 4, period: "3rd Year", defaultMarks: 85 }
    ]
  },
  {
    code: "BSS-PASS",
    name: "Bachelor of Social Science (B.S.S. Pass)",
    nameBn: "স্নাতক (পাস) সামাজিক বিজ্ঞান",
    academicLevel: "Degree Pass",
    department: "Faculty of Social Sciences",
    duration: "3 Years",
    structureType: "Year-wise",
    periods: ["1st Year", "2nd Year", "3rd Year"],
    majorSubjects: [
      "Political Science & Administrative Systems",
      "Sociology & Community Development",
      "Economics & Micro/Macro Analysis",
      "Social Work & Human Welfare",
      "Public Administration & Public Policy"
    ],
    defaultCourses: [
      { subjectCode: "BSS-101", subjectName: "Principles of Social Sciences & Statecraft", credits: 4, period: "1st Year", defaultMarks: 76 },
      { subjectCode: "BSS-102", subjectName: "History of Independent Bangladesh", credits: 4, period: "1st Year", defaultMarks: 80 },
      { subjectCode: "BSS-103", subjectName: "Sociological Perspectives & Social Institutions", credits: 4, period: "1st Year", defaultMarks: 78 },
      { subjectCode: "BSS-201", subjectName: "Major Subject Paper I", credits: 4, period: "2nd Year", defaultMarks: 82 },
      { subjectCode: "BSS-202", subjectName: "Major Subject Paper II", credits: 4, period: "2nd Year", defaultMarks: 79 },
      { subjectCode: "BSS-203", subjectName: "Applied Social Research & Statistics", credits: 4, period: "2nd Year", defaultMarks: 83 },
      { subjectCode: "BSS-301", subjectName: "Major Subject Paper III", credits: 4, period: "3rd Year", defaultMarks: 85 },
      { subjectCode: "BSS-302", subjectName: "Major Subject Paper IV", credits: 4, period: "3rd Year", defaultMarks: 81 },
      { subjectCode: "BSS-303", subjectName: "Governance, Public Policy & Comprehensive Fieldwork", credits: 4, period: "3rd Year", defaultMarks: 86 }
    ]
  },
  {
    code: "BSC-PASS",
    name: "Bachelor of Science (B.Sc. Pass)",
    nameBn: "স্নাতক (পাস) সাধারণ বিজ্ঞান",
    academicLevel: "Degree Pass",
    department: "Faculty of Natural Sciences",
    duration: "3 Years",
    structureType: "Year-wise",
    periods: ["1st Year", "2nd Year", "3rd Year"],
    majorSubjects: [
      "Physics & Applied Physics",
      "Chemistry & Environmental Chemistry",
      "Mathematics & Mathematical Modeling",
      "Botany & Plant Biotechnology",
      "Zoology & Biodiversity Conservation",
      "Computer Science & Information Systems"
    ],
    defaultCourses: [
      { subjectCode: "BSC-101", subjectName: "General Physics & Mechanics", credits: 4, period: "1st Year", defaultMarks: 80 },
      { subjectCode: "BSC-102", subjectName: "Inorganic & Organic Chemistry", credits: 4, period: "1st Year", defaultMarks: 78 },
      { subjectCode: "BSC-103", subjectName: "Calculus & Linear Algebra", credits: 4, period: "1st Year", defaultMarks: 84 },
      { subjectCode: "BSC-201", subjectName: "Major Subject Theory I", credits: 4, period: "2nd Year", defaultMarks: 82 },
      { subjectCode: "BSC-202", subjectName: "Major Subject Theory II", credits: 4, period: "2nd Year", defaultMarks: 81 },
      { subjectCode: "BSC-203", subjectName: "Laboratory Experimentation & Practical Methods I", credits: 4, period: "2nd Year", defaultMarks: 88 },
      { subjectCode: "BSC-301", subjectName: "Major Subject Advanced Paper III", credits: 4, period: "3rd Year", defaultMarks: 85 },
      { subjectCode: "BSC-302", subjectName: "Major Subject Advanced Paper IV", credits: 4, period: "3rd Year", defaultMarks: 83 },
      { subjectCode: "BSC-303", subjectName: "Scientific Project, Practical Lab & Viva Voce", credits: 4, period: "3rd Year", defaultMarks: 90 }
    ]
  },
  {
    code: "BBS-PASS",
    name: "Bachelor of Business Studies (B.B.S. Pass)",
    nameBn: "স্নাতক (পাস) ব্যবসায় শিক্ষা",
    academicLevel: "Degree Pass",
    department: "Faculty of Business Studies",
    duration: "3 Years",
    structureType: "Year-wise",
    periods: ["1st Year", "2nd Year", "3rd Year"],
    majorSubjects: [
      "Accounting & Financial Reporting",
      "Management Studies & Organizational Behavior",
      "Marketing & Consumer Engagement",
      "Finance, Banking & Insurance",
      "Business Mathematics & Applied Statistics"
    ],
    defaultCourses: [
      { subjectCode: "BBS-101", subjectName: "Principles of Accounting", credits: 4, period: "1st Year", defaultMarks: 82 },
      { subjectCode: "BBS-102", subjectName: "Business Organization & Management", credits: 4, period: "1st Year", defaultMarks: 78 },
      { subjectCode: "BBS-103", subjectName: "Business Economics & Commercial Law", credits: 4, period: "1st Year", defaultMarks: 80 },
      { subjectCode: "BBS-201", subjectName: "Major Subject Paper I", credits: 4, period: "2nd Year", defaultMarks: 85 },
      { subjectCode: "BBS-202", subjectName: "Major Subject Paper II", credits: 4, period: "2nd Year", defaultMarks: 81 },
      { subjectCode: "BBS-203", subjectName: "Business Mathematics & Statistics", credits: 4, period: "2nd Year", defaultMarks: 84 },
      { subjectCode: "BBS-301", subjectName: "Major Subject Paper III", credits: 4, period: "3rd Year", defaultMarks: 86 },
      { subjectCode: "BBS-302", subjectName: "Major Subject Paper IV", credits: 4, period: "3rd Year", defaultMarks: 83 },
      { subjectCode: "BBS-303", subjectName: "Corporate Financial Analysis & Comprehensive Viva", credits: 4, period: "3rd Year", defaultMarks: 88 }
    ]
  },

  // ==================== HONOURS PROGRAMS (4-Year 8-Semester Structure) ====================
  {
    code: "ENG-HON",
    name: "Bachelor of Arts (Honours) in English",
    nameBn: "বি.এ. (অনার্স) ইংরেজি বিভাগ",
    academicLevel: "Honours",
    department: "Department of English",
    duration: "4 Years (8 Semesters)",
    structureType: "Semester-wise",
    periods: ["1st Semester", "2nd Semester", "3rd Semester", "4th Semester", "5th Semester", "6th Semester", "7th Semester", "8th Semester"],
    majorSubjects: [
      "English Literature & Literary Criticism",
      "Linguistics & Applied ELT (English Language Teaching)",
      "Post-Colonial Literature & Cultural Studies",
      "Modern British & American Drama"
    ],
    defaultCourses: [
      // 1st Semester (5 Subjects)
      { subjectCode: "ENG-101", subjectName: "Introduction to Poetry", credits: 3, period: "1st Semester", defaultMarks: 78 },
      { subjectCode: "ENG-102", subjectName: "Introduction to Prose", credits: 3, period: "1st Semester", defaultMarks: 80 },
      { subjectCode: "ENG-103", subjectName: "English Grammar", credits: 3, period: "1st Semester", defaultMarks: 82 },
      { subjectCode: "ENG-104", subjectName: "Academic Writing", credits: 3, period: "1st Semester", defaultMarks: 76 },
      { subjectCode: "ENG-105", subjectName: "Bangladesh Studies", credits: 3, period: "1st Semester", defaultMarks: 84 },

      // 2nd Semester (5 Subjects)
      { subjectCode: "ENG-201", subjectName: "Introduction to Drama", credits: 3, period: "2nd Semester", defaultMarks: 81 },
      { subjectCode: "ENG-202", subjectName: "English Fiction", credits: 3, period: "2nd Semester", defaultMarks: 79 },
      { subjectCode: "ENG-203", subjectName: "History of English", credits: 3, period: "2nd Semester", defaultMarks: 77 },
      { subjectCode: "ENG-204", subjectName: "Phonetics and Phonology", credits: 3, period: "2nd Semester", defaultMarks: 83 },
      { subjectCode: "ENG-205", subjectName: "Classical Literature", credits: 3, period: "2nd Semester", defaultMarks: 80 },

      // 3rd Semester (5 Subjects)
      { subjectCode: "ENG-301", subjectName: "Elizabethan Drama", credits: 3, period: "3rd Semester", defaultMarks: 82 },
      { subjectCode: "ENG-302", subjectName: "16th Century Poetry", credits: 3, period: "3rd Semester", defaultMarks: 84 },
      { subjectCode: "ENG-303", subjectName: "17th Century Prose", credits: 3, period: "3rd Semester", defaultMarks: 79 },
      { subjectCode: "ENG-304", subjectName: "English Morphology", credits: 3, period: "3rd Semester", defaultMarks: 81 },
      { subjectCode: "ENG-305", subjectName: "Western Philosophy", credits: 3, period: "3rd Semester", defaultMarks: 80 },

      // 4th Semester (5 Subjects)
      { subjectCode: "ENG-401", subjectName: "William Shakespeare", credits: 3, period: "4th Semester", defaultMarks: 85 },
      { subjectCode: "ENG-402", subjectName: "Romantic Poetry", credits: 3, period: "4th Semester", defaultMarks: 83 },
      { subjectCode: "ENG-403", subjectName: "18th Century Novel", credits: 3, period: "4th Semester", defaultMarks: 80 },
      { subjectCode: "ENG-404", subjectName: "English Syntax", credits: 3, period: "4th Semester", defaultMarks: 84 },
      { subjectCode: "ENG-405", subjectName: "Literary Criticism", credits: 3, period: "4th Semester", defaultMarks: 82 },

      // 5th Semester (5 Subjects)
      { subjectCode: "ENG-501", subjectName: "Victorian Poetry", credits: 3, period: "5th Semester", defaultMarks: 84 },
      { subjectCode: "ENG-502", subjectName: "Victorian Novel", credits: 3, period: "5th Semester", defaultMarks: 81 },
      { subjectCode: "ENG-503", subjectName: "19th Century Prose", credits: 3, period: "5th Semester", defaultMarks: 79 },
      { subjectCode: "ENG-504", subjectName: "Sociolinguistics", credits: 3, period: "5th Semester", defaultMarks: 85 },
      { subjectCode: "ENG-505", subjectName: "European Literature", credits: 3, period: "5th Semester", defaultMarks: 83 },

      // 6th Semester (5 Subjects)
      { subjectCode: "ENG-601", subjectName: "Modern Poetry", credits: 3, period: "6th Semester", defaultMarks: 86 },
      { subjectCode: "ENG-602", subjectName: "Modern Drama", credits: 3, period: "6th Semester", defaultMarks: 84 },
      { subjectCode: "ENG-603", subjectName: "Modern Novel", credits: 3, period: "6th Semester", defaultMarks: 82 },
      { subjectCode: "ENG-604", subjectName: "American Poetry", credits: 3, period: "6th Semester", defaultMarks: 85 },
      { subjectCode: "ENG-605", subjectName: "Applied Linguistics", credits: 3, period: "6th Semester", defaultMarks: 87 },

      // 7th Semester (5 Subjects)
      { subjectCode: "ENG-701", subjectName: "American Fiction", credits: 3, period: "7th Semester", defaultMarks: 86 },
      { subjectCode: "ENG-702", subjectName: "Literary Theory", credits: 3, period: "7th Semester", defaultMarks: 84 },
      { subjectCode: "ENG-703", subjectName: "Postcolonial Literature", credits: 3, period: "7th Semester", defaultMarks: 88 },
      { subjectCode: "ENG-704", subjectName: "ELT Methodology", credits: 3, period: "7th Semester", defaultMarks: 85 },
      { subjectCode: "ENG-705", subjectName: "Research Methodology", credits: 3, period: "7th Semester", defaultMarks: 87 },

      // 8th Semester (7 Subjects)
      { subjectCode: "ENG-801", subjectName: "World Literature", credits: 3, period: "8th Semester", defaultMarks: 87 },
      { subjectCode: "ENG-802", subjectName: "Translation Studies", credits: 3, period: "8th Semester", defaultMarks: 86 },
      { subjectCode: "ENG-803", subjectName: "Cultural Studies", credits: 3, period: "8th Semester", defaultMarks: 85 },
      { subjectCode: "ENG-804", subjectName: "South Asian Writing", credits: 3, period: "8th Semester", defaultMarks: 88 },
      { subjectCode: "ENG-805", subjectName: "Discourse Analysis", credits: 3, period: "8th Semester", defaultMarks: 86 },
      { subjectCode: "ENG-806", subjectName: "Research Monograph", credits: 3, period: "8th Semester", defaultMarks: 90 },
      { subjectCode: "ENG-807", subjectName: "Comprehensive Viva", credits: 3, period: "8th Semester", defaultMarks: 92 }
    ]
  },
  {
    code: "BEN-HON",
    name: "Bachelor of Arts (Honours) in Bengali",
    nameBn: "বি.এ. (অনার্স) বাংলা বিভাগ",
    academicLevel: "Honours",
    department: "Department of Bengali",
    duration: "4 Years (8 Semesters)",
    structureType: "Semester-wise",
    periods: ["1st Semester", "2nd Semester", "3rd Semester", "4th Semester", "5th Semester", "6th Semester", "7th Semester", "8th Semester"],
    majorSubjects: [
      "Modern Bengali Poetry & Fiction",
      "Ancient & Medieval Bengali Literature",
      "Bengali Folklore & Cultural Heritage",
      "Linguistics & Bengali Grammar History"
    ],
    defaultCourses: [
      { subjectCode: "BEN-101", subjectName: "প্রাচীন ও মধ্যযুগের কবিতা ও চর্যাপদ", credits: 3, period: "1st Semester", defaultMarks: 80 },
      { subjectCode: "BEN-102", subjectName: "বাংলা সাহিত্যের ইতিহাস (প্রাচীন ও মধ্যযুগ)", credits: 3, period: "1st Semester", defaultMarks: 82 },
      { subjectCode: "BEN-201", subjectName: "আধুনিক বাংলা কবিতার উন্মেষ", credits: 3, period: "2nd Semester", defaultMarks: 84 },
      { subjectCode: "BEN-301", subjectName: "রবীন্দ্র সাহিত্য ও কাব্যসমগ্র", credits: 3, period: "3rd Semester", defaultMarks: 85 },
      { subjectCode: "BEN-401", subjectName: "নজরুল সাহিত্য ও বিদ্রোহী কাব্য", credits: 3, period: "4th Semester", defaultMarks: 86 },
      { subjectCode: "BEN-501", subjectName: "বাংলা নাটক ও নাট্যমঞ্চের বিকাশ", credits: 3, period: "5th Semester", defaultMarks: 83 },
      { subjectCode: "BEN-601", subjectName: "উপন্যাস ও ছোটগল্পের ধারা", credits: 3, period: "6th Semester", defaultMarks: 85 },
      { subjectCode: "BEN-701", subjectName: "ভাষাতত্ত্ব ও ধ্বনিবিজ্ঞান", credits: 3, period: "7th Semester", defaultMarks: 87 },
      { subjectCode: "BEN-801", subjectName: "গবেষণা সন্দর্ভ ও চূড়ান্ত মৌখিক পরীক্ষা", credits: 3, period: "8th Semester", defaultMarks: 91 }
    ]
  },
  // ==================== BACHELOR OF ARTS (BA) — MAJOR IN HISTORY (4-YEAR / 8 SEMESTERS) ====================
  {
    code: "BA-HIS",
    name: "Bachelor of Arts (BA)",
    nameBn: "ব্যাচেলর অব আর্টস (বি.এ. অনার্স) — ইতিহাস",
    academicLevel: "Honours",
    department: "Department of History",
    duration: "4 Years (8 Semesters)",
    structureType: "Semester-wise",
    periods: ["1st Semester", "2nd Semester", "3rd Semester", "4th Semester", "5th Semester", "6th Semester", "7th Semester", "8th Semester"],
    majorSubjects: [
      "History",
      "History of Bengal & Liberation War",
      "Ancient & Medieval History",
      "South Asian & Modern World History",
      "Heritage & Archival Studies"
    ],
    defaultCourses: [
      // SEMESTER 1 (5 Subjects, 15 Credits)
      { id: "his-1101", serialNo: "01", displayOrder: 1, subjectCode: "HIS 1101", subjectName: "Ancient History", credits: 3, period: "1st Semester", defaultMarks: 82 },
      { id: "his-1102", serialNo: "02", displayOrder: 2, subjectCode: "HIS 1102", subjectName: "History of Bengal", credits: 3, period: "1st Semester", defaultMarks: 84 },
      { id: "his-1103", serialNo: "03", displayOrder: 3, subjectCode: "HIS 1103", subjectName: "World Civilization", credits: 3, period: "1st Semester", defaultMarks: 80 },
      { id: "his-1104", serialNo: "04", displayOrder: 4, subjectCode: "HIS 1104", subjectName: "Historical Methods", credits: 3, period: "1st Semester", defaultMarks: 85 },
      { id: "his-1105", serialNo: "05", displayOrder: 5, subjectCode: "HIS 1105", subjectName: "Bangladesh Studies", credits: 3, period: "1st Semester", defaultMarks: 86 },

      // SEMESTER 2 (5 Subjects, 15 Credits)
      { id: "his-1201", serialNo: "06", displayOrder: 6, subjectCode: "HIS 1201", subjectName: "Medieval History", credits: 3, period: "2nd Semester", defaultMarks: 81 },
      { id: "his-1202", serialNo: "07", displayOrder: 7, subjectCode: "HIS 1202", subjectName: "Muslim History", credits: 3, period: "2nd Semester", defaultMarks: 83 },
      { id: "his-1203", serialNo: "08", displayOrder: 8, subjectCode: "HIS 1203", subjectName: "South Asian History", credits: 3, period: "2nd Semester", defaultMarks: 82 },
      { id: "his-1204", serialNo: "09", displayOrder: 9, subjectCode: "HIS 1204", subjectName: "Modern World History", credits: 3, period: "2nd Semester", defaultMarks: 85 },
      { id: "his-1205", serialNo: "10", displayOrder: 10, subjectCode: "HIS 1205", subjectName: "History of Islam", credits: 3, period: "2nd Semester", defaultMarks: 84 },

      // SEMESTER 3 (5 Subjects, 15 Credits)
      { id: "his-2101", serialNo: "11", displayOrder: 11, subjectCode: "HIS 2101", subjectName: "Modern Bengal", credits: 3, period: "3rd Semester", defaultMarks: 84 },
      { id: "his-2102", serialNo: "12", displayOrder: 12, subjectCode: "HIS 2102", subjectName: "British India", credits: 3, period: "3rd Semester", defaultMarks: 83 },
      { id: "his-2103", serialNo: "13", displayOrder: 13, subjectCode: "HIS 2103", subjectName: "European History", credits: 3, period: "3rd Semester", defaultMarks: 82 },
      { id: "his-2104", serialNo: "14", displayOrder: 14, subjectCode: "HIS 2104", subjectName: "Ancient India", credits: 3, period: "3rd Semester", defaultMarks: 85 },
      { id: "his-2105", serialNo: "15", displayOrder: 15, subjectCode: "HIS 2105", subjectName: "Historical Research", credits: 3, period: "3rd Semester", defaultMarks: 86 },

      // SEMESTER 4 (5 Subjects, 15 Credits)
      { id: "his-2201", serialNo: "16", displayOrder: 16, subjectCode: "HIS 2201", subjectName: "Mughal History", credits: 3, period: "4th Semester", defaultMarks: 87 },
      { id: "his-2202", serialNo: "17", displayOrder: 17, subjectCode: "HIS 2202", subjectName: "Colonial Bengal", credits: 3, period: "4th Semester", defaultMarks: 85 },
      { id: "his-2203", serialNo: "18", displayOrder: 18, subjectCode: "HIS 2203", subjectName: "Modern Asia", credits: 3, period: "4th Semester", defaultMarks: 83 },
      { id: "his-2204", serialNo: "19", displayOrder: 19, subjectCode: "HIS 2204", subjectName: "American History", credits: 3, period: "4th Semester", defaultMarks: 82 },
      { id: "his-2205", serialNo: "20", displayOrder: 20, subjectCode: "HIS 2205", subjectName: "History of Europe", credits: 3, period: "4th Semester", defaultMarks: 84 },

      // SEMESTER 5 (5 Subjects, 15 Credits)
      { id: "his-3101", serialNo: "21", displayOrder: 21, subjectCode: "HIS 3101", subjectName: "Bengal Renaissance", credits: 3, period: "5th Semester", defaultMarks: 86 },
      { id: "his-3102", serialNo: "22", displayOrder: 22, subjectCode: "HIS 3102", subjectName: "Pakistan Period", credits: 3, period: "5th Semester", defaultMarks: 85 },
      { id: "his-3103", serialNo: "23", displayOrder: 23, subjectCode: "HIS 3103", subjectName: "Liberation War", credits: 3, period: "5th Semester", defaultMarks: 90 },
      { id: "his-3104", serialNo: "24", displayOrder: 24, subjectCode: "HIS 3104", subjectName: "Modern Middle East", credits: 3, period: "5th Semester", defaultMarks: 84 },
      { id: "his-3105", serialNo: "25", displayOrder: 25, subjectCode: "HIS 3105", subjectName: "Economic History", credits: 3, period: "5th Semester", defaultMarks: 83 },

      // SEMESTER 6 (5 Subjects, 15 Credits)
      { id: "his-3201", serialNo: "26", displayOrder: 26, subjectCode: "HIS 3201", subjectName: "Political History", credits: 3, period: "6th Semester", defaultMarks: 85 },
      { id: "his-3202", serialNo: "27", displayOrder: 27, subjectCode: "HIS 3202", subjectName: "Social History", credits: 3, period: "6th Semester", defaultMarks: 86 },
      { id: "his-3203", serialNo: "28", displayOrder: 28, subjectCode: "HIS 3203", subjectName: "Cultural History", credits: 3, period: "6th Semester", defaultMarks: 87 },
      { id: "his-3204", serialNo: "29", displayOrder: 29, subjectCode: "HIS 3204", subjectName: "History of China", credits: 3, period: "6th Semester", defaultMarks: 84 },
      { id: "his-3205", serialNo: "30", displayOrder: 30, subjectCode: "HIS 3205", subjectName: "History of Japan", credits: 3, period: "6th Semester", defaultMarks: 85 },

      // SEMESTER 7 (5 Subjects, 15 Credits)
      { id: "his-4101", serialNo: "31", displayOrder: 31, subjectCode: "HIS 4101", subjectName: "Historical Geography", credits: 3, period: "7th Semester", defaultMarks: 86 },
      { id: "his-4102", serialNo: "32", displayOrder: 32, subjectCode: "HIS 4102", subjectName: "History of Science", credits: 3, period: "7th Semester", defaultMarks: 85 },
      { id: "his-4103", serialNo: "33", displayOrder: 33, subjectCode: "HIS 4103", subjectName: "Gender History", credits: 3, period: "7th Semester", defaultMarks: 87 },
      { id: "his-4104", serialNo: "34", displayOrder: 34, subjectCode: "HIS 4104", subjectName: "Comparative History", credits: 3, period: "7th Semester", defaultMarks: 86 },
      { id: "his-4105", serialNo: "35", displayOrder: 35, subjectCode: "HIS 4105", subjectName: "Research Seminar", credits: 3, period: "7th Semester", defaultMarks: 88 },

      // SEMESTER 8 (7 Subjects, 20 Credits: 6 x 3 Credits + 1 x 2 Credits = 20 Credits)
      { id: "his-4201", serialNo: "36", displayOrder: 36, subjectCode: "HIS 4201", subjectName: "Contemporary History", credits: 3, period: "8th Semester", defaultMarks: 88 },
      { id: "his-4202", serialNo: "37", displayOrder: 37, subjectCode: "HIS 4202", subjectName: "Global History", credits: 3, period: "8th Semester", defaultMarks: 87 },
      { id: "his-4203", serialNo: "38", displayOrder: 38, subjectCode: "HIS 4203", subjectName: "Historical Theory", credits: 3, period: "8th Semester", defaultMarks: 89 },
      { id: "his-4204", serialNo: "39", displayOrder: 39, subjectCode: "HIS 4204", subjectName: "Heritage Studies", credits: 3, period: "8th Semester", defaultMarks: 88 },
      { id: "his-4205", serialNo: "40", displayOrder: 40, subjectCode: "HIS 4205", subjectName: "Archival Studies", credits: 3, period: "8th Semester", defaultMarks: 86 },
      { id: "his-4206", serialNo: "41", displayOrder: 41, subjectCode: "HIS 4206", subjectName: "Research Project", credits: 3, period: "8th Semester", defaultMarks: 92 },
      { id: "his-4207", serialNo: "42", displayOrder: 42, subjectCode: "HIS 4207", subjectName: "Viva Voce", credits: 2, period: "8th Semester", defaultMarks: 94 }
    ]
  },
  {
    code: "IS-HON",
    name: "Bachelor of Arts (Honours) in Islamic Studies",
    nameBn: "বি.এ. (অনার্স) ইসলামিক স্টাডিজ",
    academicLevel: "Honours",
    department: "Department of Islamic Studies",
    duration: "4 Years (8 Semesters)",
    structureType: "Semester-wise",
    periods: ["1st Semester", "2nd Semester", "3rd Semester", "4th Semester", "5th Semester", "6th Semester", "7th Semester", "8th Semester"],
    majorSubjects: [
      "Al-Quran & Sciences of Tafsir",
      "Al-Hadith & Hadith Literature",
      "Islamic Jurisprudence (Fiqh & Usul-al-Fiqh)",
      "Islamic History & Muslim Civilization"
    ],
    defaultCourses: [
      { subjectCode: "IS-101", subjectName: "Ulum al-Quran & Selected Tafsir", credits: 3, period: "1st Semester", defaultMarks: 85 },
      { subjectCode: "IS-201", subjectName: "Ulum al-Hadith & Sahih Collections", credits: 3, period: "2nd Semester", defaultMarks: 84 },
      { subjectCode: "IS-301", subjectName: "Sirah of Prophet Muhammad (SM)", credits: 3, period: "3rd Semester", defaultMarks: 88 },
      { subjectCode: "IS-401", subjectName: "Islamic Law & Constitutional Systems", credits: 3, period: "4th Semester", defaultMarks: 83 },
      { subjectCode: "IS-501", subjectName: "History of Khulafa-e-Rashidin & Umayyads", credits: 3, period: "5th Semester", defaultMarks: 86 },
      { subjectCode: "IS-601", subjectName: "Comparative Religion & Muslim Philosophy", credits: 3, period: "6th Semester", defaultMarks: 84 },
      { subjectCode: "IS-701", subjectName: "Islamic Economics & Banking Principles", credits: 3, period: "7th Semester", defaultMarks: 89 },
      { subjectCode: "IS-801", subjectName: "Research Thesis & Comprehensive Viva", credits: 3, period: "8th Semester", defaultMarks: 92 }
    ]
  },
  {
    code: "PS-HON",
    name: "Bachelor of Social Science (Honours) in Political Science",
    nameBn: "বি.এস.এস. (অনার্স) রাষ্ট্রবিজ্ঞান",
    academicLevel: "Honours",
    department: "Department of Political Science",
    duration: "4 Years (8 Semesters)",
    structureType: "Semester-wise",
    periods: ["1st Semester", "2nd Semester", "3rd Semester", "4th Semester", "5th Semester", "6th Semester", "7th Semester", "8th Semester"],
    majorSubjects: [
      "Political Theory & Western Political Thought",
      "Bangladesh Politics, Constitution & Government",
      "International Relations & Global Geopolitics",
      "Public Administration & Public Policy Analysis"
    ],
    defaultCourses: [
      { subjectCode: "PS-101", subjectName: "Introduction to Political Theory & State Concepts", credits: 3, period: "1st Semester", defaultMarks: 80 },
      { subjectCode: "PS-201", subjectName: "Western Political Thought: Plato to Marx", credits: 3, period: "2nd Semester", defaultMarks: 82 },
      { subjectCode: "PS-301", subjectName: "Constitutional Development of Bangladesh", credits: 3, period: "3rd Semester", defaultMarks: 85 },
      { subjectCode: "PS-401", subjectName: "International Politics & World Order", credits: 3, period: "4th Semester", defaultMarks: 84 },
      { subjectCode: "PS-501", subjectName: "Political Economy of Development", credits: 3, period: "5th Semester", defaultMarks: 83 },
      { subjectCode: "PS-601", subjectName: "Public Policy Making & Administrative Systems", credits: 3, period: "6th Semester", defaultMarks: 86 },
      { subjectCode: "PS-701", subjectName: "South Asian Politics & Foreign Policy of Bangladesh", credits: 3, period: "7th Semester", defaultMarks: 88 },
      { subjectCode: "PS-801", subjectName: "Research Project & Comprehensive Defense", credits: 3, period: "8th Semester", defaultMarks: 90 }
    ]
  },
  {
    code: "SOC-HON",
    name: "Bachelor of Social Science (Honours) in Sociology",
    nameBn: "বি.এস.এস. (অনার্স) সমাজবিজ্ঞান",
    academicLevel: "Honours",
    department: "Department of Sociology",
    duration: "4 Years (8 Semesters)",
    structureType: "Semester-wise",
    periods: ["1st Semester", "2nd Semester", "3rd Semester", "4th Semester", "5th Semester", "6th Semester", "7th Semester", "8th Semester"],
    majorSubjects: [
      "Sociological Theories & Historical Foundations",
      "Rural & Urban Sociology in Bangladesh",
      "Social Stratification, Gender & Inequality",
      "Social Research Methodology & Quantitative Analysis"
    ],
    defaultCourses: [
      { subjectCode: "SOC-101", subjectName: "Introduction to Sociology & Social Structures", credits: 3, period: "1st Semester", defaultMarks: 78 },
      { subjectCode: "SOC-201", subjectName: "Classical Sociological Thinkers (Durkheim, Weber, Marx)", credits: 3, period: "2nd Semester", defaultMarks: 82 },
      { subjectCode: "SOC-301", subjectName: "Bangladesh Society & Cultural Dynamics", credits: 3, period: "3rd Semester", defaultMarks: 84 },
      { subjectCode: "SOC-401", subjectName: "Social Stratification & Power Dynamics", credits: 3, period: "4th Semester", defaultMarks: 81 },
      { subjectCode: "SOC-501", subjectName: "Quantitative & Qualitative Research Methods", credits: 3, period: "5th Semester", defaultMarks: 85 },
      { subjectCode: "SOC-601", subjectName: "Urban Sociology & Sustainable Cities", credits: 3, period: "6th Semester", defaultMarks: 83 },
      { subjectCode: "SOC-701", subjectName: "Sociology of Development & Globalization", credits: 3, period: "7th Semester", defaultMarks: 86 },
      { subjectCode: "SOC-801", subjectName: "Field Practicum, Research Monograph & Viva", credits: 3, period: "8th Semester", defaultMarks: 89 }
    ]
  },
  {
    code: "ECO-HON",
    name: "Bachelor of Social Science (Honours) in Economics",
    nameBn: "বি.এস.এস. (অনার্স) অর্থনীতি",
    academicLevel: "Honours",
    department: "Department of Economics",
    duration: "4 Years (8 Semesters)",
    structureType: "Semester-wise",
    periods: ["1st Semester", "2nd Semester", "3rd Semester", "4th Semester", "5th Semester", "6th Semester", "7th Semester", "8th Semester"],
    majorSubjects: [
      "Microeconomics & Macroeconomic Principles",
      "Mathematical Economics & Applied Econometrics",
      "Development Economics & Bangladesh Economy",
      "International Trade, Finance & Monetary Policy"
    ],
    defaultCourses: [
      { subjectCode: "ECO-101", subjectName: "Principles of Microeconomics", credits: 3, period: "1st Semester", defaultMarks: 84 },
      { subjectCode: "ECO-201", subjectName: "Principles of Macroeconomics", credits: 3, period: "2nd Semester", defaultMarks: 82 },
      { subjectCode: "ECO-301", subjectName: "Mathematical Economics I", credits: 3, period: "3rd Semester", defaultMarks: 86 },
      { subjectCode: "ECO-401", subjectName: "Intermediate Microeconomic Theory", credits: 3, period: "4th Semester", defaultMarks: 83 },
      { subjectCode: "ECO-501", subjectName: "Applied Econometrics & Statistical Software", credits: 3, period: "5th Semester", defaultMarks: 88 },
      { subjectCode: "ECO-601", subjectName: "Bangladesh Economy: Planning & Policies", credits: 3, period: "6th Semester", defaultMarks: 85 },
      { subjectCode: "ECO-701", subjectName: "International Trade & Foreign Exchange", credits: 3, period: "7th Semester", defaultMarks: 87 },
      { subjectCode: "ECO-801", subjectName: "Economic Modeling, Research Project & Defense", credits: 3, period: "8th Semester", defaultMarks: 91 }
    ]
  },
  {
    code: "BBA-ACC",
    name: "Bachelor of Business Administration (BBA)",
    nameBn: "ব্যাচেলর অব বিজনেস অ্যাডমিনিস্ট্রেশন (বিবিএ) — অ্যাকাউন্টিং",
    academicLevel: "Honours",
    department: "Department of Accounting & Information Systems",
    duration: "4 Years (8 Semesters)",
    structureType: "Semester-wise",
    periods: ["1st Semester", "2nd Semester", "3rd Semester", "4th Semester", "5th Semester", "6th Semester", "7th Semester", "8th Semester"],
    majorSubjects: [
      "Accounting",
      "Financial Accounting & Advanced Financial Reporting",
      "Cost & Management Accounting",
      "Auditing, Assurance & Corporate Governance",
      "Taxation, Fiscal Law & Computerized Accounting Systems"
    ],
    defaultCourses: [
      // YEAR 1 — SEMESTER 1 (5 Subjects, 15 Credits)
      { subjectCode: "AIS 1101", subjectName: "Financial Accounting", credits: 3, period: "1st Semester", defaultMarks: 82 },
      { subjectCode: "AIS 1102", subjectName: "Introduction to Business", credits: 3, period: "1st Semester", defaultMarks: 80 },
      { subjectCode: "AIS 1103", subjectName: "Computer Applications", credits: 3, period: "1st Semester", defaultMarks: 84 },
      { subjectCode: "AIS 1104", subjectName: "Business Mathematics-I", credits: 3, period: "1st Semester", defaultMarks: 78 },
      { subjectCode: "AIS 1105", subjectName: "Business Communication", credits: 3, period: "1st Semester", defaultMarks: 85 },

      // YEAR 1 — SEMESTER 2 (5 Subjects, 15 Credits)
      { subjectCode: "AIS 1201", subjectName: "Intermediate Accounting", credits: 3, period: "2nd Semester", defaultMarks: 83 },
      { subjectCode: "AIS 1202", subjectName: "Microeconomics", credits: 3, period: "2nd Semester", defaultMarks: 79 },
      { subjectCode: "AIS 1203", subjectName: "Organizational Behavior", credits: 3, period: "2nd Semester", defaultMarks: 81 },
      { subjectCode: "AIS 1204", subjectName: "Business Mathematics-II", credits: 3, period: "2nd Semester", defaultMarks: 80 },
      { subjectCode: "AIS 1205", subjectName: "Bangladesh Studies", credits: 3, period: "2nd Semester", defaultMarks: 86 },

      // YEAR 2 — SEMESTER 3 (5 Subjects, 15 Credits)
      { subjectCode: "AIS 2101", subjectName: "Advanced Accounting-I", credits: 3, period: "3rd Semester", defaultMarks: 84 },
      { subjectCode: "AIS 2102", subjectName: "Macroeconomics", credits: 3, period: "3rd Semester", defaultMarks: 82 },
      { subjectCode: "AIS 2103", subjectName: "Database Management", credits: 3, period: "3rd Semester", defaultMarks: 85 },
      { subjectCode: "AIS 2104", subjectName: "Environmental Science", credits: 3, period: "3rd Semester", defaultMarks: 83 },
      { subjectCode: "AIS 2105", subjectName: "Business Statistics-I", credits: 3, period: "3rd Semester", defaultMarks: 81 },

      // YEAR 2 — SEMESTER 4 (5 Subjects, 15 Credits)
      { subjectCode: "AIS 2201", subjectName: "Advanced Accounting-II", credits: 3, period: "4th Semester", defaultMarks: 85 },
      { subjectCode: "AIS 2202", subjectName: "Financial Management", credits: 3, period: "4th Semester", defaultMarks: 82 },
      { subjectCode: "AIS 2203", subjectName: "Cost Accounting", credits: 3, period: "4th Semester", defaultMarks: 86 },
      { subjectCode: "AIS 2204", subjectName: "Principles of Marketing", credits: 3, period: "4th Semester", defaultMarks: 84 },
      { subjectCode: "AIS 2205", subjectName: "Business Statistics-II", credits: 3, period: "4th Semester", defaultMarks: 83 },

      // YEAR 3 — SEMESTER 5 (5 Subjects, 15 Credits)
      { subjectCode: "AIS 3101", subjectName: "Management Accounting", credits: 3, period: "5th Semester", defaultMarks: 85 },
      { subjectCode: "AIS 3102", subjectName: "Banking and Insurance", credits: 3, period: "5th Semester", defaultMarks: 82 },
      { subjectCode: "AIS 3103", subjectName: "Audit and Assurance", credits: 3, period: "5th Semester", defaultMarks: 86 },
      { subjectCode: "AIS 3104", subjectName: "Income Tax Law", credits: 3, period: "5th Semester", defaultMarks: 84 },
      { subjectCode: "AIS 3105", subjectName: "Business Law", credits: 3, period: "5th Semester", defaultMarks: 85 },

      // YEAR 3 — SEMESTER 6 (5 Subjects, 15 Credits)
      { subjectCode: "AIS 3201", subjectName: "Forensic Accounting", credits: 3, period: "6th Semester", defaultMarks: 87 },
      { subjectCode: "AIS 3202", subjectName: "Corporate Finance", credits: 3, period: "6th Semester", defaultMarks: 84 },
      { subjectCode: "AIS 3203", subjectName: "Accounting Info Systems", credits: 3, period: "6th Semester", defaultMarks: 86 },
      { subjectCode: "AIS 3204", subjectName: "VAT and Taxation", credits: 3, period: "6th Semester", defaultMarks: 83 },
      { subjectCode: "AIS 3205", subjectName: "Corporate Governance", credits: 3, period: "6th Semester", defaultMarks: 85 },

      // YEAR 4 — SEMESTER 7 (5 Subjects, 15 Credits)
      { subjectCode: "AIS 4101", subjectName: "Adv. Management Accounting", credits: 3, period: "7th Semester", defaultMarks: 86 },
      { subjectCode: "AIS 4102", subjectName: "Investment Analysis", credits: 3, period: "7th Semester", defaultMarks: 85 },
      { subjectCode: "AIS 4103", subjectName: "Information System Audit", credits: 3, period: "7th Semester", defaultMarks: 88 },
      { subjectCode: "AIS 4104", subjectName: "Supply Chain Management", credits: 3, period: "7th Semester", defaultMarks: 84 },
      { subjectCode: "AIS 4105", subjectName: "Public Sector Accounting", credits: 3, period: "7th Semester", defaultMarks: 86 },

      // YEAR 4 — SEMESTER 8 (7 Subjects, 21 Credits)
      { subjectCode: "AIS 4201", subjectName: "Accounting Theory", credits: 3, period: "8th Semester", defaultMarks: 88 },
      { subjectCode: "AIS 4202", subjectName: "Business Valuation", credits: 3, period: "8th Semester", defaultMarks: 87 },
      { subjectCode: "AIS 4203", subjectName: "Data Analytics", credits: 3, period: "8th Semester", defaultMarks: 89 },
      { subjectCode: "AIS 4204", subjectName: "Strategic Management", credits: 3, period: "8th Semester", defaultMarks: 86 },
      { subjectCode: "AIS 4205", subjectName: "Research Methodology", credits: 3, period: "8th Semester", defaultMarks: 88 },
      { subjectCode: "AIS 4206", subjectName: "Internship Project", credits: 3, period: "8th Semester", defaultMarks: 90 },
      { subjectCode: "AIS 4207", subjectName: "Comprehensive Viva", credits: 3, period: "8th Semester", defaultMarks: 92 }
    ]
  },
  {
    code: "BBA-MGT",
    name: "Bachelor of Business Administration (BBA) in Management",
    nameBn: "বিবিএ (অনার্স) ম্যানেজমেন্ট স্টাডিজ",
    academicLevel: "Honours",
    department: "Department of Management Studies",
    duration: "4 Years (8 Semesters)",
    structureType: "Semester-wise",
    periods: ["1st Semester", "2nd Semester", "3rd Semester", "4th Semester", "5th Semester", "6th Semester", "7th Semester", "8th Semester"],
    majorSubjects: [
      "Organizational Behavior & Executive Leadership",
      "Human Resource Management (HRM)",
      "Strategic Management & Corporate Policy",
      "Supply Chain & Operations Management"
    ],
    defaultCourses: [
      // 1st Semester (5 Subjects)
      { subjectCode: "MGT-101", subjectName: "Business Management", credits: 3, period: "1st Semester", defaultMarks: 82 },
      { subjectCode: "MGT-102", subjectName: "Financial Accounting", credits: 3, period: "1st Semester", defaultMarks: 80 },
      { subjectCode: "MGT-103", subjectName: "Business Communication", credits: 3, period: "1st Semester", defaultMarks: 84 },
      { subjectCode: "MGT-104", subjectName: "Business Mathematics", credits: 3, period: "1st Semester", defaultMarks: 78 },
      { subjectCode: "MGT-105", subjectName: "Computer Applications", credits: 3, period: "1st Semester", defaultMarks: 85 },

      // 2nd Semester (5 Subjects)
      { subjectCode: "MGT-201", subjectName: "Organizational Behavior", credits: 3, period: "2nd Semester", defaultMarks: 81 },
      { subjectCode: "MGT-202", subjectName: "Microeconomics", credits: 3, period: "2nd Semester", defaultMarks: 79 },
      { subjectCode: "MGT-203", subjectName: "Principles of Marketing", credits: 3, period: "2nd Semester", defaultMarks: 83 },
      { subjectCode: "MGT-204", subjectName: "Business Statistics", credits: 3, period: "2nd Semester", defaultMarks: 80 },
      { subjectCode: "MGT-205", subjectName: "Bangladesh Studies", credits: 3, period: "2nd Semester", defaultMarks: 86 },

      // 3rd Semester (5 Subjects)
      { subjectCode: "MGT-301", subjectName: "Human Resource Management", credits: 3, period: "3rd Semester", defaultMarks: 85 },
      { subjectCode: "MGT-302", subjectName: "Macroeconomics", credits: 3, period: "3rd Semester", defaultMarks: 81 },
      { subjectCode: "MGT-303", subjectName: "Management Accounting", credits: 3, period: "3rd Semester", defaultMarks: 83 },
      { subjectCode: "MGT-304", subjectName: "Business Law", credits: 3, period: "3rd Semester", defaultMarks: 82 },
      { subjectCode: "MGT-305", subjectName: "Information Systems", credits: 3, period: "3rd Semester", defaultMarks: 84 },

      // 4th Semester (5 Subjects)
      { subjectCode: "MGT-401", subjectName: "Operations Management", credits: 3, period: "4th Semester", defaultMarks: 84 },
      { subjectCode: "MGT-402", subjectName: "Corporate Finance", credits: 3, period: "4th Semester", defaultMarks: 82 },
      { subjectCode: "MGT-403", subjectName: "Labor Law", credits: 3, period: "4th Semester", defaultMarks: 83 },
      { subjectCode: "MGT-404", subjectName: "Cost Accounting", credits: 3, period: "4th Semester", defaultMarks: 85 },
      { subjectCode: "MGT-405", subjectName: "Research Methodology", credits: 3, period: "4th Semester", defaultMarks: 86 },

      // 5th Semester (5 Subjects)
      { subjectCode: "MGT-501", subjectName: "Industrial Relations", credits: 3, period: "5th Semester", defaultMarks: 84 },
      { subjectCode: "MGT-502", subjectName: "Entrepreneurship", credits: 3, period: "5th Semester", defaultMarks: 87 },
      { subjectCode: "MGT-503", subjectName: "Supply Chain Management", credits: 3, period: "5th Semester", defaultMarks: 83 },
      { subjectCode: "MGT-504", subjectName: "Leadership Studies", credits: 3, period: "5th Semester", defaultMarks: 86 },
      { subjectCode: "MGT-505", subjectName: "Banking and Insurance", credits: 3, period: "5th Semester", defaultMarks: 82 },

      // 6th Semester (5 Subjects)
      { subjectCode: "MGT-601", subjectName: "Total Quality Management", credits: 3, period: "6th Semester", defaultMarks: 85 },
      { subjectCode: "MGT-602", subjectName: "Training and Development", credits: 3, period: "6th Semester", defaultMarks: 84 },
      { subjectCode: "MGT-603", subjectName: "Compensation Management", credits: 3, period: "6th Semester", defaultMarks: 86 },
      { subjectCode: "MGT-604", subjectName: "International Business", credits: 3, period: "6th Semester", defaultMarks: 83 },
      { subjectCode: "MGT-605", subjectName: "Project Management", credits: 3, period: "6th Semester", defaultMarks: 88 },

      // 7th Semester (5 Subjects)
      { subjectCode: "MGT-701", subjectName: "Strategic Management", credits: 3, period: "7th Semester", defaultMarks: 88 },
      { subjectCode: "MGT-702", subjectName: "Change Management", credits: 3, period: "7th Semester", defaultMarks: 85 },
      { subjectCode: "MGT-703", subjectName: "Corporate Governance", credits: 3, period: "7th Semester", defaultMarks: 86 },
      { subjectCode: "MGT-704", subjectName: "E-Business Management", credits: 3, period: "7th Semester", defaultMarks: 84 },
      { subjectCode: "MGT-705", subjectName: "Conflict Resolution", credits: 3, period: "7th Semester", defaultMarks: 87 },

      // 8th Semester (7 Subjects)
      { subjectCode: "MGT-801", subjectName: "Strategic HR Management", credits: 3, period: "8th Semester", defaultMarks: 88 },
      { subjectCode: "MGT-802", subjectName: "Business Ethics", credits: 3, period: "8th Semester", defaultMarks: 86 },
      { subjectCode: "MGT-803", subjectName: "Decision Science", credits: 3, period: "8th Semester", defaultMarks: 87 },
      { subjectCode: "MGT-804", subjectName: "Global Management", credits: 3, period: "8th Semester", defaultMarks: 85 },
      { subjectCode: "MGT-805", subjectName: "Business Policy", credits: 3, period: "8th Semester", defaultMarks: 89 },
      { subjectCode: "MGT-806", subjectName: "Internship Report", credits: 3, period: "8th Semester", defaultMarks: 90 },
      { subjectCode: "MGT-807", subjectName: "Comprehensive Viva", credits: 3, period: "8th Semester", defaultMarks: 92 }
    ]
  },
  {
    code: "BBA-FIN",
    name: "Bachelor of Business Administration (BBA) in Finance & Banking",
    nameBn: "বিবিএ (অনার্স) ফিন্যান্স অ্যান্ড ব্যাংকিং",
    academicLevel: "Honours",
    department: "Department of Finance & Banking",
    duration: "4 Years (8 Semesters)",
    structureType: "Semester-wise",
    periods: ["1st Semester", "2nd Semester", "3rd Semester", "4th Semester", "5th Semester", "6th Semester", "7th Semester", "8th Semester"],
    majorSubjects: [
      "Corporate Finance & Capital Budgeting",
      "Financial Markets, Securities & Portfolio Management",
      "Commercial Banking & Central Bank Regulations",
      "Islamic Banking & Non-Banking Financial Institutions"
    ],
    defaultCourses: [
      // 1st Semester (5 Subjects)
      { subjectCode: "FIN-101", subjectName: "Principles of Finance", credits: 3, period: "1st Semester", defaultMarks: 83 },
      { subjectCode: "FIN-102", subjectName: "Financial Accounting", credits: 3, period: "1st Semester", defaultMarks: 81 },
      { subjectCode: "FIN-103", subjectName: "Business Communication", credits: 3, period: "1st Semester", defaultMarks: 84 },
      { subjectCode: "FIN-104", subjectName: "Business Mathematics", credits: 3, period: "1st Semester", defaultMarks: 79 },
      { subjectCode: "FIN-105", subjectName: "Computer Applications", credits: 3, period: "1st Semester", defaultMarks: 85 },

      // 2nd Semester (5 Subjects)
      { subjectCode: "FIN-201", subjectName: "Financial Mathematics", credits: 3, period: "2nd Semester", defaultMarks: 85 },
      { subjectCode: "FIN-202", subjectName: "Microeconomics", credits: 3, period: "2nd Semester", defaultMarks: 80 },
      { subjectCode: "FIN-203", subjectName: "Organizational Behavior", credits: 3, period: "2nd Semester", defaultMarks: 82 },
      { subjectCode: "FIN-204", subjectName: "Business Statistics", credits: 3, period: "2nd Semester", defaultMarks: 83 },
      { subjectCode: "FIN-205", subjectName: "Bangladesh Studies", credits: 3, period: "2nd Semester", defaultMarks: 86 },

      // 3rd Semester (5 Subjects)
      { subjectCode: "FIN-301", subjectName: "Financial Markets", credits: 3, period: "3rd Semester", defaultMarks: 82 },
      { subjectCode: "FIN-302", subjectName: "Macroeconomics", credits: 3, period: "3rd Semester", defaultMarks: 81 },
      { subjectCode: "FIN-303", subjectName: "Corporate Finance", credits: 3, period: "3rd Semester", defaultMarks: 85 },
      { subjectCode: "FIN-304", subjectName: "Cost Accounting", credits: 3, period: "3rd Semester", defaultMarks: 84 },
      { subjectCode: "FIN-305", subjectName: "Business Law", credits: 3, period: "3rd Semester", defaultMarks: 83 },

      // 4th Semester (5 Subjects)
      { subjectCode: "FIN-401", subjectName: "Commercial Banking", credits: 3, period: "4th Semester", defaultMarks: 86 },
      { subjectCode: "FIN-402", subjectName: "Capital Budgeting", credits: 3, period: "4th Semester", defaultMarks: 84 },
      { subjectCode: "FIN-403", subjectName: "Money and Banking", credits: 3, period: "4th Semester", defaultMarks: 83 },
      { subjectCode: "FIN-404", subjectName: "Principles of Marketing", credits: 3, period: "4th Semester", defaultMarks: 82 },
      { subjectCode: "FIN-405", subjectName: "Research Methodology", credits: 3, period: "4th Semester", defaultMarks: 85 },

      // 5th Semester (5 Subjects)
      { subjectCode: "FIN-501", subjectName: "Investment Analysis", credits: 3, period: "5th Semester", defaultMarks: 88 },
      { subjectCode: "FIN-502", subjectName: "Insurance and Risk", credits: 3, period: "5th Semester", defaultMarks: 84 },
      { subjectCode: "FIN-503", subjectName: "Financial Institutions", credits: 3, period: "5th Semester", defaultMarks: 85 },
      { subjectCode: "FIN-504", subjectName: "Management Accounting", credits: 3, period: "5th Semester", defaultMarks: 86 },
      { subjectCode: "FIN-505", subjectName: "Auditing Principles", credits: 3, period: "5th Semester", defaultMarks: 83 },

      // 6th Semester (5 Subjects)
      { subjectCode: "FIN-601", subjectName: "Islamic Banking", credits: 3, period: "6th Semester", defaultMarks: 87 },
      { subjectCode: "FIN-602", subjectName: "Portfolio Management", credits: 3, period: "6th Semester", defaultMarks: 86 },
      { subjectCode: "FIN-603", subjectName: "Credit Management", credits: 3, period: "6th Semester", defaultMarks: 84 },
      { subjectCode: "FIN-604", subjectName: "Corporate Taxation", credits: 3, period: "6th Semester", defaultMarks: 83 },
      { subjectCode: "FIN-605", subjectName: "Financial Derivatives", credits: 3, period: "6th Semester", defaultMarks: 85 },

      // 7th Semester (5 Subjects)
      { subjectCode: "FIN-701", subjectName: "International Finance", credits: 3, period: "7th Semester", defaultMarks: 89 },
      { subjectCode: "FIN-702", subjectName: "Financial Modeling", credits: 3, period: "7th Semester", defaultMarks: 87 },
      { subjectCode: "FIN-703", subjectName: "Real Estate Finance", credits: 3, period: "7th Semester", defaultMarks: 84 },
      { subjectCode: "FIN-704", subjectName: "Central Banking", credits: 3, period: "7th Semester", defaultMarks: 86 },
      { subjectCode: "FIN-705", subjectName: "Corporate Governance", credits: 3, period: "7th Semester", defaultMarks: 85 },

      // 8th Semester (7 Subjects)
      { subjectCode: "FIN-801", subjectName: "Bank Management", credits: 3, period: "8th Semester", defaultMarks: 88 },
      { subjectCode: "FIN-802", subjectName: "FinTech Systems", credits: 3, period: "8th Semester", defaultMarks: 87 },
      { subjectCode: "FIN-803", subjectName: "Valuation Theory", credits: 3, period: "8th Semester", defaultMarks: 89 },
      { subjectCode: "FIN-804", subjectName: "Strategic Finance", credits: 3, period: "8th Semester", defaultMarks: 86 },
      { subjectCode: "FIN-805", subjectName: "Microfinance Studies", credits: 3, period: "8th Semester", defaultMarks: 85 },
      { subjectCode: "FIN-806", subjectName: "Internship Project", credits: 3, period: "8th Semester", defaultMarks: 91 },
      { subjectCode: "FIN-807", subjectName: "Comprehensive Viva", credits: 3, period: "8th Semester", defaultMarks: 93 }
    ]
  },
  {
    code: "BBA-MKT",
    name: "Bachelor of Business Administration (BBA) in Marketing",
    nameBn: "বিবিএ (অনার্স) মার্কেটিং",
    academicLevel: "Honours",
    department: "Department of Marketing",
    duration: "4 Years (8 Semesters)",
    structureType: "Semester-wise",
    periods: ["1st Semester", "2nd Semester", "3rd Semester", "4th Semester", "5th Semester", "6th Semester", "7th Semester", "8th Semester"],
    majorSubjects: [
      "Consumer Behavior & Market Segmentation",
      "Brand Management & Integrated Marketing Communications",
      "Digital Marketing, E-Commerce & SEO Strategies",
      "Strategic Marketing & Supply Chain Logistics"
    ],
    defaultCourses: [
      // 1st Semester (5 Subjects)
      { subjectCode: "MKT-101", subjectName: "Principles of Marketing", credits: 3, period: "1st Semester", defaultMarks: 84 },
      { subjectCode: "MKT-102", subjectName: "Introduction to Business", credits: 3, period: "1st Semester", defaultMarks: 81 },
      { subjectCode: "MKT-103", subjectName: "Business Communication", credits: 3, period: "1st Semester", defaultMarks: 83 },
      { subjectCode: "MKT-104", subjectName: "Financial Accounting", credits: 3, period: "1st Semester", defaultMarks: 80 },
      { subjectCode: "MKT-105", subjectName: "Computer Applications", credits: 3, period: "1st Semester", defaultMarks: 85 },

      // 2nd Semester (5 Subjects)
      { subjectCode: "MKT-201", subjectName: "Consumer Behavior", credits: 3, period: "2nd Semester", defaultMarks: 82 },
      { subjectCode: "MKT-202", subjectName: "Microeconomics", credits: 3, period: "2nd Semester", defaultMarks: 79 },
      { subjectCode: "MKT-203", subjectName: "Business Statistics", credits: 3, period: "2nd Semester", defaultMarks: 81 },
      { subjectCode: "MKT-204", subjectName: "Organizational Behavior", credits: 3, period: "2nd Semester", defaultMarks: 83 },
      { subjectCode: "MKT-205", subjectName: "Bangladesh Studies", credits: 3, period: "2nd Semester", defaultMarks: 86 },

      // 3rd Semester (5 Subjects)
      { subjectCode: "MKT-301", subjectName: "Brand Management", credits: 3, period: "3rd Semester", defaultMarks: 85 },
      { subjectCode: "MKT-302", subjectName: "Macroeconomics", credits: 3, period: "3rd Semester", defaultMarks: 82 },
      { subjectCode: "MKT-303", subjectName: "Marketing Research", credits: 3, period: "3rd Semester", defaultMarks: 84 },
      { subjectCode: "MKT-304", subjectName: "Business Law", credits: 3, period: "3rd Semester", defaultMarks: 81 },
      { subjectCode: "MKT-305", subjectName: "Management Accounting", credits: 3, period: "3rd Semester", defaultMarks: 83 },

      // 4th Semester (5 Subjects)
      { subjectCode: "MKT-401", subjectName: "Advertising Management", credits: 3, period: "4th Semester", defaultMarks: 86 },
      { subjectCode: "MKT-402", subjectName: "Sales Management", credits: 3, period: "4th Semester", defaultMarks: 84 },
      { subjectCode: "MKT-403", subjectName: "Corporate Finance", credits: 3, period: "4th Semester", defaultMarks: 82 },
      { subjectCode: "MKT-404", subjectName: "Services Marketing", credits: 3, period: "4th Semester", defaultMarks: 85 },
      { subjectCode: "MKT-405", subjectName: "Business Ethics", credits: 3, period: "4th Semester", defaultMarks: 83 },

      // 5th Semester (5 Subjects)
      { subjectCode: "MKT-501", subjectName: "Digital Marketing", credits: 3, period: "5th Semester", defaultMarks: 89 },
      { subjectCode: "MKT-502", subjectName: "Social Media Analytics", credits: 3, period: "5th Semester", defaultMarks: 86 },
      { subjectCode: "MKT-503", subjectName: "E-Commerce Strategy", credits: 3, period: "5th Semester", defaultMarks: 85 },
      { subjectCode: "MKT-504", subjectName: "Public Relations", credits: 3, period: "5th Semester", defaultMarks: 84 },
      { subjectCode: "MKT-505", subjectName: "Product Management", credits: 3, period: "5th Semester", defaultMarks: 87 },

      // 6th Semester (5 Subjects)
      { subjectCode: "MKT-601", subjectName: "Retail Management", credits: 3, period: "6th Semester", defaultMarks: 83 },
      { subjectCode: "MKT-602", subjectName: "Supply Chain Logistics", credits: 3, period: "6th Semester", defaultMarks: 85 },
      { subjectCode: "MKT-603", subjectName: "B2B Marketing", credits: 3, period: "6th Semester", defaultMarks: 84 },
      { subjectCode: "MKT-604", subjectName: "Pricing Strategy", credits: 3, period: "6th Semester", defaultMarks: 86 },
      { subjectCode: "MKT-605", subjectName: "Entrepreneurship", credits: 3, period: "6th Semester", defaultMarks: 88 },

      // 7th Semester (5 Subjects)
      { subjectCode: "MKT-701", subjectName: "International Marketing", credits: 3, period: "7th Semester", defaultMarks: 87 },
      { subjectCode: "MKT-702", subjectName: "Export Management", credits: 3, period: "7th Semester", defaultMarks: 85 },
      { subjectCode: "MKT-703", subjectName: "Customer Relationship", credits: 3, period: "7th Semester", defaultMarks: 86 },
      { subjectCode: "MKT-704", subjectName: "Marketing Analytics", credits: 3, period: "7th Semester", defaultMarks: 88 },
      { subjectCode: "MKT-705", subjectName: "Strategic Management", credits: 3, period: "7th Semester", defaultMarks: 84 },

      // 8th Semester (7 Subjects)
      { subjectCode: "MKT-801", subjectName: "Global Branding", credits: 3, period: "8th Semester", defaultMarks: 88 },
      { subjectCode: "MKT-802", subjectName: "Distribution Channels", credits: 3, period: "8th Semester", defaultMarks: 86 },
      { subjectCode: "MKT-803", subjectName: "Integrated Marketing", credits: 3, period: "8th Semester", defaultMarks: 87 },
      { subjectCode: "MKT-804", subjectName: "Rural Marketing", credits: 3, period: "8th Semester", defaultMarks: 85 },
      { subjectCode: "MKT-805", subjectName: "Marketing Policy", credits: 3, period: "8th Semester", defaultMarks: 89 },
      { subjectCode: "MKT-806", subjectName: "Internship Project", credits: 3, period: "8th Semester", defaultMarks: 90 },
      { subjectCode: "MKT-807", subjectName: "Comprehensive Viva", credits: 3, period: "8th Semester", defaultMarks: 92 }
    ]
  },
  {
    code: "BSC-CSE",
    name: "Bachelor of Science in Computer Science & Engineering (CSE)",
    nameBn: "বি.এস.সি. ইন কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিং",
    academicLevel: "Honours",
    department: "Department of Computer Science & Engineering",
    duration: "4 Years (8 Semesters)",
    structureType: "Semester-wise",
    periods: ["1st Semester", "2nd Semester", "3rd Semester", "4th Semester", "5th Semester", "6th Semester", "7th Semester", "8th Semester"],
    majorSubjects: [
      "Software Engineering & Object-Oriented Programming",
      "Data Structures, Algorithms & Computational Complexity",
      "Database Systems, SQL & Cloud Data Architecture",
      "Computer Networks, Cyber Security & Operating Systems",
      "Artificial Intelligence & Machine Learning"
    ],
    defaultCourses: [
      { subjectCode: "CSE-111", subjectName: "Structured Programming Language (C/C++)", credits: 3, period: "1st Semester", defaultMarks: 86 },
      { subjectCode: "CSE-112", subjectName: "Structured Programming Lab", credits: 1.5, period: "1st Semester", defaultMarks: 92 },
      { subjectCode: "CSE-211", subjectName: "Data Structures & Lab", credits: 4, period: "2nd Semester", defaultMarks: 88 },
      { subjectCode: "CSE-311", subjectName: "Algorithms Design & Analysis", credits: 4, period: "3rd Semester", defaultMarks: 87 },
      { subjectCode: "CSE-411", subjectName: "Database Management Systems & Lab", credits: 4, period: "4th Semester", defaultMarks: 89 },
      { subjectCode: "CSE-511", subjectName: "Operating Systems & System Programming", credits: 4, period: "5th Semester", defaultMarks: 85 },
      { subjectCode: "CSE-611", subjectName: "Computer Networks & Network Security", credits: 4, period: "6th Semester", defaultMarks: 90 },
      { subjectCode: "CSE-711", subjectName: "Artificial Intelligence & Neural Networks", credits: 4, period: "7th Semester", defaultMarks: 91 },
      { subjectCode: "CSE-811", subjectName: "Final Senior Capstone Project & Defense", credits: 4, period: "8th Semester", defaultMarks: 95 }
    ]
  },
  {
    code: "BSC-MATH",
    name: "Bachelor of Science (Honours) in Mathematics",
    nameBn: "বি.এস.সি. (অনার্স) গণিত বিভাগ",
    academicLevel: "Honours",
    department: "Department of Mathematics",
    duration: "4 Years (8 Semesters)",
    structureType: "Semester-wise",
    periods: ["1st Semester", "2nd Semester", "3rd Semester", "4th Semester", "5th Semester", "6th Semester", "7th Semester", "8th Semester"],
    majorSubjects: [
      "Advanced Calculus & Differential Geometry",
      "Abstract Algebra, Group Theory & Ring Theory",
      "Complex Analysis & Real Analysis",
      "Numerical Methods, MATLAB & Operations Research"
    ],
    defaultCourses: [
      { subjectCode: "MTH-101", subjectName: "Differential & Integral Calculus", credits: 4, period: "1st Semester", defaultMarks: 88 },
      { subjectCode: "MTH-201", subjectName: "Ordinary Differential Equations", credits: 4, period: "2nd Semester", defaultMarks: 85 },
      { subjectCode: "MTH-301", subjectName: "Linear Algebra & Vector Spaces", credits: 4, period: "3rd Semester", defaultMarks: 89 },
      { subjectCode: "MTH-401", subjectName: "Abstract Algebra I", credits: 4, period: "4th Semester", defaultMarks: 84 },
      { subjectCode: "MTH-501", subjectName: "Real Analysis & Topology", credits: 4, period: "5th Semester", defaultMarks: 86 },
      { subjectCode: "MTH-601", subjectName: "Numerical Analysis & Mathematical Software", credits: 4, period: "6th Semester", defaultMarks: 91 },
      { subjectCode: "MTH-701", subjectName: "Complex Variables & Fourier Transforms", credits: 4, period: "7th Semester", defaultMarks: 88 },
      { subjectCode: "MTH-801", subjectName: "Mathematical Research Monograph & Viva", credits: 4, period: "8th Semester", defaultMarks: 94 }
    ]
  },

  // ==================== MASTERS PROGRAMS (1-2 Year 2-4 Semester Structure) ====================
  {
    code: "MA-ENG",
    name: "Master of Arts in English",
    nameBn: "এম.এ. ইংরেজি বিভাগ",
    academicLevel: "Masters",
    department: "Department of English",
    duration: "1 to 2 Years",
    structureType: "Semester-wise",
    periods: ["1st Semester", "2nd Semester", "3rd Semester", "4th Semester"],
    majorSubjects: [
      "Modern & Contemporary English Literature",
      "Applied Linguistics, ELT Curriculum & Testing",
      "Critical Theory & Cultural Studies",
      "Translation Studies & Global Anglophone Writings"
    ],
    defaultCourses: [
      { subjectCode: "MENG-501", subjectName: "Contemporary Literary Theory & Post-Structuralism", credits: 3, period: "1st Semester", defaultMarks: 84 },
      { subjectCode: "MENG-502", subjectName: "20th Century Continental Fiction & Drama", credits: 3, period: "1st Semester", defaultMarks: 82 },
      { subjectCode: "MENG-503", subjectName: "Advanced Research Methodology in Humanities", credits: 3, period: "1st Semester", defaultMarks: 86 },
      { subjectCode: "MENG-601", subjectName: "Advanced Applied Linguistics & Language Testing", credits: 3, period: "2nd Semester", defaultMarks: 85 },
      { subjectCode: "MENG-602", subjectName: "Post-Colonial Discourses & Subaltern Studies", credits: 3, period: "2nd Semester", defaultMarks: 87 },
      { subjectCode: "MENG-701", subjectName: "South Asian Literature in English Translation", credits: 3, period: "3rd Semester", defaultMarks: 86 },
      { subjectCode: "MENG-702", subjectName: "World Literatures & Diasporic Identities", credits: 3, period: "3rd Semester", defaultMarks: 88 },
      { subjectCode: "MENG-801", subjectName: "Master's Thesis / Dissertation Defense & Comprehensive Viva", credits: 6, period: "4th Semester", defaultMarks: 92 }
    ]
  },
  {
    code: "MSS-PS",
    name: "Master of Social Science in Political Science",
    nameBn: "এম.এস.এস. রাষ্ট্রবিজ্ঞান",
    academicLevel: "Masters",
    department: "Department of Political Science",
    duration: "1 to 2 Years",
    structureType: "Semester-wise",
    periods: ["1st Semester", "2nd Semester", "3rd Semester", "4th Semester"],
    majorSubjects: [
      "Democratic Governance & Constitutionalism in Developing States",
      "Global Security, Foreign Policy & Geopolitics",
      "Public Policy Formulation & Bureaucratic Reform",
      "Contemporary Political Philosophy & Global Justice"
    ],
    defaultCourses: [
      { subjectCode: "MPS-501", subjectName: "Advanced Political Analysis & Statecraft", credits: 3, period: "1st Semester", defaultMarks: 85 },
      { subjectCode: "MPS-502", subjectName: "Comparative Politics of South & Southeast Asia", credits: 3, period: "1st Semester", defaultMarks: 83 },
      { subjectCode: "MPS-601", subjectName: "Democratic Transition & Electoral Governance", credits: 3, period: "2nd Semester", defaultMarks: 86 },
      { subjectCode: "MPS-602", subjectName: "Geopolitics of the Indo-Pacific & National Security", credits: 3, period: "2nd Semester", defaultMarks: 88 },
      { subjectCode: "MPS-701", subjectName: "Public Policy Evaluation & Project Management", credits: 3, period: "3rd Semester", defaultMarks: 87 },
      { subjectCode: "MPS-801", subjectName: "Master's Research Thesis & Oral Defense", credits: 6, period: "4th Semester", defaultMarks: 91 }
    ]
  },
  {
    code: "MSS-ECO",
    name: "Master of Social Science in Economics",
    nameBn: "এম.এস.এস. অর্থনীতি",
    academicLevel: "Masters",
    department: "Department of Economics",
    duration: "1 to 2 Years",
    structureType: "Semester-wise",
    periods: ["1st Semester", "2nd Semester", "3rd Semester", "4th Semester"],
    majorSubjects: [
      "Advanced Microeconomic Theory & Game Theory",
      "Advanced Macroeconomics, Inflation & Growth Models",
      "Advanced Econometric Modeling & Time Series Analysis",
      "Development Planning, Sustainable Development & Fiscal Policy"
    ],
    defaultCourses: [
      { subjectCode: "MECO-501", subjectName: "Advanced Microeconomic Analysis", credits: 3, period: "1st Semester", defaultMarks: 88 },
      { subjectCode: "MECO-502", subjectName: "Macroeconomic Policy & International Finance", credits: 3, period: "1st Semester", defaultMarks: 85 },
      { subjectCode: "MECO-601", subjectName: "Advanced Econometrics with Stata / R", credits: 3, period: "2nd Semester", defaultMarks: 90 },
      { subjectCode: "MECO-602", subjectName: "Environmental Economics & Climate Policy", credits: 3, period: "2nd Semester", defaultMarks: 87 },
      { subjectCode: "MECO-701", subjectName: "Development Banking & Microfinance Innovations", credits: 3, period: "3rd Semester", defaultMarks: 89 },
      { subjectCode: "MECO-801", subjectName: "Master's Thesis Research Project & Defense", credits: 6, period: "4th Semester", defaultMarks: 93 }
    ]
  },
  // ==================== MASTER OF BUSINESS ADMINISTRATION (MBA) — MAJOR IN ACCOUNTING ====================
  {
    code: "MBA-ACC",
    name: "Master of Business Administration (MBA)",
    nameBn: "মাস্টার্স অব বিজনেস অ্যাডমিনিস্ট্রেশন (এমবিএ - অ্যাকাউন্টিং)",
    academicLevel: "Masters",
    department: "Department of Accounting & Information Systems",
    duration: "1 Year",
    structureType: "Semester-wise",
    periods: ["1st Semester", "2nd Semester"],
    majorSubjects: [
      "Accounting",
      "Accounting & Information Systems (AIS)",
      "Financial Management & Banking",
      "Strategic Management & Corporate Governance"
    ],
    defaultCourses: [
      // 1st Semester — 7 Subjects (21 Credits)
      {
        id: "mba-acc-sub-01",
        serialNo: "01",
        displayOrder: 1,
        subjectCode: "ACT-601",
        subjectName: "Accounting Theory & Standards",
        credits: 3,
        period: "1st Semester",
        defaultMarks: 86
      },
      {
        id: "mba-acc-sub-02",
        serialNo: "02",
        displayOrder: 2,
        subjectCode: "ACT-602",
        subjectName: "Cost Accounting",
        credits: 3,
        period: "1st Semester",
        defaultMarks: 84
      },
      {
        id: "mba-acc-sub-03",
        serialNo: "03",
        displayOrder: 3,
        subjectCode: "ACT-603",
        subjectName: "Management Accounting",
        credits: 3,
        period: "1st Semester",
        defaultMarks: 85
      },
      {
        id: "mba-acc-sub-04",
        serialNo: "04",
        displayOrder: 4,
        subjectCode: "ACT-604",
        subjectName: "Financial Management",
        credits: 3,
        period: "1st Semester",
        defaultMarks: 87
      },
      {
        id: "mba-acc-sub-05",
        serialNo: "05",
        displayOrder: 5,
        subjectCode: "ACT-605",
        subjectName: "Advanced Financial Accounting",
        credits: 3,
        period: "1st Semester",
        defaultMarks: 88
      },
      {
        id: "mba-acc-sub-06",
        serialNo: "06",
        displayOrder: 6,
        subjectCode: "ACT-606",
        subjectName: "Strategic Management",
        credits: 3,
        period: "1st Semester",
        defaultMarks: 85
      },
      {
        id: "mba-acc-sub-07",
        serialNo: "07",
        displayOrder: 7,
        subjectCode: "ACT-607",
        subjectName: "International Finance",
        credits: 3,
        period: "1st Semester",
        defaultMarks: 84
      },

      // 2nd Semester — 8 Subjects (27 Credits)
      {
        id: "mba-acc-sub-08",
        serialNo: "08",
        displayOrder: 8,
        subjectCode: "ACT-608",
        subjectName: "Corporate Governance",
        credits: 3,
        period: "2nd Semester",
        defaultMarks: 86
      },
      {
        id: "mba-acc-sub-09",
        serialNo: "09",
        displayOrder: 9,
        subjectCode: "ACT-609",
        subjectName: "Research Methodology",
        credits: 3,
        period: "2nd Semester",
        defaultMarks: 88
      },
      {
        id: "mba-acc-sub-10",
        serialNo: "10",
        displayOrder: 10,
        subjectCode: "ACT-610",
        subjectName: "Contemporary Accounting Issues",
        credits: 3,
        period: "2nd Semester",
        defaultMarks: 85
      },
      {
        id: "mba-acc-sub-11",
        serialNo: "11",
        displayOrder: 11,
        subjectCode: "ACT-611",
        subjectName: "Advanced Cost & Management Accounting",
        credits: 3,
        period: "2nd Semester",
        defaultMarks: 87
      },
      {
        id: "mba-acc-sub-12",
        serialNo: "12",
        displayOrder: 12,
        subjectCode: "ACT-612",
        subjectName: "Corporate Tax Planning",
        credits: 3,
        period: "2nd Semester",
        defaultMarks: 86
      },
      {
        id: "mba-acc-sub-13",
        serialNo: "13",
        displayOrder: 13,
        subjectCode: "ACT-613",
        subjectName: "Managerial Control Accounting",
        credits: 3,
        period: "2nd Semester",
        defaultMarks: 88
      },
      {
        id: "mba-acc-sub-14",
        serialNo: "14",
        displayOrder: 14,
        subjectCode: "ACT-614",
        subjectName: "Forensic Accounting",
        credits: 3,
        period: "2nd Semester",
        defaultMarks: 89
      },
      {
        id: "mba-acc-sub-15",
        serialNo: "15",
        displayOrder: 15,
        subjectCode: "ACT-615",
        subjectName: "Internship, Project Paper and Defense",
        credits: 6,
        period: "2nd Semester",
        defaultMarks: 95
      }
    ]
  },
  {
    code: "MBA-EXEC",
    name: "Master of Business Administration (Executive / Regular MBA)",
    nameBn: "মাস্টার্স অব বিজনেস অ্যাডমিনিস্ট্রেশন (এমবিএ)",
    academicLevel: "Masters",
    department: "Faculty of Business Administration",
    duration: "1 to 2 Years",
    structureType: "Semester-wise",
    periods: ["1st Semester", "2nd Semester", "3rd Semester", "4th Semester"],
    majorSubjects: [
      "Financial Management & Corporate Investment Strategies",
      "Strategic Marketing Management & Brand Leadership",
      "Strategic Human Resource Management (SHRM)",
      "Supply Chain Operations & Global Logistics",
      "Corporate Entrepreneurship & Fintech Innovations"
    ],
    defaultCourses: [
      { subjectCode: "MBA-501", subjectName: "Managerial Economics & Decision Science", credits: 3, period: "1st Semester", defaultMarks: 86 },
      { subjectCode: "MBA-502", subjectName: "Financial Reporting & Managerial Accounting", credits: 3, period: "1st Semester", defaultMarks: 84 },
      { subjectCode: "MBA-503", subjectName: "Strategic Corporate Management", credits: 3, period: "1st Semester", defaultMarks: 88 },
      { subjectCode: "MBA-601", subjectName: "Corporate Financial Strategy & Risk Management", credits: 3, period: "2nd Semester", defaultMarks: 87 },
      { subjectCode: "MBA-602", subjectName: "Strategic Marketing & Digital Transformation", credits: 3, period: "2nd Semester", defaultMarks: 89 },
      { subjectCode: "MBA-701", subjectName: "Leadership, Organizational Dynamics & Ethics", credits: 3, period: "3rd Semester", defaultMarks: 88 },
      { subjectCode: "MBA-702", subjectName: "Global Supply Chain & Operations Analytics", credits: 3, period: "3rd Semester", defaultMarks: 86 },
      { subjectCode: "MBA-801", subjectName: "Executive Capstone Consultancy / Thesis & Defense", credits: 6, period: "4th Semester", defaultMarks: 94 }
    ]
  },
  {
    code: "MSC-CSE",
    name: "Master of Science in Computer Science & Engineering (M.Sc. CSE)",
    nameBn: "এম.এস.সি. কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিং",
    academicLevel: "Masters",
    department: "Department of Computer Science & Engineering",
    duration: "1.5 to 2 Years",
    structureType: "Semester-wise",
    periods: ["1st Semester", "2nd Semester", "3rd Semester", "4th Semester"],
    majorSubjects: [
      "Machine Learning, Deep Learning & Computer Vision",
      "Advanced Distributed Systems & Cloud Infrastructure",
      "Cyber Threat Intelligence & Cryptographic Protocols",
      "Big Data Analytics, NLP & High Performance Computing"
    ],
    defaultCourses: [
      { subjectCode: "MCSE-501", subjectName: "Advanced Algorithms & Optimization", credits: 3, period: "1st Semester", defaultMarks: 90 },
      { subjectCode: "MCSE-502", subjectName: "Deep Learning & Artificial Neural Networks", credits: 3, period: "1st Semester", defaultMarks: 92 },
      { subjectCode: "MCSE-601", subjectName: "Cloud Architecture & Microservices", credits: 3, period: "2nd Semester", defaultMarks: 89 },
      { subjectCode: "MCSE-602", subjectName: "Information Security & Cryptanalysis", credits: 3, period: "2nd Semester", defaultMarks: 91 },
      { subjectCode: "MCSE-701", subjectName: "Big Data Processing & Distributed Databases", credits: 3, period: "3rd Semester", defaultMarks: 93 },
      { subjectCode: "MCSE-801", subjectName: "Master's Thesis Research & International Publication", credits: 6, period: "4th Semester", defaultMarks: 96 }
    ]
  },
  {
    code: "MA-BEN",
    name: "Master of Arts in Bengali",
    nameBn: "এম.এ. বাংলা বিভাগ",
    academicLevel: "Masters",
    department: "Department of Bengali",
    duration: "1 to 2 Years",
    structureType: "Semester-wise",
    periods: ["1st Semester", "2nd Semester", "3rd Semester", "4th Semester"],
    majorSubjects: [
      "আধুনিক বাংলা কবিতা ও নন্দনতত্ত্ব",
      "রবীন্দ্র-উত্তর উপন্যাস ও কথাসাহিত্য",
      "লোকসাহিত্য, লোকসংস্কৃতি ও নৃবিজ্ঞান",
      "তুলনামূলক সাহিত্য ও অনুবাদ তত্ত্ব"
    ],
    defaultCourses: [
      { subjectCode: "MBEN-501", subjectName: "আধুনিক বাংলা কাব্যের নন্দনতত্ত্ব ও দার্শনিক ভিত্তি", credits: 3, period: "1st Semester", defaultMarks: 86 },
      { subjectCode: "MBEN-502", subjectName: "বাংলাদেশের কথাসাহিত্য ও মুক্তিযুদ্ধোত্তর সাহিত্য", credits: 3, period: "1st Semester", defaultMarks: 88 },
      { subjectCode: "MBEN-601", subjectName: "লোকসংস্কৃতি গবেষণা ও ফিল্ডওয়ার্ক পদ্ধতি", credits: 3, period: "2nd Semester", defaultMarks: 85 },
      { subjectCode: "MBEN-602", subjectName: "তুলনামূলক সাহিত্য ও প্রাচ্য-পাশ্চাত্য সাহিত্যতত্ত্ব", credits: 3, period: "2nd Semester", defaultMarks: 87 },
      { subjectCode: "MBEN-701", subjectName: "বাংলা নাট্যসাহিত্য ও আধুনিক প্রয়োগরীতি", credits: 3, period: "3rd Semester", defaultMarks: 89 },
      { subjectCode: "MBEN-801", subjectName: "মাস্টার্স গবেষণা সন্দর্ভ ও ভাইভা ভয়েস", credits: 6, period: "4th Semester", defaultMarks: 93 }
    ]
  }
];

export function getProgramsByLevel(level: "Degree Pass" | "Honours" | "Masters"): DegreeProgram[] {
  return DEGREE_PROGRAMS_CATALOG.filter((p) => p.academicLevel === level);
}

export function getProgramByCode(code: string): DegreeProgram | undefined {
  const clean = code.toLowerCase().trim();
  if (clean === "bba" || clean === "bba-acc" || clean === "bba-ais") {
    return DEGREE_PROGRAMS_CATALOG.find((p) => p.code === "BBA-ACC" || p.code === "BBA-AIS");
  }
  if (clean === "mba-acc" || clean === "mba-accounting") {
    return DEGREE_PROGRAMS_CATALOG.find((p) => p.code === "MBA-ACC");
  }
  if (clean === "mba" || clean === "mba-gen" || clean === "mba-exec") {
    return DEGREE_PROGRAMS_CATALOG.find((p) => p.code === "MBA-ACC" || p.code === "MBA-EXEC");
  }
  if (clean === "ba-his" || clean === "ba-history" || clean === "history") {
    return DEGREE_PROGRAMS_CATALOG.find((p) => p.code === "BA-HIS");
  }
  return DEGREE_PROGRAMS_CATALOG.find((p) => p.code.toLowerCase() === clean);
}

/**
 * Returns the standardized default BBA in Accounting curriculum (126 Credits, 8 Semesters)
 */
export function getBbaAccountingCurriculum(): DegreeProgram {
  const prog = DEGREE_PROGRAMS_CATALOG.find((p) => p.code === "BBA-ACC")!;
  return prog;
}

/**
 * Returns the standardized default MBA in Accounting curriculum (48 Credits, 2 Semesters, 15 Subjects)
 */
export function getMbaAccountingCurriculum(): DegreeProgram {
  const prog = DEGREE_PROGRAMS_CATALOG.find((p) => p.code === "MBA-ACC")!;
  return prog;
}

/**
 * Returns the standardized default Bachelor of Arts (BA) in History curriculum (125 Credits, 8 Semesters, 42 Subjects)
 */
export function getBaHistoryCurriculum(): DegreeProgram {
  const prog = DEGREE_PROGRAMS_CATALOG.find((p) => p.code === "BA-HIS")!;
  return prog;
}

/**
 * Generate default semester results populated with realistic courses for the given program
 */
export function generateDefaultSemesterResults(program: DegreeProgram, marksOffset = 0): SemesterResult[] {
  const results: SemesterResult[] = [];

  for (const period of program.periods) {
    const periodCourses = program.defaultCourses.filter((c) => c.period === period);
    
    // If no specific courses for this period in template, generate standard course
    const coursesToUse: DegreeCourse[] = periodCourses.length > 0 
      ? periodCourses 
      : [
          { subjectCode: `${program.code}-${period.replace(/\s+/g, "").toUpperCase()}-01`, subjectName: `${program.name} - Core Paper I`, credits: 3, period, defaultMarks: 80 },
          { subjectCode: `${program.code}-${period.replace(/\s+/g, "").toUpperCase()}-02`, subjectName: `${program.name} - Core Paper II`, credits: 3, period, defaultMarks: 82 },
          { subjectCode: `${program.code}-${period.replace(/\s+/g, "").toUpperCase()}-03`, subjectName: `${program.name} - Elective / Practical`, credits: 3, period, defaultMarks: 85 }
        ];

    const subjects: SubjectGrade[] = coursesToUse.map((c, cIdx) => {
      const marks = Math.min(98, Math.max(45, (c.defaultMarks || 80) + marksOffset));
      const gp = getDiplomaGradePointFromMarks(marks);
      return {
        id: c.id || `${program.code.toLowerCase()}-${period.replace(/\s+/g, "").toLowerCase()}-${cIdx + 1}`,
        serialNo: c.serialNo || String(cIdx + 1).padStart(2, "0"),
        displayOrder: c.displayOrder || cIdx + 1,
        subjectCode: c.subjectCode,
        subjectName: c.subjectName,
        marks: marks,
        gradePoint: gp,
        credit: c.credits,
        credits: c.credits,
        letterGrade: getDiplomaLetterGrade(gp),
        year: period
      };
    });

    let totalWeighted = 0;
    let totalCredits = 0;
    for (const s of subjects) {
      const cred = s.credit || 3;
      totalWeighted += s.gradePoint * cred;
      totalCredits += cred;
    }
    const semesterGpa = totalCredits > 0 ? Math.min(4.00, Math.round((totalWeighted / totalCredits) * 100) / 100) : 3.50;

    results.push({
      semesterName: period,
      semesterGpa: semesterGpa,
      totalCredits: totalCredits,
      publicationDate: "2024-05-15",
      subjects: subjects
    });
  }

  // Deterministic, realistic CGPA per program (3.42 - 3.82) so generated subjects & semesters
  // always show authentic variation (B, B+, A-, A, A+) instead of uniform 4.00s.
  let codeHash = 0;
  for (let i = 0; i < program.code.length; i++) {
    codeHash = (codeHash * 31 + program.code.charCodeAt(i)) % 100;
  }
  const baseRealisticCgpa = 3.44 + (codeHash % 24) * 0.01 + marksOffset * 0.04;
  const targetRealisticCgpa = Math.min(3.84, Math.max(3.15, Math.round(baseRealisticCgpa * 100) / 100));

  return distributeDegreeSemesterGrades(
    results,
    targetRealisticCgpa,
    `${program.code}-${marksOffset}-${program.defaultCourses.length}`
  );
}
