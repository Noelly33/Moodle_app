import { ScrollView, Text, View, RefreshControl } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import Card from '@/shared/components/ui/Card';
import HtmlContent from '@/shared/components/ui/HtmlContent';
import { LoadingView, ErrorView, EmptyView, OfflineBanner } from '@/shared/components/ui/StateViews';
import { getModuleColors, useTheme } from '@/shared/theme/colors';
import { formatDate } from '@/shared/utils/format';
import { useCourseGradeDetail } from '../hooks/useGrades';
import { formatGrade } from '../service';

const MODULE_LABELS = { assign: 'Tarea', forum: 'Foro', quiz: 'Cuestionario' };

function GradeRow({ item, first }) {
  const { colors } = useTheme();
  const typeColor = getModuleColors(colors, item.module);
  const label = MODULE_LABELS[item.module] || (item.type === 'manual' ? 'Manual' : 'Actividad');

  return (
    <View style={{ paddingVertical: 12, borderTopWidth: first ? 0 : 1, borderTopColor: colors.line }}>
      <View className="flex-row items-start">
        <View style={{ flex: 1, marginRight: 12 }}>
          <Text className="font-semibold" style={{ color: colors.ink }}>{item.name || 'Sin nombre'}</Text>
          <View className="flex-row items-center mt-1">
            <View style={{ backgroundColor: typeColor.bg, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, marginRight: 8 }}>
              <Text style={{ color: typeColor.text, fontSize: 11, fontWeight: '600' }}>{label.toUpperCase()}</Text>
            </View>
            {item.gradedAt ? (
              <Text className="text-xs" style={{ color: colors.muted }}>Calificada el {formatDate(item.gradedAt)}</Text>
            ) : null}
          </View>
        </View>

        <View style={{ alignItems: 'flex-end' }}>
          <Text className="font-bold" style={{ color: item.grade ? colors.ink : colors.muted }}>
            {formatGrade(item.grade, item.gradeMax)}
          </Text>
          {item.percentage ? <Text className="text-xs" style={{ color: colors.muted }}>{item.percentage}</Text> : null}
        </View>
      </View>

      {item.feedback ? (
        <View className="mt-2 p-2 rounded-lg" style={{ backgroundColor: colors.subtle }}>
          <Text className="text-xs font-semibold mb-1" style={{ color: colors.muted }}>Comentario del docente</Text>
          <HtmlContent html={item.feedback} horizontalPadding={80} tagsStyles={{ body: { fontSize: 13, color: colors.ink } }} />
        </View>
      ) : null}
    </View>
  );
}

/** Notas de las actividades de un curso y el total. */
export default function CourseGradesScreen() {
  const { colors } = useTheme();
  const { courseId, courseName } = useLocalSearchParams();
  const { detail, offline, loading, error, reload } = useCourseGradeDetail(Number(courseId));

  const header = <Stack.Screen options={{ headerTitle: courseName || 'Notas del curso' }} />;

  if (loading && !detail) return <>{header}<LoadingView /></>;
  if (error && !detail) return <>{header}<ErrorView message={error} onRetry={reload} /></>;
  if (!detail) return <>{header}<EmptyView message="No hay calificaciones para este curso" icon="award" /></>;

  const { total, items } = detail;

  return (
    <>
      {header}
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.canvas }}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} />}
      >
        <OfflineBanner visible={offline} />

        <Card>
          <Text className="text-sm" style={{ color: colors.muted }}>Nota del curso</Text>
          <Text className="text-3xl font-bold mt-1" style={{ color: total?.grade ? colors.primary : colors.muted }}>
            {formatGrade(total?.grade ?? null, total?.gradeMax)}
          </Text>
          {total?.percentage ? (
            <Text className="text-sm mt-1" style={{ color: colors.muted }}>{total.percentage}</Text>
          ) : null}
        </Card>

        <Card title="Actividades" icon="list">
          {items.length ? (
            items.map((item, index) => <GradeRow key={item.id} item={item} first={index === 0} />)
          ) : (
            <Text style={{ color: colors.muted }}>Este curso no tiene actividades calificables.</Text>
          )}
        </Card>
      </ScrollView>
    </>
  );
}
