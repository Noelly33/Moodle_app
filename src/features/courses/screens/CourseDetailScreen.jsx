import { View, Text, ScrollView, RefreshControl } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import Feather from '@expo/vector-icons/Feather';
import { useAsync } from '@/shared/hooks/useAsync';
import { fetchCourseRole } from '@/features/auth/api';
import Button from '@/shared/components/ui/Button';
import Accordion from '@/shared/components/ui/Accordion';
import ActivityCard from '@/shared/components/ui/ActivityCard';
import Card from '@/shared/components/ui/Card';
import HtmlContent from '@/shared/components/ui/HtmlContent';
import { LoadingView, ErrorView, EmptyView, OfflineBanner } from '@/shared/components/ui/StateViews';
import { openModule, routes } from '@/shared/navigation/routes';
import { useTheme } from '@/shared/theme/colors';
import CourseInfoCard from '../components/CourseInfoCard';
import { useCourseContent } from '../hooks/useCourses';

const NAVIGABLE_TYPES = ['assign', 'forum', 'resource'];

function SectionContent({ courseId, section }) {
  const { colors } = useTheme();
  const modules = section.modules.filter(m => NAVIGABLE_TYPES.includes(m.type));

  return (
    <View>
      {section.summary ? (
        <View style={{ marginBottom: 16 }}>
          <HtmlContent html={section.summary} horizontalPadding={104} tagsStyles={{ body: { fontSize: 13, color: colors.ink } }} />
        </View>
      ) : null}

      {modules.length ? (
        modules.map(module => (
          <ActivityCard
            key={module.id}
            data={{ nombre: module.name, tipo: module.type, descripcion: module.description || 'Ver detalles' }}
            onPress={() => openModule(courseId, module)}
          />
        ))
      ) : (
        <Text className="text-sm text-center py-4" style={{ color: colors.muted }}>Sin actividades en esta unidad</Text>
      )}
    </View>
  );
}

export default function CourseDetailScreen() {
  const { colors } = useTheme();
  const { courseId, courseName } = useLocalSearchParams();
  const { sections, offline, loading, error, reload } = useCourseContent(Number(courseId));
  const { data: role } = useAsync(() => fetchCourseRole(Number(courseId)), [courseId]);

  const header = <Stack.Screen options={{ headerTitle: courseName || 'Detalle del curso' }} />;

  if (loading && !sections.length) return <>{header}<LoadingView /></>;
  if (error) return <>{header}<ErrorView message={error} onRetry={reload} /></>;
  if (!sections.length) return <>{header}<EmptyView message="No hay contenido disponible para este curso" /></>;

  const general = sections.find(s => s.title?.toLowerCase() === 'general');
  const units = sections.filter(s => s !== general);

  const accordionItems = units.map((section, index) => ({
    title: (
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Feather name="book" size={18} color={colors.ink} style={{ marginRight: 8 }} />
        <Text style={{ color: colors.ink, fontWeight: '600', fontSize: 16 }}>{section.title || `Unidad ${index + 1}`}</Text>
      </View>
    ),
    content: <SectionContent courseId={courseId} section={section} />,
  }));

  return (
    <>
      {header}
      <ScrollView
        style={{ backgroundColor: colors.canvas }}
        contentContainerStyle={{ padding: 16 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} />}
      >
        <OfflineBanner visible={offline} />

        <CourseInfoCard description={general?.summary || 'Sin descripción disponible'} isHtml={!!general?.summary} />

        {role === 'docente' ? (
          <Card title="Herramientas docentes" icon="clipboard">
            <Text className="mb-3" style={{ color: colors.muted }}>
              Revisa quién entregó las tareas y cuáles están pendientes de calificar.
            </Text>
            <Button onPress={() => routes.teacherAssignments(courseId, courseName)}>
              Revisar entregas
            </Button>
          </Card>
        ) : null}

        {general ? <SectionContent courseId={courseId} section={{ ...general, summary: '' }} /> : null}

        {accordionItems.length ? (
          <Accordion items={accordionItems} />
        ) : (
          <Text className="text-center mt-8" style={{ color: colors.muted }}>No hay unidades disponibles</Text>
        )}
      </ScrollView>
    </>
  );
}
