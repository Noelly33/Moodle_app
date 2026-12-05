import { useMemo, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { Stack } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { getCourses, getCourseContent } from '@/features/courses/service';
import { LoadingView, ErrorView, EmptyView, OfflineBanner } from '@/shared/components/ui/StateViews';
import { useAsync } from '@/shared/hooks/useAsync';
import { openModule, routes } from '@/shared/navigation/routes';
import { useTheme } from '@/shared/theme/colors';

const TYPES = [
  { id: 'all', label: 'Todo' },
  { id: 'course', label: 'Cursos' },
  { id: 'assign', label: 'Tareas' },
  { id: 'forum', label: 'Foros' },
  { id: 'resource', label: 'Recursos' },
];

const TYPE_LABELS = { course: 'Curso', assign: 'Tarea', forum: 'Foro', resource: 'Recurso' };
const TYPE_ICONS = { course: 'book', assign: 'file-text', forum: 'message-circle', resource: 'paperclip' };

async function loadSearchIndex() {
  const { data: courses, offline: coursesOffline } = await getCourses();
  const contentResults = await Promise.all(courses.map(async course => {
    const result = await getCourseContent(course.id);
    return { course, sections: result.data, offline: result.offline };
  }));
  const results = courses.map(course => ({
    id: `course:${course.id}`,
    type: 'course',
    name: course.name,
    courseId: course.id,
    courseName: course.name,
  }));

  contentResults.forEach(({ course, sections }) => {
    sections.forEach(section => {
      section.modules.forEach(module => {
        if (!['assign', 'forum', 'resource'].includes(module.type)) return;
        results.push({
          id: `${module.type}:${course.id}:${module.id}`,
          type: module.type,
          name: module.name,
          description: module.description || '',
          courseId: course.id,
          courseName: course.name,
          sectionName: section.title,
          module,
        });
      });
    });
  });

  return {
    results,
    offline: coursesOffline || contentResults.some(item => item.offline),
  };
}

export default function SearchScreen() {
  const { colors } = useTheme();
  const { data, loading, error, reload } = useAsync(loadSearchIndex, []);
  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    return (data?.results ?? []).filter(item =>
      (type === 'all' || item.type === type) &&
      (!term || `${item.name} ${item.courseName} ${item.sectionName || ''} ${item.description || ''}`
        .toLocaleLowerCase().includes(term))
    );
  }, [data, query, type]);

  const openResult = item => {
    if (item.type === 'course') routes.course(item.courseId, item.courseName);
    else openModule(item.courseId, item.module);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <Stack.Screen options={{ title: 'Buscar' }} />
      <OfflineBanner visible={data?.offline} />
      <View style={{ padding: 16, paddingBottom: 8 }}>
        <View className="flex-row items-center rounded-xl px-3" style={{ backgroundColor: colors.surface, borderColor: colors.line, borderWidth: 1 }}>
          <Feather name="search" size={18} color={colors.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Cursos, tareas, foros y recursos"
            placeholderTextColor={colors.muted}
            autoCorrect={false}
            returnKeyType="search"
            style={{ flex: 1, color: colors.ink, paddingVertical: 12, paddingHorizontal: 10 }}
          />
        </View>
        <View className="flex-row flex-wrap mt-3">
          {TYPES.map(item => {
            const selected = type === item.id;
            return (
              <Pressable
                key={item.id}
                onPress={() => setType(item.id)}
                className="rounded-full px-3 py-2 mr-2 mb-2"
                style={{ backgroundColor: selected ? colors.primary : colors.subtle }}
                accessibilityRole="button"
                accessibilityState={{ selected }}
              >
                <Text className="text-sm font-semibold" style={{ color: selected ? colors.onPrimary : colors.ink }}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {loading && !data ? <LoadingView message="Buscando en tus cursos..." /> : null}
      {error && !data ? <ErrorView message={error} onRetry={reload} /> : null}
      {data ? (
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 28, flexGrow: 1 }}
          ListEmptyComponent={<EmptyView message="No se encontraron resultados" icon="search" />}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => openResult(item)}
              className="flex-row items-center rounded-xl p-4 mb-2"
              style={{ backgroundColor: colors.surface, borderColor: colors.line, borderWidth: 1 }}
            >
              <Feather name={TYPE_ICONS[item.type]} size={20} color={colors.primary} />
              <View className="flex-1 ml-3">
                <Text className="font-semibold" style={{ color: colors.ink }}>{item.name}</Text>
                <Text className="text-xs mt-1" style={{ color: colors.muted }}>
                  {TYPE_LABELS[item.type]} · {item.courseName}{item.sectionName ? ` · ${item.sectionName}` : ''}
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color={colors.muted} />
            </Pressable>
          )}
        />
      ) : null}
    </View>
  );
}
