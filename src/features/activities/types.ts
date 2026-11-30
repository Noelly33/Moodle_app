/**
 * Estado de entrega que calcula el backend (GET /activities):
 *  - entregada: tarea enviada para calificar, o foro en el que ya participó.
 *  - pendiente: aún no la entrega y está a tiempo.
 *  - vencida:   pasó la fecha sin entregar.
 *  - null:      foro sin fecha de entrega.
 */
export type ActivityStatus = 'entregada' | 'pendiente' | 'vencida' | null;

export type BackendActivity = {
  id: number;
  courseId: number;
  activityId: number;
  name: string;
  type: 'assign' | 'forum' | string;
  description?: string | null;
  intro?: string | null;
  duedate?: number | null;
  sectionName?: string | null;
  status?: ActivityStatus;
};

export type StoredActivity = {
  id: number;
  courseId: number;
  activityId: number;
  name: string;
  type: string;
  descripcion: string;
  duedate: number | null;
  estado: ActivityStatus | string;
  curso: string;
  sectionName: string | null;
};

export type ActivityItem = {
  id: number;
  courseId: number;
  activityId: number;
  nombre: string;
  tipo: string;
  curso: string;
  seccion: string | null;
  /** Fecha de entrega en segundos (para el calendario); null si no tiene. */
  duedate: number | null;
  fechaEntrega: string;
  estado: ActivityStatus;
  descripcion: string;
};
