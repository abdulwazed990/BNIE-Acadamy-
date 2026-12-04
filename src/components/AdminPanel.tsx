import { useState, FormEvent, ChangeEvent } from "react";
import { 
  Category, Group, Religion, Student, SubjectGrade, calculateFinalGpa, 
  getGradePointFromMarks, generateSecureToken, getDiplomaLetterGrade, 
  getDiplomaGradePointFromMarks, calculateDiplomaGpa,
  isDivisionSystemStudent, calculateDivisionFromMarks 
} from "../types";
import { getFixedSubjectList, generateEmptySubjectGrades, getSubjectCode, getSubjectImage } from "../data/subjectLoader";
import { PASSPORT_AVATARS } from "../data/defaultStudents";
import Logo from "./Logo";
import { 
  Plus, Edit2, Trash2, Eye, ShieldCheck, LogOut, Search, User, Key, 
  Calendar, FileText, School, Clock, Upload, ArrowRight, Save, X, Image as ImageIcon,
  BookOpen, Tablet, CheckCircle2, Lock, ToggleLeft, ToggleRight, RefreshCw, Unlock,
  Loader2, AlertCircle, LayoutTemplate, GraduationCap, Landmark, Zap
} from "lucide-react";
import { motion } from "motion/react";
import { 
  getStoredHandbooks, saveStoredHandbooks, HandbookItem,
  getStoredEbooks, saveStoredEbooks, EbookItem
} from "../data/resourcesData";
import LeadershipAdminModule from "./LeadershipAdminModule";
import HomepageAdminModule from "./HomepageAdminModule";
import AcademicProgramAdminModule from "./AcademicProgramAdminModule";
import InstitutionalRecognitionAdminModule from "./InstitutionalRecognitionAdminModule";
import ElectricalCurriculumExplorer from "./ElectricalCurriculumExplorer";
import DegreeStudentForm from "./DegreeStudentForm";
import { 
  generateSchoolRollNumber, 
  generateSchoolRegistrationNumber 
} from "../lib/academicNumberingService";
import { distributeDiplomaSubjectGrades, normalizeDiplomaStudentGrades } from "../lib/diplomaGradeDistributor";
import { toStudentSubjectGrades } from "../data/electrical2022Catalog";
import { fetchElectrical2022Subjects } from "../lib/diplomaCurriculumService";

interface AdminPanelProps {
  students: Student[];
  onAddStudent: (student: Student) => Promise<void> | void;
  onUpdateStudent: (student: Student) => Promise<void> | void;
  onDeleteStudent: (id: string) => Promise<void> | void;
  onViewStudent: (student: Student) => void;
}

export default function AdminPanel({ 
  students, 
  onAddStudent, 
  onUpdateStudent, 
  onDeleteStudent,
  onViewStudent 
}: AdminPanelProps) {
  
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Dashboard Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<Category | "ALL">("ALL");

  // Admin section tab: "students" | "academic" | "electrical-2022" | "resources" | "leadership" | "homepage" | "recognition"
  const [adminActiveTab, setAdminActiveTab] = useState<"students" | "academic" | "electrical-2022" | "resources" | "leadership" | "homepage" | "recognition">("students");
  const [adminHandbooks, setAdminHandbooks] = useState<HandbookItem[]>(() => getStoredHandbooks());
  const [adminEbooks, setAdminEbooks] = useState<EbookItem[]>(() => getStoredEbooks());

  const handleToggleHandbookAvailability = (id: string) => {
    const updated = adminHandbooks.map((h) => (h.id === id ? { ...h, isAvailable: !h.isAvailable } : h));
    setAdminHandbooks(updated);
    saveStoredHandbooks(updated);
  };

  const handleToggleEbookAvailability = (id: string) => {
    const updated = adminEbooks.map((e) => (e.id === id ? { ...e, isAvailable: !e.isAvailable } : e));
    setAdminEbooks(updated);
    saveStoredEbooks(updated);
  };

  // Add / Edit Form Modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [isSavingStudent, setIsSavingStudent] = useState(false);
  const [saveStudentError, setSaveStudentError] = useState("");

  // Form Fields
  const [formCategory, setFormCategory] = useState<Category>(Category.SSC);
  const [formGroup, setFormGroup] = useState<Group>(Group.SCIENCE);
  const [formReligion, setFormReligion] = useState<Religion>(Religion.ISLAM);
  const [formName, setFormName] = useState("");
  const [formFatherName, setFormFatherName] = useState("");
  const [formMotherName, setFormMotherName] = useState("");
  const [formDob, setFormDob] = useState("");
  const [formRoll, setFormRoll] = useState("");
  const [formReg, setFormReg] = useState("");
  const [formRegistrationYear, setFormRegistrationYear] = useState("");
  const [formAdmissionYear, setFormAdmissionYear] = useState("");
  const [formExaminationYear, setFormExaminationYear] = useState("");
  const [isRegRollUnlocked, setIsRegRollUnlocked] = useState(false);
  const [formInstitute, setFormInstitute] = useState("");
  const [formSession, setFormSession] = useState("");
  const [formPassingYear, setFormPassingYear] = useState("");
  const [formCertificateSerial, setFormCertificateSerial] = useState("");
  const [formIssueDate, setFormIssueDate] = useState("");
  const [formPhoto, setFormPhoto] = useState(PASSPORT_AVATARS.male1);
  const [formSubjects, setFormSubjects] = useState<SubjectGrade[]>([]);
  const [formDivision, setFormDivision] = useState<string>("First Division");

  // Historical Rule: Pre-2001 (1995-2000) SSC & HSC followed the traditional Bangladesh Board Division System (No GPA)
  const isPre2001Division = (formCategory === Category.SSC || formCategory === Category.HSC) && (() => {
    const yr = parseInt(formPassingYear, 10);
    return !isNaN(yr) && yr > 1950 && yr <= 2000;
  })();

  // Quick Results Distribution Board States
  const [quickGpaInput, setQuickGpaInput] = useState("");
  const [quickMarksInput, setQuickMarksInput] = useState("");

  // Simple hardcoded admin credentials
  const ADMIN_CREDENTIALS = {
    username: "Sa7@kL3!",
    password: "Sa7@kL3!"
  };

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    if (username.trim() === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
      setIsAuthenticated(true);
      setLoginError("");
    } else {
      setLoginError("Invalid Username or Password.");
    }
  };

  // When changing category, group, or religion in the form, regenerate subject inputs
  const handleFormCategoryGroupReligionChange = (
    newCategory: Category,
    newGroup: Group,
    newReligion: Religion,
    currentSubjects: SubjectGrade[] = []
  ) => {
    if (newCategory === Category.DIPLOMA && (newGroup === Group.MECHANICAL_ENGINEERING || newGroup === Group.ELECTRONICS_TECHNOLOGY || newGroup === Group.ELECTRICAL_ELECTRONICS_ENGINEERING || newGroup === Group.AIR_CONDITION_MAINTENANCE)) {
      const emptyPreset = generateEmptySubjectGrades(newCategory, newGroup, newReligion);
      const updatedPreset = emptyPreset.map((sub) => {
        const match = currentSubjects.find((s) => s.subjectCode === sub.subjectCode || s.subjectName === sub.subjectName);
        return {
          ...sub,
          marks: match && match.marks !== undefined ? match.marks : sub.marks,
          gradePoint: match ? match.gradePoint : sub.gradePoint
        };
      });
      setFormSubjects(updatedPreset);
      return;
    }

    // Determine the new required subject titles
    const requiredSubjectNames = getFixedSubjectList(newCategory, newGroup, newReligion);
    const defaultGp = newCategory === Category.DIPLOMA ? 4.0 : 5.0;
    
    // Attempt to map existing grade points/marks to the new list to preserve what was entered
    const updatedSubjects: SubjectGrade[] = requiredSubjectNames.map((name) => {
      const match = currentSubjects.find((s) => s.subjectName === name);
      return {
        subjectName: name,
        subjectCode: getSubjectCode(name),
        marks: match && match.marks !== undefined ? match.marks : 85,
        gradePoint: match ? match.gradePoint : defaultGp // default to max grade point for category
      };
    });

    setFormSubjects(updatedSubjects);
  };

  // Triggered when clicking "Add Student" with optional category
  const openAddModal = (cat: Category = Category.SSC) => {
    setEditingStudentId(null);
    setFormCategory(cat);

    if (cat === Category.DEGREE_PASS || cat === Category.HONOURS || cat === Category.MASTERS) {
      setIsFormOpen(true);
      return;
    }

    const initialPassingYear = "2024";
    const initialSession = "2022-2023";
    const initialRegYear = "2024";
    const generatedRoll = generateSchoolRollNumber(students);
    const { registrationNumber: generatedReg } = generateSchoolRegistrationNumber({
      registrationYear: initialRegYear,
      passingYear: initialPassingYear,
      session: initialSession,
      existingStudents: students
    });

    setFormGroup(cat === Category.DIPLOMA ? Group.MECHANICAL_ENGINEERING : Group.SCIENCE);
    setFormReligion(Religion.ISLAM);
    setFormName("");
    setFormFatherName("");
    setFormMotherName("");
    setFormDob("");
    setFormRoll(generatedRoll);
    setFormReg(generatedReg);
    setFormRegistrationYear(initialRegYear);
    setFormAdmissionYear("2022");
    setFormExaminationYear("2024");
    setIsRegRollUnlocked(true);
    setFormInstitute("Bangladesh National Institute of Education");
    setFormSession(initialSession);
    setFormPassingYear(initialPassingYear);
    setFormCertificateSerial(`BNIE-${cat}-2024-${Math.floor(Math.random() * 89999 + 10000)}`);
    setFormIssueDate("2024-06-20");
    setFormPhoto(PASSPORT_AVATARS.male1);
    setQuickGpaInput("");
    setQuickMarksInput("");
    setFormDivision("First Division");
    
    const initialSubjects = generateEmptySubjectGrades(cat, cat === Category.DIPLOMA ? Group.MECHANICAL_ENGINEERING : Group.SCIENCE, Religion.ISLAM);
    setFormSubjects(initialSubjects);
    setIsFormOpen(true);
  };

  // Re-generate unique 6-digit roll number for new student
  const handleRegenerateSchoolRoll = () => {
    const newRoll = generateSchoolRollNumber(students);
    setFormRoll(newRoll);
  };

  // Re-generate year-based registration number for new student
  const handleRegenerateSchoolReg = () => {
    const targetYr = formRegistrationYear || formPassingYear || "2024";
    const { registrationNumber: newReg, registrationYear: actualYear } = generateSchoolRegistrationNumber({
      registrationYear: targetYr,
      passingYear: formPassingYear,
      session: formSession,
      existingStudents: students
    });
    setFormReg(newReg);
    setFormRegistrationYear(actualYear);
  };

  // Triggered when clicking "Edit"
  const openEditModal = (student: Student) => {
    setEditingStudentId(student.id);
    setFormCategory(student.category);

    // If Degree Pass, Honours, or Masters, open modal directly for DegreeStudentForm
    if (
      student.category === Category.DEGREE_PASS ||
      student.category === Category.HONOURS ||
      student.category === Category.MASTERS ||
      student.academicLevel
    ) {
      setIsFormOpen(true);
      return;
    }

    setFormGroup(student.group);
    setFormReligion(student.religion);
    setFormName(student.name);
    setFormFatherName(student.fatherName);
    setFormMotherName(student.motherName);
    setFormDob(student.dob);
    // Preserve existing student roll & registration permanently without alteration
    setFormRoll(student.rollNumber);
    setFormReg(student.registrationNumber);
    setFormRegistrationYear(student.registrationYear || student.passingYear || "");
    setFormAdmissionYear(student.admissionYear || "");
    setFormExaminationYear(student.examinationYear || student.passingYear || "");
    setIsRegRollUnlocked(false);
    setFormInstitute(student.instituteName);
    setFormSession(student.session);
    setFormPassingYear(student.passingYear);
    setFormCertificateSerial(student.certificateSerialNumber);
    setFormIssueDate(student.issueDate);
    setFormPhoto(student.photoUrl);
    setQuickGpaInput("");
    setQuickMarksInput("");

    // Set division for pre-2001 division system students
    const divResult = calculateDivisionFromMarks(student.subjects);
    setFormDivision(student.division || divResult.division);
    
    // Ensure existing subjects have proper subjectCode, marks, credit, and year
    const normalizedStudent = normalizeDiplomaStudentGrades(student).student;
    const mappedSubjects = normalizedStudent.subjects.map((sub) => ({
      ...sub,
      subjectName: sub.subjectName,
      subjectCode: sub.subjectCode || getSubjectCode(sub.subjectName),
      marks: sub.marks !== undefined ? sub.marks : (sub.gradePoint >= 5.0 ? 85 : sub.gradePoint >= 4.0 ? 74 : sub.gradePoint >= 3.5 ? 64 : sub.gradePoint >= 3.0 ? 54 : sub.gradePoint >= 2.0 ? 44 : sub.gradePoint >= 1.0 ? 35 : 25),
      gradePoint: sub.gradePoint
    }));
    
    setFormSubjects(mappedSubjects);
    setIsFormOpen(true);
  };

  // Compress image before saving to database (converts huge camera photos into tiny ~15KB JPEGs)
  const compressImage = (base64Str: string, maxWidth = 150, maxHeight = 180): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        // Maintain correct portrait aspect ratio
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", 0.7)); // compress to highly efficient JPEG (70% quality)
        } else {
          resolve(base64Str);
        }
      };
      img.onerror = () => {
        resolve(base64Str);
      };
      img.src = base64Str;
    });
  };

  // Base64 Photo Uploader with automatic compression
  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        if (typeof reader.result === "string") {
          try {
            const compressed = await compressImage(reader.result);
            setFormPhoto(compressed);
          } catch (err) {
            console.warn("Image compression failed, using original size:", err);
            setFormPhoto(reader.result);
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Save the student (Create or Update) with authoritative database save confirmation
  const handleSaveStudent = async (e: FormEvent) => {
    e.preventDefault();
    if (isSavingStudent) return;
    setSaveStudentError("");

    const is4PointScale = formCategory === Category.DIPLOMA;
    const maxScale = is4PointScale ? 4.00 : 5.00;

    if (!isPre2001Division) {
      // Validate GPA entries for post-2000 students
      for (const sub of formSubjects) {
        if (isNaN(sub.gradePoint) || sub.gradePoint < 0 || sub.gradePoint > maxScale) {
          if (is4PointScale) {
            alert("Invalid CGPA. Diploma CGPA must be between 0.00 and 4.00.");
          } else {
            alert(`Please enter a valid GPA for "${sub.subjectName}" (0.00 to 5.00).`);
          }
          return;
        }
      }
    } else {
      // Validate marks entries (0-100) for pre-2001 Division system students
      for (const sub of formSubjects) {
        if (sub.marks === undefined || isNaN(sub.marks) || sub.marks < 0 || sub.marks > 100) {
          alert(`Please enter valid Marks for "${sub.subjectName}" (0 to 100).`);
          return;
        }
      }
    }

    // Auto calculate CGPA, Division, and total marks
    const divisionResult = calculateDivisionFromMarks(formSubjects);
    const finalGpa = isPre2001Division
      ? 0.00
      : (is4PointScale ? calculateDiplomaGpa(formSubjects) : calculateFinalGpa(formSubjects));
    const totalMarks = formSubjects.reduce((sum, sub) => sum + (sub.marks || 0), 0);

    // Retrieve or generate a secure verification token for this student
    let secureToken = "";
    if (editingStudentId) {
      const originalStudent = students.find((s) => s.id === editingStudentId);
      secureToken = originalStudent?.secureToken || generateSecureToken();
    } else {
      secureToken = generateSecureToken();
    }

    const studentData: Student = {
      id: editingStudentId || `student_${Date.now()}`,
      category: formCategory,
      group: formGroup,
      religion: formReligion,
      name: formName.trim(),
      fatherName: formFatherName.trim(),
      motherName: formMotherName.trim(),
      dob: formDob,
      rollNumber: formRoll.trim(),
      registrationNumber: formReg.trim(),
      instituteName: formInstitute.trim(),
      session: formSession.trim(),
      passingYear: formPassingYear.trim(),
      registrationYear: formRegistrationYear.trim() || formPassingYear.trim(),
      admissionYear: formAdmissionYear.trim() || undefined,
      examinationYear: formExaminationYear.trim() || formPassingYear.trim(),
      certificateSerialNumber: formCertificateSerial.trim(),
      issueDate: formIssueDate,
      photoUrl: formPhoto,
      secureToken: secureToken,
      subjects: formSubjects,
      finalGpa: finalGpa,
      totalMarks: totalMarks,
      gradingSystem: isPre2001Division ? "Division" : "GPA",
      division: isPre2001Division ? (formDivision || divisionResult.division) : undefined
    };

    try {
      setIsSavingStudent(true);
      if (editingStudentId) {
        await onUpdateStudent(studentData);
      } else {
        // Check if roll and reg already exist in the selected category to prevent duplicates
        const exists = students.some(
          (s) => 
            s.rollNumber === studentData.rollNumber && 
            s.registrationNumber === studentData.registrationNumber && 
            s.category === studentData.category
        );
        if (exists) {
          alert("A student with this Roll, Registration, and Category already exists!");
          setIsSavingStudent(false);
          return;
        }
        await onAddStudent(studentData);
      }

      // Only close modal once database write has strictly succeeded
      setIsFormOpen(false);
      setSaveStudentError("");
    } catch (saveErr) {
      console.error("Save student error in AdminPanel:", saveErr);
      setSaveStudentError(
        saveErr instanceof Error ? saveErr.message : "Failed to save student record to persistent database. Form data has been preserved."
      );
    } finally {
      setIsSavingStudent(false);
    }
  };

  // Update a single subject's grade point and automatically update marks
  const handleSubjectGradeChange = (index: number, val: string) => {
    const is4PointScale = formCategory === Category.DIPLOMA;
    const maxScale = is4PointScale ? 4.00 : 5.00;

    let parsed = parseFloat(val);
    if (val === "" || isNaN(parsed)) parsed = 0;
    if (parsed < 0) parsed = 0;
    if (parsed > maxScale) parsed = maxScale;
    
    const updated = [...formSubjects];
    let marks = updated[index].marks || 85;
    if (is4PointScale) {
      if (parsed >= 4.00) marks = 85;
      else if (parsed >= 3.75) marks = 76;
      else if (parsed >= 3.50) marks = 71;
      else if (parsed >= 3.25) marks = 66;
      else if (parsed >= 3.00) marks = 61;
      else if (parsed >= 2.75) marks = 56;
      else if (parsed >= 2.50) marks = 51;
      else if (parsed >= 2.25) marks = 46;
      else if (parsed >= 2.00) marks = 41;
      else marks = 25;
    } else {
      if (parsed >= 5.0) marks = 85;
      else if (parsed >= 4.0) marks = 74;
      else if (parsed >= 3.5) marks = 64;
      else if (parsed >= 3.0) marks = 54;
      else if (parsed >= 2.0) marks = 44;
      else if (parsed >= 1.0) marks = 35;
      else marks = 25;
    }

    updated[index] = {
      ...updated[index],
      gradePoint: Math.round(parsed * 100) / 100,
      marks
    };
    setFormSubjects(updated);
  };

  // Update a single subject's marks in form state and automatically calculate GP
  const handleSubjectMarksChange = (index: number, val: string) => {
    const is4PointScale = formCategory === Category.DIPLOMA;

    let parsed = parseInt(val);
    if (isNaN(parsed) || val === "") parsed = 0;
    if (parsed < 0) parsed = 0;
    if (parsed > 100) parsed = 100;
    
    const updated = [...formSubjects];
    const gp = isPre2001Division
      ? 0
      : (is4PointScale ? getDiplomaGradePointFromMarks(parsed) : getGradePointFromMarks(parsed));
    updated[index] = {
      ...updated[index],
      marks: parsed,
      gradePoint: gp
    };
    setFormSubjects(updated);

    if (isPre2001Division) {
      const divRes = calculateDivisionFromMarks(updated);
      setFormDivision(divRes.division);
    }
  };

  // Automatic distribution of entered GPA/CGPA across all subjects
  const handleDistributeByGpa = () => {
    const isDiploma = formCategory === Category.DIPLOMA;
    const maxScale = isDiploma ? 4.00 : 5.00;
    const totalGpa = parseFloat(quickGpaInput);

    if (isNaN(totalGpa) || totalGpa < 0 || totalGpa > maxScale) {
      if (isDiploma) {
        alert("Invalid CGPA. Diploma CGPA must be between 0.00 and 4.00.");
      } else {
        alert("Please enter a valid Total GPA (0.00 to 5.00) to distribute.");
      }
      return;
    }
    
    const numSubjects = formSubjects.length;
    if (numSubjects === 0) return;

    if (isDiploma) {
      const distributed = distributeDiplomaSubjectGrades(
        formSubjects,
        totalGpa,
        `${formRoll || formName || "diploma"}-${Date.now()}`
      );
      setFormSubjects(distributed);
      return;
    }

    let distributedPoints = Array(numSubjects).fill(totalGpa);
    
    // Add small realistic variation if totalGpa is not extremely high or low
    if (totalGpa > 1.0 && totalGpa < maxScale) {
      for (let i = 0; i < numSubjects; i++) {
        const offset = (i % 2 === 0 ? 1 : -1) * (0.3 + (i % 3) * 0.15);
        distributedPoints[i] = Math.max(1.0, Math.min(maxScale, distributedPoints[i] + offset));
      }
    }

    const isCreditWeighted = isDiploma && formSubjects.some(s => s.credit !== undefined && s.credit > 0);

    if (isCreditWeighted) {
      const totalCredits = formSubjects.reduce((sum, s) => sum + (s.credit || 1), 0);
      const targetWeightedSum = totalGpa * totalCredits;
      let currentWeightedSum = formSubjects.reduce((sum, s, idx) => sum + (distributedPoints[idx] * (s.credit || 1)), 0);
      let diff = targetWeightedSum - currentWeightedSum;

      let iter = 0;
      while (Math.abs(diff) > 0.001 && iter < 100) {
        const step = diff / totalCredits;
        for (let i = 0; i < numSubjects; i++) {
          distributedPoints[i] = Math.max(0.0, Math.min(maxScale, distributedPoints[i] + step));
        }
        currentWeightedSum = formSubjects.reduce((sum, s, idx) => sum + (distributedPoints[idx] * (s.credit || 1)), 0);
        diff = targetWeightedSum - currentWeightedSum;
        iter++;
      }
    } else {
      const totalPoints = totalGpa * numSubjects;
      let currentSum = distributedPoints.reduce((a, b) => a + b, 0);
      let diff = totalPoints - currentSum;
      let iter = 0;
      while (Math.abs(diff) > 0.001 && iter < 100) {
        const step = diff / numSubjects;
        for (let i = 0; i < numSubjects; i++) {
          distributedPoints[i] = Math.max(0.0, Math.min(maxScale, distributedPoints[i] + step));
        }
        currentSum = distributedPoints.reduce((a, b) => a + b, 0);
        diff = totalPoints - currentSum;
        iter++;
      }
    }
    
    // Update form subjects
    const updated = formSubjects.map((sub, i) => {
      const gp = Math.round(distributedPoints[i] * 100) / 100;
      let marks = 85;
      if (isDiploma) {
        if (gp >= 4.00) marks = 85;
        else if (gp >= 3.75) marks = 76;
        else if (gp >= 3.50) marks = 71;
        else if (gp >= 3.25) marks = 66;
        else if (gp >= 3.00) marks = 61;
        else if (gp >= 2.75) marks = 56;
        else if (gp >= 2.50) marks = 51;
        else if (gp >= 2.25) marks = 46;
        else if (gp >= 2.00) marks = 41;
        else marks = 25;
      } else {
        if (gp >= 5.0) marks = 85;
        else if (gp >= 4.0) marks = 74;
        else if (gp >= 3.5) marks = 64;
        else if (gp >= 3.0) marks = 54;
        else if (gp >= 2.0) marks = 44;
        else if (gp >= 1.0) marks = 36;
        else marks = 25;
      }
      
      return {
        ...sub,
        gradePoint: gp,
        marks
      };
    });
    
    setFormSubjects(updated);
  };

  // Automatic distribution of entered Total Marks across all subjects
  const handleDistributeByMarks = () => {
    const totalMarks = parseInt(quickMarksInput);
    const numSubjects = formSubjects.length;
    const maxPossibleMarks = numSubjects * 100;
    if (isNaN(totalMarks) || totalMarks < 0 || totalMarks > maxPossibleMarks) {
      alert(`Please enter a valid Total Marks (0 to ${maxPossibleMarks}) to distribute.`);
      return;
    }
    
    // Distribute marks so that sum of all marks is exactly totalMarks, and each mark is in [0, 100]
    let distributedMarks = Array(numSubjects).fill(Math.floor(totalMarks / numSubjects));
    let remainder = totalMarks % numSubjects;
    for (let i = 0; i < remainder; i++) {
      distributedMarks[i] += 1;
    }
    
    // Introduce realistic varied distribution across subjects & years
    if (totalMarks > numSubjects * 33 && totalMarks < numSubjects * 95) {
      const rounds = numSubjects * 2;
      for (let r = 0; r < rounds; r++) {
        const i = Math.floor(Math.random() * numSubjects);
        const j = Math.floor(Math.random() * numSubjects);
        if (i !== j) {
          const spread = Math.floor(Math.random() * 9) + 2;
          if (distributedMarks[i] + spread <= 96 && distributedMarks[j] - spread >= 40) {
            distributedMarks[i] += spread;
            distributedMarks[j] -= spread;
          }
        }
      }
    }
    
    // Update form subjects with calculated gradePoints based on marks
    const updated = formSubjects.map((sub, i) => {
      const mark = distributedMarks[i];
      const is4PointScale = formCategory === Category.DIPLOMA;
      const gp = isPre2001Division
        ? 0
        : (is4PointScale ? getDiplomaGradePointFromMarks(mark) : getGradePointFromMarks(mark));
      return {
        ...sub,
        marks: mark,
        gradePoint: gp
      };
    });
    
    setFormSubjects(updated);

    if (isPre2001Division) {
      const divRes = calculateDivisionFromMarks(updated);
      setFormDivision(divRes.division);
    }
  };

  // Quick distribution for Bangladesh Board Division System (pre-2001)
  const handleDistributeByDivision = (tier: "Star" | "First" | "Second" | "Third") => {
    const numSubjects = formSubjects.length;
    if (numSubjects === 0) return;

    let targetAvg = 65;
    if (tier === "Star") targetAvg = 78;
    else if (tier === "First") targetAvg = 65;
    else if (tier === "Second") targetAvg = 52;
    else if (tier === "Third") targetAvg = 40;

    const updated = formSubjects.map((sub, idx) => {
      // Natural variation across subjects so marks are not unrealistically identical
      const variance = (idx % 2 === 0 ? 1 : -1) * (((idx * 3) % 9) - 4);
      let mark = targetAvg + variance;
      if (tier === "Star") mark = Math.max(75, Math.min(94, mark));
      else if (tier === "First") mark = Math.max(60, Math.min(84, mark));
      else if (tier === "Second") mark = Math.max(45, Math.min(59, mark));
      else mark = Math.max(34, Math.min(44, mark));

      return {
        ...sub,
        marks: mark,
        gradePoint: 0
      };
    });

    const divRes = calculateDivisionFromMarks(updated);
    setFormSubjects(updated);
    setFormDivision(divRes.division);
    setQuickMarksInput(divRes.totalMarks.toString());
  };

  // Filters students based on search and category tab
  const filteredStudents = students.filter((s) => {
    const matchCategory = activeCategory === "ALL" || s.category === activeCategory;
    const searchLower = searchQuery.toLowerCase().trim();
    const matchSearch = 
      !searchLower ||
      s.name.toLowerCase().includes(searchLower) ||
      s.rollNumber.toLowerCase().includes(searchLower) ||
      s.registrationNumber.toLowerCase().includes(searchLower) ||
      s.instituteName.toLowerCase().includes(searchLower) ||
      (s.certificateSerialNumber && s.certificateSerialNumber.toLowerCase().includes(searchLower));
    return matchCategory && matchSearch;
  });

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 no-print">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-gray-200 shadow-xl overflow-hidden"
        >
          {/* Header */}
          <div className="bg-[#006a4e] text-white p-6 text-center space-y-2">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-2 p-1 shadow-md">
              <Logo size={56} />
            </div>
            <h3 className="font-bold text-lg font-sans">Secure Administrative Login</h3>
            <p className="text-xs text-emerald-100">Bangladesh National Institute of Education CMS</p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="p-6 space-y-4">

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block">
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  required
                  autoComplete="off"
                  placeholder=""
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-hidden focus:border-[#006a4e] text-gray-900"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block">
                Password
              </label>
              <div className="relative">
                <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="password"
                  required
                  autoComplete="off"
                  placeholder=""
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-hidden focus:border-[#006a4e] text-gray-900"
                />
              </div>
            </div>

            {loginError && (
              <p className="text-xs text-red-600 font-semibold bg-red-50 p-2.5 rounded-lg border border-red-100">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="w-full bg-[#006a4e] hover:bg-[#00563f] text-white font-bold py-3 px-4 rounded-xl transition-colors cursor-pointer flex items-center justify-center space-x-2 text-sm uppercase tracking-wider"
            >
              <span>Authenticate Access</span>
              <ArrowRight className="w-4 h-4 text-emerald-200" />
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 no-print">
      
      {/* Top Admin Dashboard Controls */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
        <div className="flex items-center space-x-3.5">
          <Logo size={56} className="shrink-0" />
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-gray-950 font-sans tracking-tight">
              Administrative Control Panel
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              Registered Core Candidates: <span className="font-bold text-[#006a4e]">{students.length}</span> records online.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={openAddModal}
            className="inline-flex items-center space-x-2 bg-[#006a4e] hover:bg-[#00563f] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md transition-all cursor-pointer border border-[#00563f]"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Student</span>
          </button>
          <button
            onClick={() => setIsAuthenticated(false)}
            className="inline-flex items-center space-x-1.5 border border-gray-200 bg-white text-gray-600 hover:text-red-700 text-xs font-bold px-4 py-2.5 rounded-xl transition-all shadow-2xs cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Lock Panel</span>
          </button>
        </div>
      </div>

      {/* Main Admin Section Tabs */}
      <div className="flex flex-wrap items-center gap-3 mb-6 border-b border-gray-200 pb-3">
        <button
          type="button"
          onClick={() => setAdminActiveTab("students")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            adminActiveTab === "students"
              ? "bg-[#006a4e] text-white shadow-xs"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          <User className="w-4 h-4" />
          <span>Student Ledgers &amp; Certificates ({students.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setAdminActiveTab("leadership")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            adminActiveTab === "leadership"
              ? "bg-[#006a4e] text-white shadow-xs"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Leadership &amp; Administration Management</span>
        </button>

        <button
          type="button"
          onClick={() => setAdminActiveTab("homepage")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            adminActiveTab === "homepage"
              ? "bg-[#006a4e] text-white shadow-xs"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          <LayoutTemplate className="w-4 h-4" />
          <span>Homepage &amp; Portal Content (মূল পাতা ও নোটিশ নিয়ন্ত্রণ)</span>
        </button>

        <button
          type="button"
          onClick={() => setAdminActiveTab("academic")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            adminActiveTab === "academic"
              ? "bg-[#006a4e] text-white shadow-xs"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Academic Programmes &amp; Historical Syllabuses (বি.এ. অনার্স ও ডিগ্রি পাস পাঠ্যক্রম)</span>
        </button>

        <button
          type="button"
          onClick={() => setAdminActiveTab("electrical-2022")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            adminActiveTab === "electrical-2022"
              ? "bg-[#006a4e] text-white shadow-xs"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          <Zap className="w-4 h-4" />
          <span>Electrical Tech 2022 (Code 67)</span>
        </button>

        <button
          type="button"
          onClick={() => setAdminActiveTab("recognition")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            adminActiveTab === "recognition"
              ? "bg-[#006a4e] text-white shadow-xs"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          <Landmark className="w-4 h-4" />
          <span>Government Approval &amp; Recognition (সরকারি অনুমোদন ও প্রাতিষ্ঠানিক স্বীকৃতি)</span>
        </button>

        <button
          type="button"
          onClick={() => setAdminActiveTab("resources")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            adminActiveTab === "resources"
              ? "bg-[#006a4e] text-white shadow-xs"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Resource Availability (হ্যান্ডবুক ও ই-বুক নিয়ন্ত্রণ)</span>
        </button>
      </div>

      {adminActiveTab === "recognition" ? (
        <InstitutionalRecognitionAdminModule />
      ) : adminActiveTab === "electrical-2022" ? (
        <div className="mb-10">
          <ElectricalCurriculumExplorer isAdmin={true} />
        </div>
      ) : adminActiveTab === "academic" ? (
        <AcademicProgramAdminModule />
      ) : adminActiveTab === "leadership" ? (
        <LeadershipAdminModule />
      ) : adminActiveTab === "homepage" ? (
        <HomepageAdminModule />
      ) : adminActiveTab === "resources" ? (
        <div className="space-y-8 mb-10">
          {/* Resources Header */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs space-y-2">
            <h3 className="text-lg font-bold text-gray-950 font-sans flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#006a4e]" />
              <span>Student Handbooks &amp; E-Books Availability Controller</span>
            </h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Control the live availability status of Student Handbooks and Educational E-Books across the website. Only items marked &quot;Available&quot; provide View and Download capabilities to students and visitors. Unavailable items display an inactive &quot;Not Available&quot; badge without download buttons or broken links.
            </p>
          </div>

          {/* Section 1: Student Handbooks */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div>
                <h4 className="font-bold text-base text-gray-900 font-sans flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#006a4e]" />
                  <span>Student Handbooks ({adminHandbooks.filter(h => h.isAvailable).length} Available / {adminHandbooks.length} Total)</span>
                </h4>
                <span className="text-[11px] text-gray-500">Toggle live availability for institutional handbooks</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {adminHandbooks.map((hb) => (
                <div key={hb.id} className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 flex items-start justify-between gap-4">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-white border border-gray-200 text-gray-700">
                        {hb.code}
                      </span>
                      <span className="text-[10px] text-gray-500 font-medium">{hb.category}</span>
                    </div>
                    <h5 className="text-xs font-bold text-gray-900 leading-snug">{hb.title}</h5>
                    <p className="text-[11px] text-gray-500">{hb.pages} • {hb.size}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleHandbookAvailability(hb.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors shrink-0 flex items-center gap-1.5 ${
                      hb.isAvailable 
                        ? "bg-emerald-100 text-emerald-800 border border-emerald-300 hover:bg-emerald-200"
                        : "bg-gray-200 text-gray-700 border border-gray-300 hover:bg-gray-300"
                    }`}
                  >
                    {hb.isAvailable ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Available</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5 text-gray-500" />
                        <span>Not Available</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: Educational E-Books */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div>
                <h4 className="font-bold text-base text-gray-900 font-sans flex items-center gap-2">
                  <Tablet className="w-4 h-4 text-[#006a4e]" />
                  <span>Digital Textbooks &amp; E-Books ({adminEbooks.filter(e => e.isAvailable).length} Available / {adminEbooks.length} Total)</span>
                </h4>
                <span className="text-[11px] text-gray-500">Toggle live availability for educational textbooks</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {adminEbooks.map((eb) => (
                <div key={eb.id} className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 flex items-start justify-between gap-4">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-white border border-gray-200 text-emerald-700">
                        {eb.code}
                      </span>
                      <span className="text-[10px] text-gray-500 font-medium">{eb.category}</span>
                    </div>
                    <h5 className="text-xs font-bold text-gray-900 leading-snug">{eb.title}</h5>
                    <p className="text-[11px] text-gray-500">{eb.author} • {eb.edition}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleEbookAvailability(eb.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors shrink-0 flex items-center gap-1.5 ${
                      eb.isAvailable 
                        ? "bg-emerald-100 text-emerald-800 border border-emerald-300 hover:bg-emerald-200"
                        : "bg-gray-200 text-gray-700 border border-gray-300 hover:bg-gray-300"
                    }`}
                  >
                    {eb.isAvailable ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Available</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5 text-gray-500" />
                        <span>Not Available</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
        {/* ADD STUDENT BY ACADEMIC CATEGORY — VISIBLE SELECTOR */}
        <div className="bg-white border-2 border-[#006a4e]/25 rounded-2xl p-5 shadow-xs mb-6 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2.5 border-b border-gray-100 gap-2">
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#006a4e]" />
                <span>Add Student by Academic Category</span>
              </h3>
              <p className="text-[11px] text-gray-500">
                Select qualification to launch the dedicated student registration form. SSC, HSC, and Diploma use school systems; Degree Pass, Honours, and Masters open higher education semester forms.
              </p>
            </div>
            <span className="text-[10px] font-mono font-bold text-[#006a4e] bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 self-start sm:self-auto">
              6 Academic Qualifications Available
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
            <button
              type="button"
              onClick={() => openAddModal(Category.SSC)}
              className="p-3 rounded-xl border border-gray-200 bg-gray-50/80 hover:bg-emerald-50 hover:border-[#006a4e] text-left transition-all cursor-pointer group shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-900 group-hover:text-[#006a4e]">SSC</span>
                <span className="text-[9px] font-mono text-gray-400">5.00</span>
              </div>
              <span className="text-[10px] text-gray-500 block mt-0.5">Secondary School</span>
            </button>

            <button
              type="button"
              onClick={() => openAddModal(Category.HSC)}
              className="p-3 rounded-xl border border-gray-200 bg-gray-50/80 hover:bg-emerald-50 hover:border-[#006a4e] text-left transition-all cursor-pointer group shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-900 group-hover:text-[#006a4e]">HSC</span>
                <span className="text-[9px] font-mono text-gray-400">5.00</span>
              </div>
              <span className="text-[10px] text-gray-500 block mt-0.5">Higher Secondary</span>
            </button>

            <button
              type="button"
              onClick={() => openAddModal(Category.DIPLOMA)}
              className="p-3 rounded-xl border border-gray-200 bg-gray-50/80 hover:bg-emerald-50 hover:border-[#006a4e] text-left transition-all cursor-pointer group shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-900 group-hover:text-[#006a4e]">Diploma</span>
                <span className="text-[9px] font-mono text-gray-400">4.00</span>
              </div>
              <span className="text-[10px] text-gray-500 block mt-0.5">Polytechnic 4-Year</span>
            </button>

            <button
              type="button"
              onClick={() => openAddModal(Category.DEGREE_PASS)}
              className="p-3 rounded-xl border-2 border-[#006a4e]/40 bg-emerald-50/40 hover:bg-emerald-100/70 hover:border-[#006a4e] text-left transition-all cursor-pointer group shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[#006a4e]">Degree Pass</span>
                <span className="text-[9px] font-mono font-bold text-[#006a4e]">4.00</span>
              </div>
              <span className="text-[10px] text-gray-600 block mt-0.5 font-medium">3-Year Annual</span>
            </button>

            <button
              type="button"
              onClick={() => openAddModal(Category.HONOURS)}
              className="p-3 rounded-xl border-2 border-[#006a4e]/40 bg-emerald-50/40 hover:bg-emerald-100/70 hover:border-[#006a4e] text-left transition-all cursor-pointer group shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[#006a4e]">Honours</span>
                <span className="text-[9px] font-mono font-bold text-[#006a4e]">4.00</span>
              </div>
              <span className="text-[10px] text-gray-600 block mt-0.5 font-medium">4-Year Bachelor</span>
            </button>

            <button
              type="button"
              onClick={() => openAddModal(Category.MASTERS)}
              className="p-3 rounded-xl border-2 border-[#006a4e]/40 bg-emerald-50/40 hover:bg-emerald-100/70 hover:border-[#006a4e] text-left transition-all cursor-pointer group shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-[#006a4e]">Masters</span>
                <span className="text-[9px] font-mono font-bold text-[#006a4e]">4.00</span>
              </div>
              <span className="text-[10px] text-gray-600 block mt-0.5 font-medium">Post-Graduate</span>
            </button>
          </div>
        </div>

        {/* Database Filtering & Search Bar */}
        <div className="bg-white border border-gray-200 rounded-2xl p-4 md:p-6 shadow-xs space-y-4 mb-8">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          
          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2">
            {[
              { value: "ALL", label: `All Records (${students.length})` },
              { value: Category.SSC, label: `SSC (${students.filter(s => s.category === Category.SSC).length})` },
              { value: Category.HSC, label: `HSC (${students.filter(s => s.category === Category.HSC).length})` },
              { value: Category.DIPLOMA, label: `Diploma (${students.filter(s => s.category === Category.DIPLOMA).length})` },
              { value: Category.DEGREE_PASS, label: `Degree Pass (${students.filter(s => s.category === Category.DEGREE_PASS).length})` },
              { value: Category.HONOURS, label: `Honours (${students.filter(s => s.category === Category.HONOURS).length})` },
              { value: Category.MASTERS, label: `Masters (${students.filter(s => s.category === Category.MASTERS).length})` }
            ].map((tab) => (
              <button
                key={tab.value}
                onClick={() => setActiveCategory(tab.value as Category | "ALL")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeCategory === tab.value
                    ? "bg-[#006a4e]/10 text-[#006a4e] border border-[#006a4e]/20"
                    : "bg-gray-50 text-gray-600 hover:bg-gray-100 border border-transparent"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search box */}
          <div className="relative md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, roll, reg..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-2 text-xs text-gray-950 focus:bg-white focus:outline-hidden focus:border-[#006a4e]"
            />
          </div>
        </div>
      </div>

      {/* Students Card Grid */}
      {filteredStudents.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center text-gray-500 space-y-2">
          <p className="font-bold text-gray-700">No Student Records Found</p>
          <p className="text-xs text-gray-400">Try modifying your category filters or search inputs.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStudents.map((stud) => (
            <motion.div
              key={stud.id}
              layout
              className="bg-white border border-gray-200 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-gray-300 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center space-x-3">
                    <img
                      src={stud.photoUrl}
                      alt={stud.name}
                      className="w-12 h-14 bg-gray-100 rounded-md border border-gray-200 object-cover shrink-0"
                    />
                    <div>
                      <h4 className="font-bold text-gray-950 text-sm font-sans line-clamp-1">{stud.name}</h4>
                      <span className="inline-block text-[9px] font-bold bg-[#006a4e]/10 text-[#006a4e] px-1.5 py-0.5 rounded-md mt-0.5">
                        {stud.category} — {stud.programName ? stud.programName : stud.group}
                      </span>
                    </div>
                  </div>
                  
                  {/* GPA or Division Badge */}
                  <div className="text-right">
                    {isDivisionSystemStudent(stud) ? (
                      <>
                        <span className="text-[10px] text-gray-400 block uppercase font-semibold">
                          Division
                        </span>
                        <span className="text-xs font-black font-sans text-[#006a4e] block max-w-[130px] truncate" title={stud.division || calculateDivisionFromMarks(stud.subjects).division}>
                          {stud.division || calculateDivisionFromMarks(stud.subjects).division}
                        </span>
                        <span className="text-[10px] text-gray-500 font-mono block">
                          {stud.totalMarks !== undefined ? `${stud.totalMarks} Marks` : `${stud.subjects.reduce((sum, s) => sum + (s.marks || 0), 0)} Marks`}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-[10px] text-gray-400 block uppercase font-semibold">
                          {stud.category === Category.DEGREE_PASS || stud.category === Category.HONOURS || stud.category === Category.MASTERS || stud.category === Category.DIPLOMA ? "CGPA (4.00)" : "GPA (5.00)"}
                        </span>
                        <span className="text-sm font-black font-mono text-[#006a4e]">
                          {stud.finalGpa.toFixed(2)}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="h-px bg-gray-100 my-3" />

                <div className="space-y-1.5 text-xs text-gray-550">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Roll:</span>
                    <span className="font-bold text-gray-800 font-mono">{stud.rollNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Reg No:</span>
                    <span className="font-bold text-gray-800 font-mono">{stud.registrationNumber}</span>
                  </div>
                  {stud.department && (
                    <div className="flex justify-between">
                      <span className="text-gray-400">Dept:</span>
                      <span className="font-semibold text-gray-800 truncate max-w-[150px]">{stud.department}</span>
                    </div>
                  )}
                  {stud.majorSubject && (
                    <div className="flex justify-between">
                      <span className="text-gray-400">Major:</span>
                      <span className="font-bold text-[#006a4e] truncate max-w-[150px]">{stud.majorSubject}</span>
                    </div>
                  )}
                  {stud.semesterResults && stud.semesterResults.length > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-400">Transcripts:</span>
                      <span className="font-mono font-bold text-gray-800">{stud.semesterResults.length} Semesters/Years</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-400">Passing Year:</span>
                    <span className="font-bold text-gray-800 font-mono">{stud.passingYear}</span>
                  </div>
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-gray-400 shrink-0">Institute:</span>
                    <span className="font-medium text-gray-750 text-right leading-tight line-clamp-1">{stud.instituteName}</span>
                  </div>
                </div>
              </div>

              <div className="h-px bg-gray-100 my-3" />

              <div className="flex items-center justify-end space-x-2">
                <button
                  onClick={() => onViewStudent(stud)}
                  title="View Report"
                  className="p-1.5 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-lg transition-colors cursor-pointer"
                >
                  <Eye className="w-4.5 h-4.5" />
                </button>
                <button
                  onClick={() => openEditModal(stud)}
                  title="Edit Student"
                  className="p-1.5 bg-gray-50 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors cursor-pointer"
                >
                  <Edit2 className="w-4.5 h-4.5" />
                </button>
                <button
                  onClick={() => {
                    if (confirm(`Are you sure you want to delete ${stud.name}'s record?`)) {
                      onDeleteStudent(stud.id);
                    }
                  }}
                  title="Delete Record"
                  className="p-1.5 bg-gray-50 hover:bg-red-50 text-red-600 rounded-lg transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4.5 h-4.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
      </>
      )}

      {/* Add / Edit Form Modal Dialog */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`bg-white rounded-2xl shadow-2xl border border-gray-200 w-full overflow-hidden flex flex-col ${
              formCategory === Category.DEGREE_PASS || formCategory === Category.HONOURS || formCategory === Category.MASTERS
                ? "max-w-5xl max-h-[92vh] overflow-y-auto"
                : "max-w-4xl max-h-[90vh]"
            }`}
          >
            {formCategory === Category.DEGREE_PASS || formCategory === Category.HONOURS || formCategory === Category.MASTERS ? (
              <DegreeStudentForm
                initialLevel={
                  formCategory === Category.DEGREE_PASS
                    ? "Degree Pass"
                    : formCategory === Category.MASTERS
                    ? "Masters"
                    : "Honours"
                }
                existingStudent={editingStudentId ? students.find((s) => s.id === editingStudentId) : null}
                allStudents={students}
                onSaveStudent={async (savedStudent) => {
                  try {
                    setIsSavingStudent(true);
                    if (editingStudentId) {
                      await onUpdateStudent(savedStudent);
                    } else {
                      await onAddStudent(savedStudent);
                    }
                    setIsFormOpen(false);
                  } catch (err) {
                    console.error("Degree student save failed in AdminPanel:", err);
                    throw err;
                  } finally {
                    setIsSavingStudent(false);
                  }
                }}
                onCancel={() => setIsFormOpen(false)}
                onSwitchToSchoolSystem={(cat) => {
                  setFormCategory(cat);
                  handleFormCategoryGroupReligionChange(cat, cat === Category.DIPLOMA ? Group.MECHANICAL_ENGINEERING : Group.SCIENCE, formReligion, formSubjects);
                }}
              />
            ) : (
              <>
                {/* Modal Header */}
                <div className="bg-gradient-to-r from-[#006a4e] to-emerald-800 text-white p-5 flex items-center justify-between shrink-0">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-white/10 rounded-lg">
                      <FileText className="w-5 h-5 text-emerald-200" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base md:text-lg font-sans">
                        {editingStudentId ? "Modify Student Credential Record" : "Add New Student Registry"}
                      </h3>
                      <p className="text-[11px] text-emerald-100">Ensure values correspond with printed verification registers</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsFormOpen(false)}
                    className="p-1.5 hover:bg-white/10 rounded-lg transition-colors text-white cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Modal Form Scrollable Content */}
                <form onSubmit={handleSaveStudent} className="p-6 md:p-8 overflow-y-auto grid grid-cols-1 md:grid-cols-12 gap-6">
                  
                  {/* Left Column: Basic Information */}
                  <div className="md:col-span-6 space-y-4">
                    <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider border-b border-gray-200 pb-2">
                      1. Candidate General Demographics
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Category */}
                      <div>
                        <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block mb-1">Category</label>
                        <select
                          value={formCategory}
                          onChange={(e) => {
                            const newCat = e.target.value as Category;
                            setFormCategory(newCat);
                            if (newCat === Category.DEGREE_PASS || newCat === Category.HONOURS || newCat === Category.MASTERS) {
                              return;
                            }
                            
                            // Default groups for categories
                            let newGroup = formGroup;
                            if (newCat === Category.DIPLOMA) {
                              newGroup = Group.MECHANICAL_ENGINEERING;
                              setFormGroup(Group.MECHANICAL_ENGINEERING);
                            } else if (
                              formGroup === Group.MECHANICAL_ENGINEERING ||
                              formGroup === Group.ELECTRONICS_TECHNOLOGY ||
                              formGroup === Group.ENGINEERING ||
                              formGroup === Group.AIR_CONDITION_MAINTENANCE ||
                              formGroup === Group.ELECTRICAL_ELECTRONICS_ENGINEERING
                            ) {
                              newGroup = Group.SCIENCE;
                              setFormGroup(Group.SCIENCE);
                            }
                            
                            handleFormCategoryGroupReligionChange(newCat, newGroup, formReligion, formSubjects);
                          }}
                          className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:border-[#006a4e] text-gray-900 font-medium"
                        >
                          <option value={Category.SSC}>SSC</option>
                          <option value={Category.HSC}>HSC</option>
                          <option value={Category.DIPLOMA}>Diploma</option>
                          <option value={Category.DEGREE_PASS}>Degree Pass</option>
                          <option value={Category.HONOURS}>Honours</option>
                          <option value={Category.MASTERS}>Masters</option>
                        </select>
                      </div>

                  {/* Group / Stream */}
                  <div>
                    <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block mb-1">Group / Stream</label>
                    {formCategory === Category.DIPLOMA ? (
                      <select
                        value={formGroup}
                        onChange={(e) => {
                          const newGroup = e.target.value as Group;
                          setFormGroup(newGroup);
                          handleFormCategoryGroupReligionChange(formCategory, newGroup, formReligion, formSubjects);
                        }}
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:border-[#006a4e] text-gray-900 font-medium"
                      >
                        <option value={Group.MECHANICAL_ENGINEERING}>Mechanical Engineering</option>
                        <option value={Group.ELECTRONICS_TECHNOLOGY}>Electronics Technology</option>
                        <option value={Group.AIR_CONDITION_MAINTENANCE}>Air Condition and Maintenance</option>
                        <option value={Group.ENGINEERING}>Engineering Streams</option>
                        <option value={Group.ELECTRICAL_ELECTRONICS_ENGINEERING}>Electrical & Electronics Engineering</option>
                      </select>
                    ) : (
                      <select
                        value={formGroup}
                        onChange={(e) => {
                          const newGroup = e.target.value as Group;
                          setFormGroup(newGroup);
                          handleFormCategoryGroupReligionChange(formCategory, newGroup, formReligion, formSubjects);
                        }}
                        className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:border-[#006a4e] text-gray-900 font-medium"
                      >
                        <option value={Group.SCIENCE}>Science Group</option>
                        <option value={Group.HUMANITIES}>Humanities Group</option>
                        <option value={Group.BUSINESS_STUDIES}>Business Studies Group</option>
                      </select>
                    )}
                  </div>

                  {/* Religion (Part 4 Request) */}
                  <div>
                    <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block mb-1">
                      Religion Selection <span className="text-xs text-[#006a4e] font-bold">*</span>
                    </label>
                    <select
                      value={formReligion}
                      onChange={(e) => {
                        const newRel = e.target.value as Religion;
                        setFormReligion(newRel);
                        handleFormCategoryGroupReligionChange(formCategory, formGroup, newRel, formSubjects);
                      }}
                      className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:border-[#006a4e] text-gray-900 font-medium"
                    >
                      <option value={Religion.ISLAM}>Islam</option>
                      <option value={Religion.HINDUISM}>Hinduism</option>
                      <option value={Religion.BUDDHISM}>Buddhism</option>
                      <option value={Religion.CHRISTIANITY}>Christianity</option>
                    </select>
                  </div>

                  {/* DOB Calendar Picker */}
                  <div>
                    <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block mb-1">Date of Birth</label>
                    <input
                      type="date"
                      required
                      value={formDob}
                      onChange={(e) => setFormDob(e.target.value)}
                      className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:border-[#006a4e] text-gray-900 font-medium"
                    />
                  </div>
                </div>

                {/* Name */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block">Candidate Name</label>
                  <input
                    type="text"
                    required
                    placeholder=""
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2 text-xs focus:border-[#006a4e] text-gray-900 font-medium"
                  />
                </div>

                {/* Parents Names */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block mb-1">Father's Name</label>
                    <input
                      type="text"
                      required
                      placeholder=""
                      value={formFatherName}
                      onChange={(e) => setFormFatherName(e.target.value)}
                      className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:border-[#006a4e] text-gray-900 font-medium"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block mb-1">Mother's Name</label>
                    <input
                      type="text"
                      required
                      placeholder=""
                      value={formMotherName}
                      onChange={(e) => setFormMotherName(e.target.value)}
                      className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:border-[#006a4e] text-gray-900 font-medium"
                    />
                  </div>
                </div>

                {/* Year-Based Academic Timeline Section */}
                <div className="p-3.5 bg-emerald-50/50 rounded-xl border border-emerald-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#006a4e] uppercase tracking-wider block">
                      Academic Timeline &amp; Year Allocation
                    </span>
                    <span className="text-[10px] text-gray-500 font-mono">
                      Policy: Year-Based Reg.
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {/* Registration Year */}
                    <div>
                      <label className="text-[10px] font-bold text-gray-700 uppercase tracking-wider block mb-1">
                        Reg. Year <span className="text-[#006a4e]">*</span>
                      </label>
                      <input
                        type="text"
                        maxLength={4}
                        placeholder="e.g. 2012"
                        value={formRegistrationYear}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, "");
                          setFormRegistrationYear(val);
                          if (!editingStudentId && val.length === 4) {
                            const { registrationNumber: newReg } = generateSchoolRegistrationNumber({
                              registrationYear: val,
                              passingYear: formPassingYear,
                              session: formSession,
                              existingStudents: students
                            });
                            setFormReg(newReg);
                          }
                        }}
                        className="w-full bg-white border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-gray-900 focus:border-[#006a4e]"
                      />
                    </div>

                    {/* Admission Year */}
                    <div>
                      <label className="text-[10px] font-bold text-gray-700 uppercase tracking-wider block mb-1">
                        Admission Year
                      </label>
                      <input
                        type="text"
                        maxLength={4}
                        placeholder="e.g. 2010"
                        value={formAdmissionYear}
                        onChange={(e) => setFormAdmissionYear(e.target.value.replace(/\D/g, ""))}
                        className="w-full bg-white border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs font-mono font-medium text-gray-900 focus:border-[#006a4e]"
                      />
                    </div>

                    {/* Examination Year */}
                    <div>
                      <label className="text-[10px] font-bold text-gray-700 uppercase tracking-wider block mb-1">
                        Exam Year
                      </label>
                      <input
                        type="text"
                        maxLength={4}
                        placeholder="e.g. 2012"
                        value={formExaminationYear}
                        onChange={(e) => setFormExaminationYear(e.target.value.replace(/\D/g, ""))}
                        className="w-full bg-white border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs font-mono font-medium text-gray-900 focus:border-[#006a4e]"
                      />
                    </div>

                    {/* Passing Year */}
                    <div>
                      <label className="text-[10px] font-bold text-gray-700 uppercase tracking-wider block mb-1">
                        Passing Year <span className="text-[#006a4e]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={4}
                        placeholder="e.g. 2012"
                        value={formPassingYear}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, "");
                          setFormPassingYear(val);
                          if (!editingStudentId && (!formRegistrationYear || formRegistrationYear === formPassingYear) && val.length === 4) {
                            setFormRegistrationYear(val);
                            const { registrationNumber: newReg } = generateSchoolRegistrationNumber({
                              registrationYear: val,
                              passingYear: val,
                              session: formSession,
                              existingStudents: students
                            });
                            setFormReg(newReg);
                          }
                          const yr = parseInt(val, 10);
                          if (!isNaN(yr) && yr > 1950 && yr <= 2000 && (formCategory === Category.SSC || formCategory === Category.HSC)) {
                            const divRes = calculateDivisionFromMarks(formSubjects);
                            setFormDivision(divRes.division);
                          }
                        }}
                        className="w-full bg-white border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-gray-900 focus:border-[#006a4e]"
                      />
                    </div>
                  </div>
                  {isPre2001Division && (
                    <span className="text-[10px] text-amber-700 font-bold block">
                      Pre-2001 Division System (1995–2000)
                    </span>
                  )}
                </div>

                {/* Roll & Reg numbers with Authenticity & Protection */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Roll Number */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block">
                        Roll Number (6-Digit Numeric)
                      </label>
                      {!editingStudentId && (
                        <button
                          type="button"
                          onClick={handleRegenerateSchoolRoll}
                          className="text-[10px] font-bold text-[#006a4e] hover:underline flex items-center gap-1 cursor-pointer"
                          title="Generate new collision-free 6-digit roll"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Generate New</span>
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 584217"
                      value={formRoll}
                      disabled={Boolean(editingStudentId && !isRegRollUnlocked)}
                      onChange={(e) => setFormRoll(e.target.value.replace(/\D/g, ""))}
                      className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:border-[#006a4e] text-gray-900 font-bold font-mono tracking-wider disabled:bg-gray-100 disabled:text-gray-600"
                    />
                    <span className="text-[10px] text-gray-500">
                      {editingStudentId ? "Preserved permanent roll number" : "Randomized authentic 6-digit roll"}
                    </span>
                  </div>

                  {/* Registration Number */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block">
                        Reg. Number (YYYYNNNNNN)
                      </label>
                      {!editingStudentId && (
                        <button
                          type="button"
                          onClick={handleRegenerateSchoolReg}
                          className="text-[10px] font-bold text-[#006a4e] hover:underline flex items-center gap-1 cursor-pointer"
                          title="Generate new year-based registration number"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Generate New</span>
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 2012005831"
                      value={formReg}
                      disabled={Boolean(editingStudentId && !isRegRollUnlocked)}
                      onChange={(e) => setFormReg(e.target.value.replace(/\D/g, ""))}
                      className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:border-[#006a4e] text-gray-900 font-bold font-mono tracking-wider disabled:bg-gray-100 disabled:text-gray-600"
                    />
                    <span className="text-[10px] text-gray-500">
                      {editingStudentId ? "Permanent year-based registration" : `Begins with ${formRegistrationYear || formPassingYear || "YYYY"} + 6-digit unique number`}
                    </span>
                  </div>
                </div>

                {/* Unlock control for audited editing */}
                {editingStudentId && (
                  <div className="flex items-center justify-between p-2.5 bg-amber-50 rounded-xl border border-amber-200 text-xs">
                    <div className="flex items-center gap-2 text-amber-800">
                      <Lock className="w-3.5 h-3.5" />
                      <span>Roll &amp; Registration are permanently locked to preserve academic integrity.</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsRegRollUnlocked(!isRegRollUnlocked)}
                      className="text-[11px] font-bold text-amber-900 underline hover:text-amber-950 cursor-pointer"
                    >
                      {isRegRollUnlocked ? "Relock Numbers" : "Audited Correction"}
                    </button>
                  </div>
                )}

                {/* Institute & Session */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block mb-1">Institute Name</label>
                    <input
                      type="text"
                      required
                      placeholder=""
                      value={formInstitute}
                      onChange={(e) => setFormInstitute(e.target.value)}
                      className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:border-[#006a4e] text-gray-900 font-medium"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block mb-1">Session</label>
                    <input
                      type="text"
                      required
                      placeholder=""
                      value={formSession}
                      onChange={(e) => setFormSession(e.target.value)}
                      className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:border-[#006a4e] text-gray-900 font-medium font-mono"
                    />
                  </div>
                </div>
                {/* Certificate Serial & Issue Date */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block mb-1">Certificate Serial</label>
                    <input
                      type="text"
                      required
                      placeholder=""
                      value={formCertificateSerial}
                      onChange={(e) => setFormCertificateSerial(e.target.value)}
                      className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:border-[#006a4e] text-gray-900 font-medium font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block mb-1">Issue Date</label>
                    <input
                      type="date"
                      required
                      value={formIssueDate}
                      onChange={(e) => setFormIssueDate(e.target.value)}
                      className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs focus:border-[#006a4e] text-gray-900 font-medium"
                    />
                  </div>
                </div>

                {/* Image Base64 Uploader */}
                <div className="space-y-2 border border-gray-250 p-4 rounded-xl">
                  <span className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block">Passport Photo ID</span>
                  
                  <div className="flex items-center space-x-4">
                    <img
                      src={formPhoto}
                      alt="Form Preview"
                      className="w-14 h-16 object-cover bg-gray-100 border border-gray-200 rounded-md"
                    />
                    
                    <div className="space-y-1.5 flex-1">
                      <div className="relative">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handlePhotoUpload}
                          className="absolute inset-0 opacity-0 cursor-pointer w-full"
                        />
                        <button
                          type="button"
                          className="inline-flex items-center space-x-1.5 bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg text-xs font-semibold hover:bg-gray-200 transition-colors cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload Photo File</span>
                        </button>
                      </div>

                      {/* Avatar presets for easy developer experience */}
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => setFormPhoto(PASSPORT_AVATARS.male1)}
                          className="text-[10px] bg-sky-50 text-sky-700 hover:bg-sky-100 px-2 py-0.5 rounded-md border border-sky-100 font-medium"
                        >
                          Preset Boy
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormPhoto(PASSPORT_AVATARS.female1)}
                          className="text-[10px] bg-pink-50 text-pink-700 hover:bg-pink-100 px-2 py-0.5 rounded-md border border-pink-100 font-medium"
                        >
                          Preset Girl
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormPhoto(PASSPORT_AVATARS.male2)}
                          className="text-[10px] bg-emerald-50 text-emerald-700 hover:bg-emerald-100 px-2 py-0.5 rounded-md border border-emerald-100 font-medium"
                        >
                          Preset Boy 2
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Dynamic Subject GPA & Marks inputs */}
              <div className="md:col-span-6 space-y-4">
                <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                  <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                    2. Subject Grade Point &amp; Marks Registry
                  </h4>
                  <span className="text-[10px] text-gray-400 font-semibold font-mono">
                    Religion: <span className="text-[#006a4e]">{formReligion}</span>
                  </span>
                </div>

                {formCategory === Category.DIPLOMA &&
                  formGroup === Group.ELECTRICAL_ELECTRONICS_ENGINEERING && (
                    <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-bold text-blue-950 block">
                          Electrical Technology Regulation Preset
                        </span>
                        <span className="text-[10px] text-blue-700">
                          Load official BTEB 2022 (Code 67) subjects from database or keep legacy 2016 (Code 667).
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            const records = await fetchElectrical2022Subjects();
                            const nextSubjects = toStudentSubjectGrades(records, 78);
                            setFormSubjects(
                              distributeDiplomaSubjectGrades(nextSubjects, 3.65, `elec-2022-${Date.now()}`)
                            );
                          }}
                          className="px-2.5 py-1.5 bg-[#006a4e] hover:bg-[#00563f] text-white rounded-lg text-[10px] font-bold cursor-pointer"
                        >
                          Load BTEB 2022 (Code 67)
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleFormCategoryGroupReligionChange(
                              Category.DIPLOMA,
                              Group.ELECTRICAL_ELECTRONICS_ENGINEERING,
                              formReligion,
                              []
                            )
                          }
                          className="px-2.5 py-1.5 bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 rounded-lg text-[10px] font-bold cursor-pointer"
                        >
                          Legacy 2016 (Code 667)
                        </button>
                      </div>
                    </div>
                  )}

                {/* Quick Result Distribution Board */}
                <div className="bg-emerald-50/50 border border-emerald-200/60 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-gray-700 uppercase tracking-wider block">
                      Quick Result Distribution Board
                    </span>
                    <span className="text-[9px] bg-[#006a4e]/10 text-[#006a4e] px-1.5 py-0.5 rounded-full font-bold">
                      {isPre2001Division ? "Pre-2001 Division Mode" : "Auto-Populating Engine"}
                    </span>
                  </div>

                  {isPre2001Division ? (
                    <div className="space-y-3">
                      <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg">
                        <span className="text-[11px] font-bold text-amber-900 block">
                          Pre-2001 Traditional Division System Activated
                        </span>
                        <p className="text-[10px] text-amber-700 leading-tight mt-0.5">
                          In accordance with Bangladesh Secondary &amp; Higher Secondary Education Board historical rules (1995–2000), results are awarded strictly in Subject Marks &amp; Divisions. GPA 5.00 is automatically disabled.
                        </p>
                      </div>

                      {/* Division Quick Preset Buttons */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-gray-700 block">
                          Quick Division Tier Presets:
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDistributeByDivision("Star")}
                            className="bg-[#006a4e] hover:bg-[#00563f] text-white px-2 py-1.5 rounded-lg text-[10px] font-bold text-center transition-colors cursor-pointer"
                          >
                            Star Marks (75%+)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDistributeByDivision("First")}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-2 py-1.5 rounded-lg text-[10px] font-bold text-center transition-colors cursor-pointer"
                          >
                            1st Division (60%+)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDistributeByDivision("Second")}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-2 py-1.5 rounded-lg text-[10px] font-bold text-center transition-colors cursor-pointer"
                          >
                            2nd Division (45%+)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDistributeByDivision("Third")}
                            className="bg-gray-600 hover:bg-gray-700 text-white px-2 py-1.5 rounded-lg text-[10px] font-bold text-center transition-colors cursor-pointer"
                          >
                            3rd Division (33%+)
                          </button>
                        </div>
                      </div>

                      {/* Distribute by Total Marks */}
                      <div className="space-y-1.5 pt-1">
                        <label className="text-[10px] font-bold text-gray-600 block">
                          Or Enter Exact Total Marks (Max {formSubjects.length * 100}):
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="number"
                            autoComplete="off"
                            placeholder="e.g. 748"
                            value={quickMarksInput}
                            onChange={(e) => setQuickMarksInput(e.target.value)}
                            className="w-full bg-white border border-gray-300 rounded-lg px-2.5 py-1 text-xs font-mono font-bold text-gray-850"
                          />
                          <button
                            type="button"
                            onClick={handleDistributeByMarks}
                            className="bg-[#006a4e] hover:bg-[#00563f] text-white px-4 py-1 rounded-lg text-[10px] font-bold shrink-0 transition-colors cursor-pointer"
                          >
                            Distribute Marks
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="text-[10px] text-gray-500 leading-tight">
                        Enter either a Total GPA or Total Marks to automatically distribute grade points and marks across all subjects mathematically.
                      </p>
                      
                      <div className="grid grid-cols-2 gap-3 pt-1">
                        {/* Distribute by GPA */}
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-gray-600 block">
                            {formCategory === Category.DIPLOMA ? "Total CGPA (0.00 – 4.00)" : "Total GPA (0.00 – 5.00)"}
                          </label>
                          <div className="flex gap-1">
                            <input
                              type="number"
                              step="0.01"
                              min="0.00"
                              max={formCategory === Category.DIPLOMA ? "4.00" : "5.00"}
                              autoComplete="off"
                              placeholder=""
                              value={quickGpaInput}
                              onChange={(e) => setQuickGpaInput(e.target.value)}
                              className="w-full bg-white border border-gray-300 rounded-lg px-2 py-1 text-xs font-mono font-bold text-gray-850"
                            />
                            <button
                              type="button"
                              onClick={handleDistributeByGpa}
                              className="bg-[#006a4e] hover:bg-[#00563f] text-white px-2 py-1 rounded-lg text-[10px] font-bold shrink-0 transition-colors cursor-pointer"
                            >
                              Apply
                            </button>
                          </div>
                        </div>

                        {/* Distribute by Marks */}
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-gray-600 block">Total Marks (Max {formSubjects.length * 100})</label>
                          <div className="flex gap-1">
                            <input
                              type="number"
                              autoComplete="off"
                              placeholder=""
                              value={quickMarksInput}
                              onChange={(e) => setQuickMarksInput(e.target.value)}
                              className="w-full bg-white border border-gray-305 rounded-lg px-2 py-1 text-xs font-mono font-bold text-gray-850"
                            />
                            <button
                              type="button"
                              onClick={handleDistributeByMarks}
                              className="bg-[#006a4e] hover:bg-[#00563f] text-white px-2 py-1 rounded-lg text-[10px] font-bold shrink-0 transition-colors cursor-pointer"
                            >
                              Apply
                            </button>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* GPA & Marks inputs scroll list */}
                <div className="space-y-2 max-h-[42vh] overflow-y-auto pr-2">
                  {isPre2001Division ? (
                    <div className="grid grid-cols-12 gap-2 text-[10px] font-bold text-gray-500 uppercase tracking-wider px-3 pb-1 border-b border-gray-100">
                      <div className="col-span-7">Subject (Name &amp; Code)</div>
                      <div className="col-span-2 text-center">Full Marks</div>
                      <div className="col-span-3 text-center">Marks Obtained</div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-12 gap-2 text-[10px] font-bold text-gray-500 uppercase tracking-wider px-3 pb-1 border-b border-gray-100">
                      <div className="col-span-6">Subject (Name &amp; Code)</div>
                      <div className="col-span-2 text-center">Marks</div>
                      <div className="col-span-2 text-center">{formCategory === Category.DIPLOMA ? "CGPA / GP" : "GPA"}</div>
                      <div className="col-span-2 text-center">Grade</div>
                    </div>
                  )}
                  {formSubjects.some((s) => s.year !== undefined) ? (
                    ["FIRST YEAR", "SECOND YEAR", "THIRD YEAR", "FOURTH YEAR"].map((yr) => {
                      const yearItems = formSubjects
                        .map((sub, index) => ({ sub, index }))
                        .filter((item) => item.sub.year === yr);
                      
                      if (yearItems.length === 0) return null;

                      return (
                        <div key={yr} className="space-y-2 pt-1">
                          <div className="bg-[#006a4e]/10 border border-[#006a4e]/20 rounded-lg px-3 py-1.5 flex items-center justify-between mt-2 first:mt-0 font-sans">
                            <span className="text-[11px] font-black text-[#006a4e] uppercase tracking-wider">
                              {yr} — {yearItems.length} SUBJECTS
                            </span>
                            <span className="text-[9px] bg-white border border-[#006a4e]/30 text-[#006a4e] font-bold px-2 py-0.5 rounded">
                              Scale 4.00
                            </span>
                          </div>
                          {yearItems.map(({ sub, index }) => {
                            const letterGrade = getDiplomaLetterGrade(sub.gradePoint);
                            const badgeColor = (letterGrade === "A+" || letterGrade === "A") ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                                               letterGrade === "F" ? "bg-red-50 text-red-700 border-red-200" :
                                               "bg-gray-100 text-gray-700 border-gray-200";

                            return (
                              <div 
                                key={`${sub.subjectName}-${index}`}
                                className="bg-gray-50 border border-gray-100 p-2.5 rounded-xl grid grid-cols-12 gap-2 items-center hover:border-[#006a4e]/20 hover:bg-white hover:shadow-sm transition-all"
                              >
                                {/* Subject detail */}
                                <div className="col-span-6 pr-1 flex items-center space-x-2">
                                  <div className="min-w-0 flex-1">
                                    <p className="text-[11px] font-bold text-gray-800 line-clamp-1">
                                      {sub.subjectName}
                                    </p>
                                    <span className="text-[10px] font-mono text-gray-400 font-semibold">
                                      Code: <span className="text-gray-600 font-bold">{sub.subjectCode || getSubjectCode(sub.subjectName)}</span>
                                      {sub.year && <span className="ml-1 text-[9px] bg-emerald-100 text-emerald-800 font-sans px-1 py-0.2 rounded font-semibold">{sub.year}</span>}
                                      {sub.credit && <span className="ml-1 text-[9px] bg-blue-100 text-blue-800 px-1 py-0.2 rounded font-semibold">{sub.credit} Cr</span>}
                                    </span>
                                  </div>
                                </div>

                                {/* Marks Input */}
                                <div className="col-span-2">
                                  <input
                                    type="number"
                                    min="0"
                                    max="100"
                                    required
                                    value={sub.marks !== undefined ? sub.marks : ""}
                                    onChange={(e) => handleSubjectMarksChange(index, e.target.value)}
                                    className="w-full bg-white border border-gray-300 rounded-lg px-1 py-1 text-xs text-center font-bold font-mono focus:border-[#006a4e] focus:ring-1 focus:ring-[#006a4e] text-gray-900"
                                    placeholder="Marks"
                                  />
                                </div>

                                {/* GPA Input */}
                                <div className="col-span-2">
                                  <input
                                    type="number"
                                    step="0.01"
                                    min="0.00"
                                    max="4.00"
                                    required
                                    value={sub.gradePoint}
                                    onChange={(e) => handleSubjectGradeChange(index, e.target.value)}
                                    className="w-full bg-white border border-gray-300 rounded-lg px-1 py-1 text-xs text-center font-bold font-mono focus:border-[#006a4e] focus:ring-1 focus:ring-[#006a4e] text-gray-900"
                                  />
                                </div>

                                {/* Letter Grade */}
                                <div className="col-span-2 flex justify-center">
                                  <span className={`text-[10px] font-black border px-2 py-0.5 rounded-md min-w-8 text-center shrink-0 ${badgeColor}`}>
                                    {letterGrade}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })
                  ) : (
                    formSubjects.map((sub, index) => {
                      if (isPre2001Division) {
                        return (
                          <div 
                            key={`${sub.subjectName}-${index}`}
                            className="bg-gray-50 border border-gray-100 p-2.5 rounded-xl grid grid-cols-12 gap-2 items-center hover:border-[#006a4e]/20 hover:bg-white hover:shadow-xs transition-all"
                          >
                            {/* Subject detail */}
                            <div className="col-span-7 pr-1 flex items-center space-x-2">
                              <img 
                                src={getSubjectImage(sub.subjectName)} 
                                alt={sub.subjectName} 
                                className="w-7 h-7 rounded-md object-cover bg-gray-150 shrink-0 border border-gray-200"
                                referrerPolicy="no-referrer"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-[11px] font-bold text-gray-800 line-clamp-1">
                                  {sub.subjectName}
                                </p>
                                <span className="text-[10px] font-mono text-gray-400 font-semibold">
                                  Code: <span className="text-gray-600 font-bold">{sub.subjectCode || getSubjectCode(sub.subjectName)}</span>
                                </span>
                              </div>
                            </div>

                            {/* Full Marks */}
                            <div className="col-span-2 text-center font-mono font-bold text-xs text-gray-500">
                              100
                            </div>

                            {/* Marks Input */}
                            <div className="col-span-3">
                              <input
                                type="number"
                                min="0"
                                max="100"
                                required
                                value={sub.marks !== undefined ? sub.marks : ""}
                                onChange={(e) => handleSubjectMarksChange(index, e.target.value)}
                                className="w-full bg-white border border-gray-300 rounded-lg px-2 py-1.5 text-xs text-center font-bold font-mono focus:border-[#006a4e] focus:ring-1 focus:ring-[#006a4e] text-gray-900"
                                placeholder="Marks"
                              />
                            </div>
                          </div>
                        );
                      }

                      const is4PointScale = formCategory === Category.DIPLOMA;
                      const letterGrade = is4PointScale ? getDiplomaLetterGrade(sub.gradePoint) : (
                        sub.gradePoint >= 5.0 ? "A+" :
                        sub.gradePoint >= 4.0 ? "A" :
                        sub.gradePoint >= 3.5 ? "A-" :
                        sub.gradePoint >= 3.0 ? "B" :
                        sub.gradePoint >= 2.0 ? "C" :
                        sub.gradePoint >= 1.0 ? "D" : "F"
                      );
                      
                      const badgeColor = (letterGrade === "A+" || letterGrade === "A") ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
                                         letterGrade === "F" ? "bg-red-50 text-red-700 border-red-200" :
                                         "bg-gray-100 text-gray-700 border-gray-200";

                      return (
                        <div 
                          key={`${sub.subjectName}-${index}`}
                          className="bg-gray-50 border border-gray-100 p-2.5 rounded-xl grid grid-cols-12 gap-2 items-center hover:border-[#006a4e]/20 hover:bg-white hover:shadow-sm transition-all"
                        >
                          {/* Subject detail */}
                          <div className="col-span-6 pr-1 flex items-center space-x-2">
                            <img 
                              src={getSubjectImage(sub.subjectName)} 
                              alt={sub.subjectName} 
                              className="w-7 h-7 rounded-md object-cover bg-gray-150 shrink-0 border border-gray-200"
                              referrerPolicy="no-referrer"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-[11px] font-bold text-gray-800 line-clamp-1">
                                {sub.subjectName}
                              </p>
                              <span className="text-[10px] font-mono text-gray-400 font-semibold">
                                Code: <span className="text-gray-600">{sub.subjectCode || getSubjectCode(sub.subjectName)}</span>
                              </span>
                            </div>
                          </div>

                          {/* Marks Input */}
                          <div className="col-span-2">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              required
                              value={sub.marks !== undefined ? sub.marks : ""}
                              onChange={(e) => handleSubjectMarksChange(index, e.target.value)}
                              className="w-full bg-white border border-gray-300 rounded-lg px-1 py-1 text-xs text-center font-bold font-mono focus:border-[#006a4e] focus:ring-1 focus:ring-[#006a4e] text-gray-900"
                              placeholder="Marks"
                            />
                          </div>

                          {/* GPA Input */}
                          <div className="col-span-2">
                            <input
                              type="number"
                              step="0.01"
                              min="0.00"
                              max={is4PointScale ? "4.00" : "5.00"}
                              required
                              value={sub.gradePoint}
                              onChange={(e) => handleSubjectGradeChange(index, e.target.value)}
                              className="w-full bg-white border border-gray-300 rounded-lg px-1 py-1 text-xs text-center font-bold font-mono focus:border-[#006a4e] focus:ring-1 focus:ring-[#006a4e] text-gray-900"
                            />
                          </div>

                          {/* Letter Grade */}
                          <div className="col-span-2 flex justify-center">
                            <span className={`text-[10px] font-black border px-2 py-0.5 rounded-md min-w-8 text-center shrink-0 ${badgeColor}`}>
                              {letterGrade}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Dynamic GPA & Marks Estimation Board */}
                {isPre2001Division ? (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="bg-[#006a4e]/5 border border-[#006a4e]/20 rounded-xl p-3 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-gray-600 uppercase tracking-wider block">
                          Result / Division
                        </span>
                        <span className="text-[9px] text-[#006a4e] font-semibold block">Pre-2001 Board Rule</span>
                      </div>
                      <div className="text-right">
                        <select
                          value={formDivision}
                          onChange={(e) => setFormDivision(e.target.value)}
                          className="bg-white border border-emerald-300 rounded-lg px-2 py-1 text-xs font-bold text-[#006a4e] focus:outline-hidden"
                        >
                          <option value="First Division (Star Marks)">1st Division (Star)</option>
                          <option value="First Division">First Division</option>
                          <option value="Second Division">Second Division</option>
                          <option value="Third Division">Third Division</option>
                          <option value="Failed">Failed</option>
                        </select>
                      </div>
                    </div>

                    <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-3 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-gray-600 uppercase tracking-wider block">Total Marks</span>
                        <span className="text-[9px] text-gray-400 font-normal block font-semibold">
                          {formSubjects.length * 100} Full Marks
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-lg font-black font-mono text-amber-600">
                          {formSubjects.reduce((sum, sub) => sum + (sub.marks || 0), 0)}
                        </span>
                        <span className="text-[10px] text-gray-500 font-mono block">
                          {formSubjects.length > 0
                            ? `${((formSubjects.reduce((sum, sub) => sum + (sub.marks || 0), 0) / (formSubjects.length * 100)) * 100).toFixed(1)}%`
                            : ""}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="bg-[#006a4e]/5 border border-[#006a4e]/20 rounded-xl p-3 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-gray-600 uppercase tracking-wider block">
                          Estimated {formCategory === Category.DIPLOMA ? "CGPA" : "GPA"}
                        </span>
                        <span className="text-[9px] text-gray-400 font-normal block font-semibold">Auto-recalculated</span>
                      </div>
                      <div className="text-right">
                        <span className="text-lg font-black font-mono text-[#006a4e]">
                          {(formCategory === Category.DIPLOMA ? calculateDiplomaGpa(formSubjects) : calculateFinalGpa(formSubjects)).toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-3 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-gray-600 uppercase tracking-wider block">Total Marks</span>
                        <span className="text-[9px] text-gray-400 font-normal block font-semibold">Accumulated sum</span>
                      </div>
                      <div className="text-right">
                        <span className="text-lg font-black font-mono text-amber-600">
                          {formSubjects.reduce((sum, sub) => sum + (sub.marks || 0), 0)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Database Error Banner if save fails */}
              {saveStudentError && (
                <div className="md:col-span-12 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center space-x-2 text-xs text-red-700 font-bold">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{saveStudentError}</span>
                </div>
              )}

              {/* Modal Actions Footer */}
              <div className="md:col-span-12 border-t border-gray-200 pt-6 flex items-center justify-end space-x-3 shrink-0">
                <button
                  type="button"
                  disabled={isSavingStudent}
                  onClick={() => setIsFormOpen(false)}
                  className="bg-white border border-gray-200 text-gray-600 hover:text-gray-950 font-bold text-xs px-5 py-2.5 rounded-xl transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingStudent}
                  className="bg-[#006a4e] hover:bg-[#00563f] text-white font-bold text-xs px-6 py-2.5 rounded-xl transition-colors cursor-pointer flex items-center space-x-2 border border-[#00563f] disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isSavingStudent ? (
                    <>
                      <Loader2 className="w-4 h-4 text-emerald-200 animate-spin" />
                      <span>Saving to Database...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 text-emerald-200" />
                      <span>{editingStudentId ? "Update Student" : "Register Student"}</span>
                    </>
                  )}
                </button>
              </div>

            </form>
            </>
            )}
          </motion.div>
        </div>
      )}

    </div>
  );
}
