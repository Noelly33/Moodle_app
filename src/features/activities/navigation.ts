import { routes } from '@/shared/navigation/routes';
import type { ActivityItem } from './types';

/** Abre la pantalla de una actividad (tarea o foro). La usan el inicio y el calendario. */
export function openActivity(activity: ActivityItem) {
  if (activity.tipo === 'assign') routes.assignment(activity.courseId, activity.activityId, activity.nombre);
  else if (activity.tipo === 'forum') routes.forum(activity.courseId, activity.activityId, activity.nombre);
}
