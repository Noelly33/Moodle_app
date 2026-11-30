import { offlineFirst } from '@/core/offline/offlineFirst';
import { loadCache, saveCache } from '@/core/storage/cache';
import { fetchCourseGradeDetail, fetchCoursesGrades } from './api';
import type { CourseGrade, CourseGradeDetail } from './types';

// Las notas se guardan en AsyncStorage (no en SQLite): son pocas y se leen completas.
const COURSES_KEY = 'grades:courses';
const detailKey = (courseId: number) => `grades:course:${courseId}`;

export function getCoursesGrades() {
  return offlineFirst<CourseGrade[]>({
    remote: fetchCoursesGrades,
    save: data => saveCache(COURSES_KEY, data),
    local: async () => (await loadCache<CourseGrade[]>(COURSES_KEY)) ?? [],
  });
}

export function getCourseGradeDetail(courseId: number) {
  return offlineFirst<CourseGradeDetail | null>({
    remote: () => fetchCourseGradeDetail(courseId),
    save: data => saveCache(detailKey(courseId), data),
    local: () => loadCache<CourseGradeDetail>(detailKey(courseId)),
  });
}

/** "8,50 / 10,00" si se conoce la nota máxima; si no, solo la nota. */
export function formatGrade(grade: string | null, max?: number | null) {
  if (!grade) return 'Sin calificar';
  return max ? `${grade} / ${Number(max).toLocaleString('es-ES', { maximumFractionDigits: 2 })}` : grade;
}
