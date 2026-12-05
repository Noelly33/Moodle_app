import { useAsync } from '@/shared/hooks/useAsync';
import { fetchCourseRole } from '@/features/auth/api';
import { getCourseGradeDetail } from '@/features/grades/service';
import { fetchTeacherAssignments } from '@/features/teaching/api';
import { ApiError } from '@/core/http/apiClient';
import { isOnline } from '@/core/network/isOnline';

async function loadGradeDetail(courseId) {
  try {
    return await getCourseGradeDetail(courseId);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return { data: null, offline: false };
    throw error;
  }
}

async function loadDashboard(courses) {
  const online = await isOnline();
  const [gradeResults, roles] = await Promise.all([
    Promise.all(courses.map(course => loadGradeDetail(course.id))),
    online
      ? Promise.all(courses.map(async course => ({
          course,
          role: await fetchCourseRole(course.id),
        })))
      : Promise.resolve([]),
  ]);

  const recentGrades = gradeResults.flatMap((result, index) =>
    (result.data?.items ?? [])
      .filter(item => item.grade != null && item.gradedAt)
      .map(item => ({ ...item, courseId: courses[index].id, courseName: courses[index].name }))
  ).sort((a, b) => b.gradedAt - a.gradedAt).slice(0, 3);

  const teacherCourses = roles.filter(item => item.role === 'docente');
  const teacherAssignments = await Promise.all(
    teacherCourses.map(async ({ course }) => ({
      course,
      assignments: await fetchTeacherAssignments(course.id),
    }))
  );
  const pendingGrading = teacherAssignments.map(({ course, assignments }) => ({
    courseId: course.id,
    courseName: course.name,
    count: assignments.reduce((total, assignment) => total + assignment.pendingGradeCount, 0),
  })).filter(item => item.count > 0);

  return { recentGrades, pendingGrading, teacherSummaryOffline: !online };
}

export function useHomeDashboard(courses) {
  const courseIds = courses.map(course => course.id).join(',');
  return useAsync(() => loadDashboard(courses), [courseIds]);
}
