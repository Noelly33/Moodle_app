import { useState } from 'react';
import { Linking, Pressable, RefreshControl, ScrollView, Text, TextInput, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import Badge from '@/shared/components/ui/Badge';
import Card from '@/shared/components/ui/Card';
import HtmlContent from '@/shared/components/ui/HtmlContent';
import { EmptyView, ErrorView, LoadingView } from '@/shared/components/ui/StateViews';
import { useAsync } from '@/shared/hooks/useAsync';
import { useTheme } from '@/shared/theme/colors';
import { formatDateTime } from '@/shared/utils/format';
import { fetchTeacherAssignments, saveTeacherGrade } from '../api';

function StudentSubmissionRow({ student, first, expanded }) {
  const { colors } = useTheme();
  const label = student.needsGrading
    ? { text: 'Por calificar', color: 'warning' }
    : student.status === 'submitted'
      ? { text: 'Calificada', color: 'success' }
      : student.status === 'draft'
        ? { text: 'Borrador', color: 'neutral' }
        : { text: 'Sin entregar', color: 'neutral' };

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderTopWidth: first ? 0 : 1,
        borderTopColor: colors.line,
      }}
    >
      <View style={{ flex: 1, marginRight: 12 }}>
        <Text className="font-semibold" style={{ color: colors.ink }}>{student.fullname}</Text>
        {student.lastModified ? (
          <Text className="text-xs mt-1" style={{ color: colors.muted }}>
            Actualizada: {formatDateTime(student.lastModified)}
          </Text>
        ) : null}
      </View>
      <Badge color={label.color} size="sm">{label.text}</Badge>
      <Feather name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={colors.muted} style={{ marginLeft: 8 }} />
    </View>
  );
}

function SubmissionDetails({ student, assignment, courseId, onSaved }) {
  const { colors } = useTheme();
  const [grade, setGrade] = useState(student.grade == null ? '' : String(student.grade));
  const [comments, setComments] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    const numericGrade = Number(grade.replace(',', '.'));
    if (!grade.trim() || !Number.isFinite(numericGrade)) {
      Toast.show({ type: 'error', text1: 'Ingresa una nota válida' });
      return;
    }

    try {
      setSaving(true);
      await saveTeacherGrade(courseId, assignment.id, student.userId, numericGrade, comments);
      Toast.show({ type: 'success', text1: 'Calificación guardada' });
      await onSaved();
    } catch (error) {
      Toast.show({ type: 'error', text1: 'No se pudo calificar', text2: error.message || 'Intenta nuevamente.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={{ paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.line }}>
      {student.onlineText ? (
        <View className="mb-3">
          <Text className="font-semibold mb-1" style={{ color: colors.ink }}>Texto entregado</Text>
          <HtmlContent html={student.onlineText} />
        </View>
      ) : null}
      {student.files.map(file => (
        <Pressable
          key={file.fileurl}
          onPress={async () => {
            try {
              await Linking.openURL(file.fileurl);
            } catch (error) {
              Toast.show({ type: 'error', text1: 'No se pudo abrir el archivo', text2: error.message });
            }
          }}
          className="flex-row items-center py-2"
          accessibilityRole="link"
        >
          <Feather name="file" size={16} color={colors.primary} />
          <Text className="ml-2 flex-1" style={{ color: colors.primary }} numberOfLines={1}>{file.filename}</Text>
          <Feather name="external-link" size={15} color={colors.primary} />
        </Pressable>
      ))}
      {student.lastModified ? (
        <Text className="text-xs mb-3" style={{ color: colors.muted }}>
          Entregada: {formatDateTime(student.lastModified)}
        </Text>
      ) : null}

      {student.status === 'submitted' && assignment.gradeMax ? (
        <>
          <Text className="font-semibold mb-1" style={{ color: colors.ink }}>
            Nota (máximo {assignment.gradeMax})
          </Text>
          <TextInput
            value={grade}
            onChangeText={setGrade}
            keyboardType="decimal-pad"
            placeholder="Ej. 9"
            placeholderTextColor={colors.muted}
            editable={!saving}
            style={{
              backgroundColor: colors.canvas,
              borderColor: colors.line,
              borderWidth: 1,
              borderRadius: 8,
              color: colors.ink,
              padding: 12,
            }}
          />
          <Text className="font-semibold mt-3 mb-1" style={{ color: colors.ink }}>Comentarios</Text>
          <TextInput
            value={comments}
            onChangeText={setComments}
            multiline
            textAlignVertical="top"
            placeholder="Escribe retroalimentación para el estudiante"
            placeholderTextColor={colors.muted}
            editable={!saving}
            style={{
              minHeight: 90,
              backgroundColor: colors.canvas,
              borderColor: colors.line,
              borderWidth: 1,
              borderRadius: 8,
              color: colors.ink,
              padding: 12,
            }}
          />
          <Pressable
            onPress={handleSave}
            disabled={saving}
            className="rounded-lg p-3 mt-3 flex-row justify-center items-center"
            style={{ backgroundColor: saving ? colors.disabled : colors.primary }}
          >
            <Text className="font-bold" style={{ color: colors.onPrimary }}>
              {saving ? 'Guardando...' : student.grade == null ? 'Guardar calificación' : 'Actualizar calificación'}
            </Text>
          </Pressable>
        </>
      ) : student.status === 'submitted' ? (
        <Text style={{ color: colors.warningStrong }}>
          Esta tarea usa una escala no numérica y no se puede calificar desde esta pantalla.
        </Text>
      ) : (
        <Text style={{ color: colors.muted }}>El estudiante aún no ha enviado una entrega para calificar.</Text>
      )}
    </View>
  );
}

export default function TeacherAssignmentsScreen() {
  const { colors } = useTheme();
  const { courseId, courseName } = useLocalSearchParams();
  const { data: assignments, loading, error, reload } = useAsync(
    () => fetchTeacherAssignments(Number(courseId)),
    [courseId]
  );
  const [expandedId, setExpandedId] = useState(null);
  const [expandedStudent, setExpandedStudent] = useState(null);
  const header = <Stack.Screen options={{ headerTitle: courseName || 'Entregas del curso' }} />;

  if (loading && !assignments) return <>{header}<LoadingView /></>;
  if (error && !assignments) return <>{header}<ErrorView message={error} onRetry={reload} /></>;
  if (!assignments?.length) {
    return (
      <>
        {header}
        <EmptyView message="Este curso no tiene tareas para revisar." icon="check-circle" />
      </>
    );
  }

  return (
    <>
      {header}
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.canvas }}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} />}
      >
        <Text className="mb-4" style={{ color: colors.muted }}>
          Entregas por tarea. Solo los estudiantes matriculados aparecen en cada lista.
        </Text>

        {assignments.map(assignment => {
          const expanded = expandedId === assignment.id;
          return (
            <Card key={assignment.id} title={assignment.name} icon="file-text">
              {assignment.duedate ? (
                <Text className="text-sm mb-3" style={{ color: colors.muted }}>
                  Fecha límite: {formatDateTime(assignment.duedate)}
                </Text>
              ) : null}
              {assignment.gradeMax ? (
                <Text className="text-xs mb-3" style={{ color: colors.muted }}>
                  Calificación máxima: {assignment.gradeMax}
                </Text>
              ) : null}
              <View className="flex-row mb-3" style={{ gap: 12 }}>
                <Text className="font-semibold" style={{ color: colors.primary }}>
                  {assignment.submittedCount} entregadas
                </Text>
                <Text className="font-semibold" style={{ color: colors.warningStrong }}>
                  {assignment.pendingGradeCount} por calificar
                </Text>
              </View>

              <Pressable
                onPress={() => setExpandedId(expanded ? null : assignment.id)}
                className="flex-row items-center"
                accessibilityRole="button"
                accessibilityState={{ expanded }}
              >
                <Text className="font-semibold" style={{ color: colors.primary }}>
                  {expanded ? 'Ocultar estudiantes' : 'Ver estudiantes'}
                </Text>
                <Feather
                  name={expanded ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color={colors.primary}
                  style={{ marginLeft: 6 }}
                />
              </Pressable>

              {expanded ? (
                <View style={{ marginTop: 8, borderTopWidth: 1, borderTopColor: colors.line }}>
                  {assignment.students.length ? (
                    assignment.students.map((student, index) => (
                      <View key={student.userId}>
                        <Pressable
                          onPress={() => setExpandedStudent(
                            expandedStudent === `${assignment.id}:${student.userId}`
                              ? null
                              : `${assignment.id}:${student.userId}`
                          )}
                          accessibilityRole="button"
                        >
                          <StudentSubmissionRow
                            student={student}
                            first={index === 0}
                            expanded={expandedStudent === `${assignment.id}:${student.userId}`}
                          />
                        </Pressable>
                        {expandedStudent === `${assignment.id}:${student.userId}` ? (
                          <SubmissionDetails
                            student={student}
                            assignment={assignment}
                            courseId={Number(courseId)}
                            onSaved={reload}
                          />
                        ) : null}
                      </View>
                    ))
                  ) : (
                    <Text className="mt-3" style={{ color: colors.muted }}>
                      No hay estudiantes matriculados en este curso.
                    </Text>
                  )}
                </View>
              ) : null}
            </Card>
          );
        })}
      </ScrollView>
    </>
  );
}
