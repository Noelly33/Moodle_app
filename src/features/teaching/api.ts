import { api } from '@/core/http/apiClient';

export type TeacherSubmission = {
  userId: number;
  fullname: string;
  status: string;
  needsGrading: boolean;
  lastModified: number | null;
  onlineText: string;
  files: { filename: string; fileurl: string; filesize: number }[];
  grade: number | null;
  gradedAt: number | null;
};

export type TeacherAssignment = {
  id: number;
  name: string;
  courseId: number;
  gradeMax: number | null;
  duedate: number | null;
  submittedCount: number;
  pendingGradeCount: number;
  students: TeacherSubmission[];
};

export async function fetchTeacherAssignments(courseId: number): Promise<TeacherAssignment[]> {
  const data = await api.get<{ assignments: TeacherAssignment[] }>(
    `/teacher/courses/${courseId}/assignments`
  );
  return data.assignments ?? [];
}

export async function saveTeacherGrade(
  courseId: number,
  assignmentId: number,
  userId: number,
  grade: number,
  comments: string
) {
  return api.post(
    `/teacher/courses/${courseId}/assignments/${assignmentId}/submissions/${userId}/grade`,
    { grade, comments }
  );
}
