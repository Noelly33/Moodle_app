import { offlineFirst } from '@/core/offline/offlineFirst';
import { formatDate, isPast } from '@/shared/utils/format';
import { fetchActivities } from './api';
import { getSavedActivities, replaceActivities } from './repository';
import type { ActivityItem, ActivityStatus, BackendActivity, StoredActivity } from './types';

/** Estado si el backend no lo envió (versión anterior): solo por fecha. */
function statusByDate(activity: BackendActivity): ActivityStatus {
  if (activity.type === 'forum' && !activity.duedate) return null;
  return isPast(activity.duedate) ? 'vencida' : 'pendiente';
}

function toStored(activity: BackendActivity, courseNames: Map<number, string>): StoredActivity {
  return {
    id: activity.id,
    courseId: activity.courseId,
    activityId: activity.activityId || activity.id,
    name: activity.name,
    type: activity.type,
    descripcion: activity.description || activity.intro || 'Sin descripción',
    duedate: activity.duedate || null,
    estado: activity.status !== undefined ? activity.status : statusByDate(activity),
    curso: courseNames.get(activity.courseId) || `Curso ${activity.courseId}`,
    sectionName: activity.sectionName || null,
  };
}

/**
 * Normaliza el estado guardado. Si se muestra desde la copia local, una actividad
 * "pendiente" de ayer pudo vencer hoy. "vencido" es el valor que guardaban versiones anteriores.
 */
function currentStatus(activity: StoredActivity): ActivityStatus {
  const status = activity.estado === 'vencido' ? 'vencida' : (activity.estado as ActivityStatus);
  if (status === 'pendiente' && isPast(activity.duedate)) return 'vencida';
  return status ?? null;
}

function toItem(activity: StoredActivity): ActivityItem {
  return {
    id: activity.id,
    courseId: activity.courseId,
    activityId: activity.activityId,
    nombre: activity.name,
    tipo: activity.type,
    curso: activity.curso,
    seccion: activity.sectionName,
    duedate: activity.duedate,
    fechaEntrega: formatDate(activity.duedate),
    estado: currentStatus(activity),
    descripcion: activity.descripcion,
  };
}

export async function getActivities(courseIds: number[], courseNames = new Map<number, string>()) {
  if (!courseIds.length) return { data: [] as ActivityItem[], offline: false };

  const result = await offlineFirst<StoredActivity[]>({
    remote: async () => (await fetchActivities(courseIds)).map(a => toStored(a, courseNames)),
    save: activities => replaceActivities(courseIds, activities),
    local: () => getSavedActivities(courseIds),
  });

  const items = result.data
    .slice()
    .sort((a, b) => (a.duedate ?? Infinity) - (b.duedate ?? Infinity))
    .map(toItem);

  return { data: items, offline: result.offline };
}
