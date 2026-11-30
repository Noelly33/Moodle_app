import { FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { LoadingView, ErrorView, EmptyView, OfflineBanner } from '@/shared/components/ui/StateViews';
import { routes } from '@/shared/navigation/routes';
import { cardStyle, useTheme } from '@/shared/theme/colors';
import { useCoursesGrades } from '../hooks/useGrades';

/** Nota final de cada curso. Al tocar un curso se ven las notas de sus actividades. */
export default function GradesScreen() {
  const { colors } = useTheme();
  const { courses, offline, loading, error, reload } = useCoursesGrades();

  if (loading && !courses.length) return <LoadingView message="Cargando calificaciones..." />;
  if (error) return <ErrorView message={error} onRetry={reload} />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <OfflineBanner visible={offline} />
      <FlatList
        data={courses}
        keyExtractor={item => String(item.courseId)}
        contentContainerStyle={{ padding: 16, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} />}
        ListEmptyComponent={<EmptyView message="No estás matriculado en ningún curso" icon="award" />}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => routes.courseGrades(item.courseId, item.courseName)}
            style={{ ...cardStyle(colors), padding: 16, marginBottom: 12, flexDirection: 'row', alignItems: 'center' }}
          >
            <View style={{ flex: 1, marginRight: 12 }}>
              <Text className="text-base font-bold" style={{ color: colors.ink }}>{item.courseName}</Text>
              <Text className="text-sm mt-1" style={{ color: colors.muted }}>{item.shortname}</Text>
            </View>

            <View
              style={{
                minWidth: 64,
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 8,
                alignItems: 'center',
                backgroundColor: item.grade ? colors.primarySoft : colors.subtle,
              }}
            >
              <Text className="font-bold" style={{ color: item.grade ? colors.primaryStrong : colors.muted }}>
                {item.grade ?? '—'}
              </Text>
            </View>
            <Feather name="chevron-right" size={20} color={colors.muted} style={{ marginLeft: 8 }} />
          </Pressable>
        )}
      />
    </View>
  );
}
