import { useCallback, useRef } from 'react';
import { useFocusEffect } from 'expo-router';
import { useAsync } from '@/shared/hooks/useAsync';
import { getCourses } from '@/features/courses/service';
import { getActivities } from '../service';

const EMPTY_COURSES = [];

export function useMyActivities() {
  const { data, ...rest } = useAsync(async () => {
    const { data: courses, offline: coursesOffline } = await getCourses();
    const courseIds = courses.map(c => c.id);
    const courseNames = new Map(courses.map(c => [c.id, c.name]));

    const result = await getActivities(courseIds, courseNames);
    return { ...result, courses, offline: result.offline || coursesOffline };
  }, []);
  const firstFocus = useRef(true);

  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }

      void rest.reload();
    }, [rest.reload])
  );

  return {
    activities: data?.data ?? [],
    courses: data?.courses ?? EMPTY_COURSES,
    offline: data?.offline ?? false,
    ...rest,
  };
}
