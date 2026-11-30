import { View, Text, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { useState } from 'react';
import { Feather } from '@expo/vector-icons';
import HtmlContent from '@/shared/components/ui/HtmlContent';
import Badge from '@/shared/components/ui/Badge';
import Card from '@/shared/components/ui/Card';
import { LoadingView, ErrorView } from '@/shared/components/ui/StateViews';
import { useTheme } from '@/shared/theme/colors';
import { formatDateTime, formatFileSize, isPast } from '@/shared/utils/format';
import FilePicker from '../components/FilePicker';
import { useAssignment } from '../hooks/useAssignment';

const STATUS_LABELS = {
  new: { text: 'Sin entregar', color: 'warning' },
  draft: { text: 'Borrador', color: 'neutral' },
  submitted: { text: 'Entregada', color: 'success' },
};

export default function AssignmentScreen() {
  const { colors } = useTheme();
  const { courseId, assignId, assignName } = useLocalSearchParams();
  const { assignment, loading, error, reload, submitting, submitText, submitFile } = useAssignment(
    Number(courseId),
    Number(assignId)
  );
  const [onlineText, setOnlineText] = useState('');

  const header = <Stack.Screen options={{ headerTitle: assignment?.name || assignName || 'Tarea' }} />;

  if (loading && !assignment) return <>{header}<LoadingView /></>;
  if (error && !assignment) return <>{header}<ErrorView message={error} onRetry={reload} /></>;

  const { submission, submissionTypes, feedback } = assignment;
  const status = STATUS_LABELS[submission.status] || STATUS_LABELS.new;
  const closed = isPast(assignment.cutoffdate);
  const canSubmit = submission.canEdit && !closed;

  const run = async (action, successMessage) => {
    try {
      await action();
      Alert.alert('Listo', successMessage);
      return true;
    } catch (err) {
      Alert.alert('Error', err.message);
      return false;
    }
  };

  const handleTextSubmit = async () => {
    if (await run(() => submitText(onlineText), 'Tu respuesta fue enviada.')) setOnlineText('');
  };

  return (
    <>
      {header}
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.canvas }}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} />}
      >
        <Card title="Descripción">
          {assignment.intro ? (
            <HtmlContent html={assignment.intro} />
          ) : (
            <Text style={{ color: colors.muted }}>Sin descripción</Text>
          )}
        </Card>

        <Card title="Fechas" icon="calendar">
          <Text style={{ color: colors.ink }}>Entrega: {formatDateTime(assignment.duedate)}</Text>
          {assignment.cutoffdate ? (
            <Text className="mt-1" style={{ color: colors.ink }}>Cierre: {formatDateTime(assignment.cutoffdate)}</Text>
          ) : null}
          {closed ? (
            <Text className="mt-2 font-semibold" style={{ color: colors.danger }}>La tarea ya no acepta entregas.</Text>
          ) : null}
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
        </Card>

        {feedback ? (
          <Card title="Calificación" icon="award">
            <Text className="text-2xl font-bold" style={{ color: colors.ink }}>{feedback.grade || 'Sin nota'}</Text>
            {feedback.comments ? (
              <View className="mt-3">
                <Text className="font-semibold mb-1" style={{ color: colors.ink }}>Comentarios del docente</Text>
                <HtmlContent html={feedback.comments} />
              </View>
            ) : null}
          </Card>
        ) : null}

        {canSubmit && submissionTypes.onlineText ? (
          <Card title="Texto en línea" icon="edit-3">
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
              <Text className="font-bold mr-2" style={{ color: colors.onPrimary }}>Enviar texto</Text>
              {submitting ? (
                <ActivityIndicator size="small" color={colors.onPrimary} />
              ) : (
                <Feather name="send" size={16} color={colors.onPrimary} />
              )}
            </TouchableOpacity>
          </Card>
        ) : null}

        {canSubmit && submissionTypes.file ? (
          <Card title="Archivo adjunto" icon="paperclip">
            <FilePicker
              submitting={submitting}
              onSubmit={file => run(() => submitFile(file), 'Archivo enviado para calificación.')}
            />
          </Card>
        ) : null}
      </ScrollView>
    </>
  );
}
