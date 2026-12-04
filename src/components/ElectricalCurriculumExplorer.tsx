import { useEffect, useMemo, useState, FormEvent } from "react";
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  RotateCcw,
  X,
  Save,
  Loader2,
  AlertCircle,
  CheckCircle2,
  BookOpen,
  Layers
} from "lucide-react";
import { DiplomaSubjectRecord } from "../types";
import {
  DIPLOMA_SEMESTERS,
  DIPLOMA_YEARS,
  ELECTRICAL_2022_META
} from "../data/electrical2022Catalog";
import {
  ELECTRICAL_2022_UPDATED_EVENT,
  deleteElectrical2022Subject,
  fetchElectrical2022Subjects,
  getLocalElectrical2022Subjects,
  resetElectrical2022CatalogToOfficial,
  saveElectrical2022Subject
} from "../lib/diplomaCurriculumService";

interface ElectricalCurriculumExplorerProps {
  isAdmin?: boolean;
  compact?: boolean;
}

export default function ElectricalCurriculumExplorer({
  isAdmin = false,
  compact = false
}: ElectricalCurriculumExplorerProps) {
  const [subjects, setSubjects] = useState<DiplomaSubjectRecord[]>(() =>
    getLocalElectrical2022Subjects()
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [statusMsg, setStatusMsg] = useState<string>("");

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedYear, setSelectedYear] = useState<"all" | 1 | 2 | 3 | 4>("all");
  const [selectedSemester, setSelectedSemester] = useState<"all" | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8>("all");

  // Admin CRUD Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<DiplomaSubjectRecord | null>(null);
  const [formCode, setFormCode] = useState("");
  const [formName, setFormName] = useState("");
  const [formSemester, setFormSemester] = useState<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8>(1);
  const [formTheoryHours, setFormTheoryHours] = useState<string>("3");
  const [formPracticalHours, setFormPracticalHours] = useState<string>("3");
  const [formCredits, setFormCredits] = useState<string>("4");
  const [formOrder, setFormOrder] = useState<string>("1");
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Delete / Reset confirmation state
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    fetchElectrical2022Subjects()
      .then((data) => {
        if (mounted) {
          setSubjects(data);
          setErrorMsg("");
        }
      })
      .catch((err) => {
        if (mounted) {
          setErrorMsg(
            err instanceof Error
              ? err.message
              : "Failed to load subjects from Firestore."
          );
        }
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });

    const handleSync = (e: Event) => {
      const custom = e as CustomEvent<DiplomaSubjectRecord[]>;
      if (Array.isArray(custom.detail)) {
        setSubjects(custom.detail);
      }
    };
    window.addEventListener(ELECTRICAL_2022_UPDATED_EVENT, handleSync);
    return () => {
      mounted = false;
      window.removeEventListener(ELECTRICAL_2022_UPDATED_EVENT, handleSync);
    };
  }, []);

  const availableSemesters = useMemo(() => {
    if (selectedYear === "all") return DIPLOMA_SEMESTERS;
    return DIPLOMA_SEMESTERS.filter((s) => s.yearNumber === selectedYear);
  }, [selectedYear]);

  const handleYearChange = (yearVal: "all" | 1 | 2 | 3 | 4) => {
    setSelectedYear(yearVal);
    if (yearVal !== "all" && selectedSemester !== "all") {
      const validSems = DIPLOMA_SEMESTERS.filter((s) => s.yearNumber === yearVal).map(
        (s) => s.semesterNumber
      );
      if (!validSems.includes(selectedSemester)) {
        setSelectedSemester("all");
      }
    }
  };

  const filteredSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return subjects.filter((sub) => {
      if (selectedYear !== "all" && sub.yearNumber !== selectedYear) return false;
      if (selectedSemester !== "all" && sub.semesterNumber !== selectedSemester) return false;
      if (q) {
        const codeMatch = sub.subjectCode.toLowerCase().includes(q);
        const nameMatch = sub.subjectName.toLowerCase().includes(q);
        return codeMatch || nameMatch;
      }
      return true;
    });
  }, [subjects, selectedYear, selectedSemester, searchQuery]);

  const groupedByYear = useMemo(() => {
    return DIPLOMA_YEARS.map((yr) => {
      const yearSubjects = filteredSubjects.filter((s) => s.yearNumber === yr.yearNumber);
      const semesters = yr.semesters
        .map((semNum) => {
          const semInfo = DIPLOMA_SEMESTERS.find((d) => d.semesterNumber === semNum)!;
          const semSubjects = yearSubjects.filter((s) => s.semesterNumber === semNum);
          const semCredits = semSubjects.reduce((sum, s) => sum + (s.credits || 0), 0);
          return {
            ...semInfo,
            subjects: semSubjects,
            totalCredits: semCredits
          };
        })
        .filter((sem) => sem.subjects.length > 0);

      return {
        ...yr,
        semesters,
        totalSubjects: yearSubjects.length,
        totalCredits: yearSubjects.reduce((sum, s) => sum + (s.credits || 0), 0)
      };
    }).filter((yr) => yr.semesters.length > 0);
  }, [filteredSubjects]);

  const totalCatalogCredits = useMemo(
    () => subjects.reduce((sum, s) => sum + (s.credits || 0), 0),
    [subjects]
  );

  const hasActiveFilter =
    searchQuery.trim() !== "" || selectedYear !== "all" || selectedSemester !== "all";

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedYear("all");
    setSelectedSemester("all");
  };

  const openAddModal = () => {
    const targetSem = selectedSemester !== "all" ? selectedSemester : 1;
    const nextOrder =
      subjects.filter((s) => s.semesterNumber === targetSem).length + 1;
    setEditingSubject(null);
    setFormCode("");
    setFormName("");
    setFormSemester(targetSem);
    setFormTheoryHours("3");
    setFormPracticalHours("3");
    setFormCredits("4");
    setFormOrder(String(nextOrder));
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (sub: DiplomaSubjectRecord) => {
    setEditingSubject(sub);
    setFormCode(sub.subjectCode);
    setFormName(sub.subjectName);
    setFormSemester(sub.semesterNumber);
    setFormTheoryHours(String(sub.theoryHours));
    setFormPracticalHours(String(sub.practicalHours));
    setFormCredits(String(sub.credits));
    setFormOrder(String(sub.displayOrder));
    setFormError("");
    setIsModalOpen(true);
  };

  const handleSaveSubject = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    setStatusMsg("");
    setIsSaving(true);
    try {
      const updated = await saveElectrical2022Subject(
        {
          id: editingSubject?.id,
          subjectCode: formCode,
          subjectName: formName,
          semesterNumber: formSemester,
          theoryHours: Number(formTheoryHours),
          practicalHours: Number(formPracticalHours),
          credits: Number(formCredits),
          displayOrder: Number(formOrder)
        },
        subjects
      );
      setSubjects(updated);
      setIsModalOpen(false);
      setStatusMsg(
        editingSubject
          ? `Updated ${formCode.trim()} – ${formName.trim()} in database.`
          : `Added ${formCode.trim()} – ${formName.trim()} to database.`
      );
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Unable to save subject.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteSubject = async (id: string) => {
    setIsDeleting(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const updated = await deleteElectrical2022Subject(id, subjects);
      setSubjects(updated);
      setDeleteConfirmId(null);
      setStatusMsg("Subject deleted from database.");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to delete subject.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleResetOfficial = async () => {
    setIsSaving(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const fresh = await resetElectrical2022CatalogToOfficial(subjects);
      setSubjects(fresh);
      setConfirmResetOpen(false);
      setStatusMsg("Restored official BTEB Probidhan 2022 Electrical Technology (Code 67) subjects.");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to restore default catalog.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Summary */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-gray-500">
              <span>{ELECTRICAL_2022_META.regulationTitle}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-[#006a4e] font-semibold">
                Tech Code: {ELECTRICAL_2022_META.technologyCode}
              </span>
              <span aria-hidden="true">·</span>
              <span>{ELECTRICAL_2022_META.duration}</span>
              <span aria-hidden="true">·</span>
              <span>{ELECTRICAL_2022_META.totalSemesters} Semesters</span>
            </div>
            <h3
              className={`${
                compact ? "text-base sm:text-lg" : "text-lg sm:text-xl"
              } font-bold text-gray-950 font-sans flex items-center gap-2`}
            >
              <Layers className="w-5 h-5 text-[#006a4e] shrink-0" />
              <span>
                {ELECTRICAL_2022_META.technologyName} Curriculum ({subjects.length} Subjects ·{" "}
                <span className="font-mono tabular-nums">{totalCatalogCredits}</span> Credits)
              </span>
            </h3>
          </div>

          {isAdmin && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={openAddModal}
                className="min-h-[42px] px-4 py-2 bg-[#006a4e] hover:bg-[#00563f] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Add Subject</span>
              </button>

              {confirmResetOpen ? (
                <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 rounded-xl px-2.5 py-1.5">
                  <span className="text-[11px] font-semibold text-amber-900">Restore defaults?</span>
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={handleResetOfficial}
                    className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-[11px] font-bold cursor-pointer disabled:opacity-50"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmResetOpen(false)}
                    className="px-2 py-1 bg-white border border-gray-200 text-gray-700 rounded-lg text-[11px] font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmResetOpen(true)}
                  className="min-h-[42px] px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore BTEB 2022 Defaults</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Status / Error Alerts */}
        {statusMsg && (
          <div className="flex items-center justify-between gap-2 bg-emerald-50 border border-emerald-200 text-emerald-900 px-3.5 py-2.5 rounded-xl text-xs font-medium">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#006a4e] shrink-0" />
              <span>{statusMsg}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusMsg("")}
              className="text-emerald-700 hover:text-emerald-900 p-1 cursor-pointer"
              aria-label="Dismiss status message"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-900 px-3.5 py-2.5 rounded-xl text-xs font-medium">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span className="break-all">{errorMsg}</span>
          </div>
        )}

        {/* Responsive Search + Year & Semester Filter Toolbar */}
        <div className="pt-2 border-t border-gray-100 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Search by Code or Name */}
            <div className="md:col-span-6 relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Subject Code or Name (e.g. 26711, Switchgear)..."
                aria-label="Search by Subject Code or Name"
                className="w-full min-h-[42px] pl-10 pr-9 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-[#006a4e]/20 focus:border-[#006a4e]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Year Filter Dropdown (mobile friendly + syncs with buttons) */}
            <div className="md:col-span-3">
              <select
                value={selectedYear === "all" ? "all" : String(selectedYear)}
                onChange={(e) => {
                  const val = e.target.value;
                  handleYearChange(val === "all" ? "all" : (Number(val) as 1 | 2 | 3 | 4));
                }}
                aria-label="Filter by Year"
                className="w-full min-h-[42px] px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm font-medium text-gray-800 focus:outline-hidden focus:ring-2 focus:ring-[#006a4e]/20 focus:border-[#006a4e]"
              >
                <option value="all">All Years (1st – 4th Year)</option>
                {DIPLOMA_YEARS.map((y) => (
                  <option key={y.yearNumber} value={y.yearNumber}>
                    {y.yearLabel}
                  </option>
                ))}
              </select>
            </div>

            {/* Semester Filter Dropdown */}
            <div className="md:col-span-3">
              <select
                value={selectedSemester === "all" ? "all" : String(selectedSemester)}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedSemester(
                    val === "all" ? "all" : (Number(val) as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8)
                  );
                }}
                aria-label="Filter by Semester"
                className="w-full min-h-[42px] px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs sm:text-sm font-medium text-gray-800 focus:outline-hidden focus:ring-2 focus:ring-[#006a4e]/20 focus:border-[#006a4e]"
              >
                <option value="all">All Semesters</option>
                {availableSemesters.map((s) => (
                  <option key={s.semesterNumber} value={s.semesterNumber}>
                    {s.semesterLabel} ({s.yearLabel})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Interactive Year Quick Tabs + Match Count */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleYearChange("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  selectedYear === "all"
                    ? "bg-[#006a4e] text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                All Years
              </button>
              {DIPLOMA_YEARS.map((y) => (
                <button
                  key={y.yearNumber}
                  type="button"
                  onClick={() => handleYearChange(y.yearNumber)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    selectedYear === y.yearNumber
                      ? "bg-[#006a4e] text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {y.yearLabel}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 text-xs text-gray-500">
              <span>
                Showing{" "}
                <strong className="font-mono tabular-nums text-gray-900">
                  {filteredSubjects.length}
                </strong>{" "}
                of{" "}
                <strong className="font-mono tabular-nums text-gray-900">
                  {subjects.length}
                </strong>{" "}
                subjects
              </span>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-bold text-[#006a4e] hover:underline cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && subjects.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-10 flex items-center justify-center gap-2 text-sm text-gray-500">
          <Loader2 className="w-4 h-4 animate-spin text-[#006a4e]" />
          <span>Loading BTEB Regulation 2022 subjects...</span>
        </div>
      ) : groupedByYear.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center space-y-3">
          <BookOpen className="w-8 h-8 text-gray-300 mx-auto" />
          <p className="text-sm font-semibold text-gray-800">
            No matching subjects found
          </p>
          <p className="text-xs text-gray-500">
            Try clearing your search term or selecting a different Year / Semester filter.
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 bg-[#006a4e] text-white rounded-xl text-xs font-bold cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        /* Organized by 4 Years and 8 Semesters */
        <div className="space-y-6">
          {groupedByYear.map((yearGroup) => (
            <div
              key={yearGroup.yearNumber}
              className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-xs"
            >
              {/* Year Heading */}
              <div className="px-4 sm:px-6 py-3.5 bg-gray-50 border-b border-gray-200 flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm sm:text-base font-bold text-gray-950 font-sans uppercase tracking-wide">
                  {yearGroup.yearLabel}
                </h4>
                <span className="text-xs text-gray-500 font-medium">
                  <span className="font-mono tabular-nums font-semibold text-gray-800">
                    {yearGroup.totalSubjects}
                  </span>{" "}
                  subjects ·{" "}
                  <span className="font-mono tabular-nums font-semibold text-gray-800">
                    {yearGroup.totalCredits}
                  </span>{" "}
                  credits
                </span>
              </div>

              {/* Semesters inside this Year */}
              <div className="divide-y divide-gray-200">
                {yearGroup.semesters.map((sem) => (
                  <div key={sem.semesterNumber} className="p-4 sm:p-6 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h5 className="text-xs sm:text-sm font-bold text-[#006a4e] uppercase tracking-wider">
                        {sem.semesterLabel}
                      </h5>
                      <span className="text-xs text-gray-500">
                        <span className="font-mono tabular-nums">{sem.subjects.length}</span>{" "}
                        {sem.subjects.length === 1 ? "subject" : "subjects"} ·{" "}
                        <span className="font-mono tabular-nums">{sem.totalCredits}</span> credits
                      </span>
                    </div>

                    {/* Desktop Table */}
                    <div className="hidden sm:block overflow-x-auto border border-gray-200 rounded-xl">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                            <th className="py-2.5 px-4 w-32">Subject Code</th>
                            <th className="py-2.5 px-4">Subject Name</th>
                            <th className="py-2.5 px-4 w-36 text-center">T - P - C</th>
                            {isAdmin && (
                              <th className="py-2.5 px-4 w-36 text-right">Actions</th>
                            )}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-xs sm:text-sm">
                          {sem.subjects.map((sub) => (
                            <tr
                              key={sub.id}
                              className="hover:bg-gray-50/70 transition-colors"
                            >
                              <td className="py-2.5 px-4 font-mono tabular-nums font-bold text-gray-900 whitespace-nowrap">
                                {sub.subjectCode}
                              </td>
                              <td className="py-2.5 px-4 text-gray-800 font-medium">
                                {sub.subjectName}
                              </td>
                              <td className="py-2.5 px-4 text-center font-mono tabular-nums text-xs text-gray-600 whitespace-nowrap">
                                {sub.theoryHours} - {sub.practicalHours} -{" "}
                                <span className="font-bold text-gray-900">{sub.credits}</span>
                              </td>
                              {isAdmin && (
                                <td className="py-2.5 px-4 text-right whitespace-nowrap">
                                  {deleteConfirmId === sub.id ? (
                                    <div className="inline-flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        disabled={isDeleting}
                                        onClick={() => handleDeleteSubject(sub.id)}
                                        className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white rounded-md text-xs font-bold cursor-pointer disabled:opacity-50"
                                      >
                                        Delete
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setDeleteConfirmId(null)}
                                        className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md text-xs font-semibold cursor-pointer"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="inline-flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => openEditModal(sub)}
                                        aria-label={`Edit ${sub.subjectCode}`}
                                        className="p-2 text-gray-600 hover:text-[#006a4e] hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                                      >
                                        <Edit2 className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setDeleteConfirmId(sub.id)}
                                        aria-label={`Delete ${sub.subjectCode}`}
                                        className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  )}
                                </td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile Responsive Cards */}
                    <div className="sm:hidden space-y-2">
                      {sem.subjects.map((sub) => (
                        <div
                          key={sub.id}
                          className="p-3 bg-gray-50 border border-gray-200 rounded-xl space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <span className="font-mono tabular-nums text-xs font-bold text-[#006a4e] block">
                                {sub.subjectCode}
                              </span>
                              <p className="text-sm font-semibold text-gray-900 leading-snug">
                                {sub.subjectName}
                              </p>
                            </div>
                            <span className="text-xs font-mono tabular-nums text-gray-600 shrink-0 pt-0.5">
                              {sub.credits} Cr
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-xs text-gray-500 pt-1 border-t border-gray-200/70">
                            <span className="font-mono tabular-nums">
                              T:{sub.theoryHours} · P:{sub.practicalHours} · C:{sub.credits}
                            </span>

                            {isAdmin && (
                              <div className="flex items-center gap-1.5">
                                {deleteConfirmId === sub.id ? (
                                  <>
                                    <button
                                      type="button"
                                      disabled={isDeleting}
                                      onClick={() => handleDeleteSubject(sub.id)}
                                      className="min-h-[36px] px-3 py-1 bg-red-600 text-white rounded-lg text-xs font-bold cursor-pointer"
                                    >
                                      Confirm Delete
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setDeleteConfirmId(null)}
                                      className="min-h-[36px] px-2.5 py-1 bg-white border border-gray-300 text-gray-700 rounded-lg text-xs font-semibold cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => openEditModal(sub)}
                                      className="min-h-[40px] min-w-[40px] px-3 py-1.5 bg-white border border-gray-200 text-gray-700 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                                    >
                                      <Edit2 className="w-3.5 h-3.5" />
                                      <span>Edit</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setDeleteConfirmId(sub.id)}
                                      className="min-h-[40px] min-w-[40px] px-3 py-1.5 bg-white border border-red-200 text-red-600 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                      <span>Delete</span>
                                    </button>
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Admin Add / Edit Subject Modal */}
      {isAdmin && isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-xl w-full max-w-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
              <h4 className="text-base font-bold text-gray-950 font-sans">
                {editingSubject
                  ? `Edit Subject (${editingSubject.subjectCode})`
                  : "Add Electrical Technology Subject"}
              </h4>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSubject} className="p-5 space-y-4">
              {formError && (
                <div className="bg-red-50 border border-red-200 text-red-800 px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">
                    Subject Code *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={24}
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    placeholder="e.g. 26711"
                    className="w-full min-h-[42px] px-3 py-2 bg-white border border-gray-300 rounded-xl text-sm font-mono tabular-nums text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-[#006a4e]/20 focus:border-[#006a4e]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">
                    Year &amp; Semester *
                  </label>
                  <select
                    value={formSemester}
                    onChange={(e) =>
                      setFormSemester(Number(e.target.value) as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8)
                    }
                    className="w-full min-h-[42px] px-3 py-2 bg-white border border-gray-300 rounded-xl text-sm text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-[#006a4e]/20 focus:border-[#006a4e]"
                  >
                    {DIPLOMA_SEMESTERS.map((s) => (
                      <option key={s.semesterNumber} value={s.semesterNumber}>
                        {s.yearLabel} — {s.semesterLabel}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">
                  Subject Name *
                </label>
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Basic Electricity"
                  className="w-full min-h-[42px] px-3 py-2 bg-white border border-gray-300 rounded-xl text-sm text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-[#006a4e]/20 focus:border-[#006a4e]"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">
                    Theory (T)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="24"
                    required
                    value={formTheoryHours}
                    onChange={(e) => setFormTheoryHours(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 bg-white border border-gray-300 rounded-xl text-sm font-mono tabular-nums text-gray-900"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">
                    Practical (P)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="48"
                    required
                    value={formPracticalHours}
                    onChange={(e) => setFormPracticalHours(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 bg-white border border-gray-300 rounded-xl text-sm font-mono tabular-nums text-gray-900"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">
                    Credits (C)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="20"
                    required
                    value={formCredits}
                    onChange={(e) => setFormCredits(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 bg-white border border-gray-300 rounded-xl text-sm font-mono tabular-nums text-gray-900"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 block mb-1">
                    Order
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="999"
                    required
                    value={formOrder}
                    onChange={(e) => setFormOrder(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 bg-white border border-gray-300 rounded-xl text-sm font-mono tabular-nums text-gray-900"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="min-h-[42px] px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="min-h-[42px] px-5 py-2 bg-[#006a4e] hover:bg-[#00563f] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isSaving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>{editingSubject ? "Save Changes" : "Add Subject"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
