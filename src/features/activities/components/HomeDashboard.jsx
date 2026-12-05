import { Pressable, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Card from '@/shared/components/ui/Card';
import { useTheme } from '@/shared/theme/colors';
import { formatDateTime } from '@/shared/utils/format';
import { formatGrade } from '@/features/grades/service';
import { openActivity } from '../navigation';
import { routes } from '@/shared/navigation/routes';

function SummaryLine({ icon, label, value, color, onPress }) {
  const { colors } = useTheme();
  const content = (
    <>
      <Feather name={icon} size={17} color={color || colors.primary} />
      <Text className="flex-1 ml-2" style={{ color: colors.ink }}>{label}</Text>
      <Text className="font-bold" style={{ color: color || colors.ink }}>{value}</Text>
    </>
  );
  if (onPress) {
    return (
      <Pressable onPress={onPress} className="flex-row items-center py-2" accessibilityRole="button">
        {content}
      </Pressable>
    );
  }
  return (
    <View className="flex-row items-center py-2">
      {content}
    </View>
  );
}

export default function HomeDashboard({ activities, summary, loading, error, offline, onRetry }) {
  const { colors } = useTheme();
  const overdue = activities.filter(item => item.estado === 'vencida');
  const upcomingActivities = activities.filter(item => item.estado === 'pendiente' && item.duedate);
  const upcoming = upcomingActivities.slice(0, 3);

  return (
    <View style={{ paddingHorizontal: 12, paddingTop: 8 }}>
      <Card title="Resumen" icon="activity">
        <SummaryLine icon="clock" label="Próximas actividades" value={upcomingActivities.length} />
        <SummaryLine icon="alert-circle" label="Actividades vencidas" value={overdue.length} color={overdue.length ? colors.danger : colors.successStrong} />
        {summary?.pendingGrading?.length ? (
          summary.pendingGrading.map(item => (
            <SummaryLine
              key={item.courseId}
              icon="edit-3"
              label={`Por calificar · ${item.courseName}`}
              value={item.count}
              color={colors.warningStrong}
              onPress={() => routes.teacherAssignments(item.courseId, item.courseName)}
            />
          ))
        ) : null}
        {summary?.teacherSummaryOffline ? (
          <Text className="text-xs mt-1" style={{ color: colors.muted }}>
            El resumen docente requiere conexión.
          </Text>
        ) : null}
        {loading ? <Text className="text-xs mt-1" style={{ color: colors.muted }}>Actualizando resumen...</Text> : null}
        {error ? (
          <Pressable onPress={onRetry} className="mt-2">
            <Text className="text-sm" style={{ color: colors.danger }}>
              No se pudo actualizar el resumen. Toca para reintentar.
            </Text>
          </Pressable>
        ) : null}
      </Card>

      {upcoming.length ? (
        <Card title="Próximas fechas" icon="calendar">
          {upcoming.map(item => (
            <Pressable key={item.id} className="py-2" onPress={() => openActivity(item)}>
              <Text className="font-semibold" style={{ color: colors.ink }}>{item.nombre}</Text>
              <Text className="text-xs mt-1" style={{ color: colors.muted }}>
                {item.curso} · {formatDateTime(item.duedate)}
              </Text>
            </Pressable>
          ))}
        </Card>
      ) : null}

      {overdue.length ? (
        <Card title="Actividades vencidas" icon="alert-circle">
          {overdue.slice(0, 3).map(item => (
            <Pressable key={item.id} className="py-2" onPress={() => openActivity(item)}>
              <Text className="font-semibold" style={{ color: colors.ink }}>{item.nombre}</Text>
              <Text className="text-xs mt-1" style={{ color: colors.danger }}>
                {item.curso} · Venció {formatDateTime(item.duedate)}
              </Text>
            </Pressable>
          ))}
        </Card>
      ) : null}

      <Card title="Calificaciones recientes" icon="award">
        {summary?.recentGrades?.length ? (
          summary.recentGrades.map(item => (
            <Pressable
              key={`${item.courseName}:${item.id}`}
              className="flex-row items-center py-2"
              onPress={() => routes.courseGrades(item.courseId, item.courseName)}
            >
              <View style={{ flex: 1, marginRight: 12 }}>
                <Text className="font-semibold" style={{ color: colors.ink }} numberOfLines={1}>
                  {item.name || 'Actividad'}
                </Text>
                <Text className="text-xs mt-1" style={{ color: colors.muted }}>
                  {item.courseName} · {formatDateTime(item.gradedAt)}
                </Text>
              </View>
              <Text className="font-bold" style={{ color: colors.primary }}>
                {formatGrade(item.grade, item.gradeMax)}
              </Text>
            </Pressable>
          ))
        ) : (
          <Text style={{ color: colors.muted }}>
            {loading ? 'Cargando calificaciones...' : offline ? 'Conéctate para consultar calificaciones recientes.' : 'No hay calificaciones recientes.'}
          </Text>
        )}
      </Card>
    </View>
  );
}
