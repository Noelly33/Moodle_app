import { api } from '@/core/http/apiClient';
import type { CourseGrade, CourseGradeDetail } from './types';

export async function fetchCoursesGrades(): Promise<CourseGrade[]> {
  const data = await api.get<{ courses: CourseGrade[] }>('/grades');
  return data.courses ?? [];
}

export async function fetchCourseGradeDetail(courseId: number): Promise<CourseGradeDetail> {
  const { ok, ...detail } = await api.get<CourseGradeDetail & { ok: boolean }>(`/grades/courses/${courseId}`);
  return detail;
}
