/** GET /grades: nota final de cada curso. `grade` viene formateada por Moodle (p. ej. "8,50"). */
export type CourseGrade = {
  courseId: number;
  courseName: string;
  shortname: string;
  grade: string | null;
  rawGrade: number | null;
};

/** Una actividad calificable del curso (o el total). */
export type GradeItem = {
  id: number;
  name: string | null;
  type: string; // "mod", "manual", "category", "course"
  module: string | null; // "assign", "forum", "quiz"...
  cmid: number | null;
  grade: string | null;
  rawGrade: number | null;
  gradeMin: number | null;
  gradeMax: number | null;
  percentage: string | null;
  weight: string | null;
  feedback: string | null;
  gradedAt: number | null;
  submittedAt: number | null;
};

/** GET /grades/courses/:courseId */
export type CourseGradeDetail = {
  courseId: number;
  items: GradeItem[];
  total: GradeItem | null;
};
