import { View, Text, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { Feather } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import HtmlContent from '@/shared/components/ui/HtmlContent';
import Badge from '@/shared/components/ui/Badge';
import Card from '@/shared/components/ui/Card';
import { LoadingView, ErrorView } from '@/shared/components/ui/StateViews';
import { useTheme } from '@/shared/theme/colors';
import { formatDateTime, formatFileSize, isPast } from '@/shared/utils/format';
import FilePicker from '../components/FilePicker';
import { useAssignment } from '../hooks/useAssignment';

export default function AssignmentScreen() {
  const { colors } = useTheme();
  const { courseId, assignId, assignName } = useLocalSearchParams();
  const { assignment, loading, error, reload, submitting, submitText, submitFile } = useAssignment(
    Number(courseId),
    Number(assignId)
  );
  const [onlineText, setOnlineText] = useState('');

  useEffect(() => {
    setOnlineText(assignment?.submission.onlineText || '');
  }, [assignment?.submission.onlineText]);

  const header = <Stack.Screen options={{ headerTitle: assignment?.name || assignName || 'Tarea' }} />;

  if (loading && !assignment) return <>{header}<LoadingView /></>;
  if (error && !assignment) return <>{header}<ErrorView message={error} onRetry={reload} /></>;

  const { submission, submissionTypes, feedback } = assignment;
  const submitted = submission.status === 'submitted';
  const graded = submission.gradingStatus === 'graded';
  const status = graded
    ? { text: 'Calificada', color: 'success' }
    : submission.status === 'submitted'
      ? { text: 'Entregada · pendiente de calificar', color: 'success' }
      : submission.status === 'draft'
        ? { text: 'Borrador', color: 'neutral' }
        : { text: 'Sin entregar', color: 'warning' };
  const notYetAvailable = Boolean(
    assignment.allowSubmissionsFrom && Date.now() < assignment.allowSubmissionsFrom * 1000
  );
  const closed = Boolean(
    (assignment.cutoffdate && isPast(assignment.cutoffdate)) ||
    (!submission.canEdit && !notYetAvailable)
  );
  const canSubmit = submission.canEdit && !closed && !notYetAvailable;
  const late = assignment.duedate && isPast(assignment.duedate) && canSubmit;

  const run = async (action, successMessage) => {
    try {
      await action();
      Toast.show({ type: 'success', text1: submitted ? 'Entrega actualizada' : 'Entrega enviada', text2: successMessage });
      return true;
    } catch (err) {
      Toast.show({ type: 'error', text1: 'No se pudo enviar', text2: err.message || 'Intenta nuevamente.' });
      return false;
    }
  };

  const handleTextSubmit = async () => {
    if (await run(() => submitText(onlineText), 'Tu respuesta fue guardada.') && !submitted) {
      setOnlineText('');
    }
  };

  return (
    <>
      {header}
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.canvas }}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} />}
      >
        <Card title="Descripción" icon="file-text">
          {assignment.intro ? (
            <HtmlContent html={assignment.intro} />
          ) : (
            <Text style={{ color: colors.muted }}>Sin descripción</Text>
          )}

          <View style={{ marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderTopColor: colors.line }}>
            <View className="flex-row items-center mb-2">
              <Feather name="calendar" size={18} color={colors.ink} />
              <Text className="text-lg font-bold ml-2" style={{ color: colors.ink }}>Fechas</Text>
            </View>
            {assignment.allowSubmissionsFrom ? (
              <Text style={{ color: colors.ink }}>
                Disponible desde: {formatDateTime(assignment.allowSubmissionsFrom)}
              </Text>
            ) : null}
            <Text className="mt-1" style={{ color: colors.ink }}>
              Entrega: {formatDateTime(assignment.duedate)}
            </Text>
            {assignment.cutoffdate ? (
              <Text className="mt-1" style={{ color: colors.ink }}>
                Cierre: {formatDateTime(assignment.cutoffdate)}
              </Text>
            ) : null}
            {closed ? (
              <Text className="mt-2 font-semibold" style={{ color: colors.danger }}>
                Moodle indica que esta tarea ya no acepta cambios en la entrega.
              </Text>
            ) : null}
            {notYetAvailable ? (
              <Text className="mt-2 font-semibold" style={{ color: colors.warningStrong }}>
                La entrega todavía no está habilitada.
              </Text>
            ) : null}
            {late ? (
              <Text className="mt-2 font-semibold" style={{ color: colors.warningStrong }}>
                La fecha límite pasó; Moodle todavía permite enviar o actualizar hasta el cierre.
              </Text>
            ) : null}
          </View>
        </Card>

        <Card title="Tu entrega" icon="inbox">
          <View className="flex-row mb-2">
            <Badge color={status.color} size="sm">{status.text}</Badge>
          </View>
          {submission.onlineText ? <HtmlContent html={submission.onlineText} /> : null}
          {submission.files.map(file => (
            <View key={file.fileurl} className="flex-row items-center mt-2">
              <Feather name="file" size={16} color={colors.muted} />
              <Text className="ml-2 flex-1" style={{ color: colors.ink }} numberOfLines={1}>{file.filename}</Text>
              <Text className="text-xs" style={{ color: colors.muted }}>{formatFileSize(file.filesize)}</Text>
            </View>
          ))}
          {submission.lastModified ? (
            <Text className="text-xs mt-2" style={{ color: colors.muted }}>
              Última modificación: {formatDateTime(submission.lastModified)}
            </Text>
          ) : null}
          {feedback ? (
            <View style={{ marginTop: 16, paddingTop: 14, borderTopWidth: 1, borderTopColor: colors.line }}>
              <View className="flex-row items-center mb-2">
                <Feather name="award" size={18} color={colors.ink} />
                <Text className="text-lg font-bold ml-2" style={{ color: colors.ink }}>Calificación</Text>
              </View>
              <Text className="text-2xl font-bold" style={{ color: colors.ink }}>
                {feedback.grade
                  ? `${feedback.grade}${assignment.gradeMax ? ` / ${assignment.gradeMax}` : ''}`
                  : 'Sin nota'}
              </Text>
              {feedback.gradedAt ? (
                <Text className="text-xs mt-1" style={{ color: colors.muted }}>
                  Calificada: {formatDateTime(feedback.gradedAt)}
                </Text>
              ) : null}
              {feedback.comments ? (
                <View className="mt-3">
                  <Text className="font-semibold mb-1" style={{ color: colors.ink }}>Comentarios del docente</Text>
                  <HtmlContent html={feedback.comments} />
                </View>
              ) : null}
            </View>
          ) : null}
        </Card>

        {canSubmit && (submissionTypes.onlineText || submissionTypes.file) ? (
          <Card title={submitted ? 'Actualizar entrega' : 'Enviar entrega'} icon="upload">
            {graded ? (
              <Text className="mb-3" style={{ color: colors.warningStrong }}>
                Esta entrega ya tiene nota. Si la actualizas, el docente podría tener que revisarla nuevamente.
              </Text>
            ) : null}
            {submissionTypes.onlineText ? (
              <View style={submissionTypes.file ? { marginBottom: 20 } : undefined}>
                <Text className="text-sm font-semibold mb-2" style={{ color: colors.ink }}>Texto en línea</Text>
                <TextInput
                  multiline
                  placeholder="Escribe tu entrega aquí..."
                  placeholderTextColor={colors.muted}
                  className="rounded-lg p-3 min-h-[100px]"
                  style={{ backgroundColor: colors.canvas, borderWidth: 1, borderColor: colors.line, color: colors.ink }}
                  value={onlineText}
                  onChangeText={setOnlineText}
                  textAlignVertical="top"
                  editable={!submitting}
                />
                <TouchableOpacity
                  onPress={handleTextSubmit}
                  disabled={submitting}
                  className="mt-3 p-4 rounded-xl flex-row justify-center items-center"
                  style={{ backgroundColor: submitting ? colors.disabled : colors.primary }}
                >
                  <Text className="font-bold mr-2" style={{ color: colors.onPrimary }}>
                    {submitted ? 'Actualizar texto' : 'Enviar texto'}
                  </Text>
                  {submitting ? (
                    <ActivityIndicator size="small" color={colors.onPrimary} />
                  ) : (
                    <Feather name="send" size={16} color={colors.onPrimary} />
                  )}
                </TouchableOpacity>
              </View>
            ) : null}
            {submissionTypes.file ? (
              <FilePicker
                submitting={submitting}
                submitLabel={submitted ? 'Actualizar archivo' : 'Enviar archivo'}
                onSubmit={file => run(() => submitFile(file), submitted ? 'Archivo actualizado.' : 'Archivo enviado para calificación.')}
              />
            ) : null}
          </Card>
        ) : null}
      </ScrollView>
    </>
  );
}
