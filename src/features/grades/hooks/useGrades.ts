import { useAsync } from '@/shared/hooks/useAsync';
import { getCourseGradeDetail, getCoursesGrades } from '../service';

export function useCoursesGrades() {
  const { data, ...rest } = useAsync(getCoursesGrades, []);
  return { courses: data?.data ?? [], offline: data?.offline ?? false, ...rest };
}

export function useCourseGradeDetail(courseId: number) {
  const { data, ...rest } = useAsync(() => getCourseGradeDetail(courseId), [courseId]);
  return { detail: data?.data ?? null, offline: data?.offline ?? false, ...rest };
}
