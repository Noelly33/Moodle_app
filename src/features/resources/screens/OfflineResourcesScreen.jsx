import { useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import Card from '@/shared/components/ui/Card';
import { EmptyView, ErrorView, LoadingView } from '@/shared/components/ui/StateViews';
import { useAsync } from '@/shared/hooks/useAsync';
import { useTheme } from '@/shared/theme/colors';
import { formatDateTime, formatFileSize } from '@/shared/utils/format';
import { getDownloadedResources, openDownloadedResource, removeDownloadedResource } from '../service';

export default function OfflineResourcesScreen() {
  const { colors } = useTheme();
  const { data: files, loading, error, reload } = useAsync(getDownloadedResources, []);
  const [busyUrl, setBusyUrl] = useState(null);
  const [confirmUrl, setConfirmUrl] = useState(null);
  const totalSize = (files ?? []).reduce((total, file) => total + file.size, 0);

  const handleOpen = async file => {
    try {
      setBusyUrl(file.fileUrl);
      if (!file.available) throw new Error('El archivo local no está disponible. Elimina esta copia y vuelve a descargarla.');
      await openDownloadedResource({ filename: file.filename, mimetype: file.mimetype }, file.localUri);
    } catch (openError) {
      Toast.show({ type: 'error', text1: 'No se pudo abrir', text2: openError.message });
    } finally {
      setBusyUrl(null);
    }
  };

  const handleRemove = async file => {
    try {
      setBusyUrl(file.fileUrl);
      await removeDownloadedResource(file.fileUrl, file.localUri);
      setConfirmUrl(null);
      Toast.show({ type: 'success', text1: 'Copia eliminada' });
      await reload();
    } catch (removeError) {
      Toast.show({ type: 'error', text1: 'No se pudo eliminar', text2: removeError.message });
    } finally {
      setBusyUrl(null);
    }
  };

  if (loading && !files) return <><Stack.Screen options={{ title: 'Recursos sin conexión' }} /><LoadingView /></>;
  if (error && !files) return <><Stack.Screen options={{ title: 'Recursos sin conexión' }} /><ErrorView message={error} onRetry={reload} /></>;

  return (
    <>
      <Stack.Screen options={{ title: 'Recursos sin conexión' }} />
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.canvas }}
        contentContainerStyle={{ padding: 16, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} />}
      >
        <Card title="Almacenamiento usado" icon="hard-drive">
          <Text className="text-2xl font-bold" style={{ color: colors.primary }}>{formatFileSize(totalSize)}</Text>
          <Text className="text-sm mt-1" style={{ color: colors.muted }}>
            {files?.length ?? 0} archivo{files?.length === 1 ? '' : 's'} guardado{files?.length === 1 ? '' : 's'}
          </Text>
        </Card>

        {files?.length ? files.map(file => (
          <Card key={file.fileUrl}>
            <View className="flex-row items-start">
              <Feather name="file" size={22} color={colors.primary} />
              <View className="flex-1 ml-3">
                <Text className="font-semibold" style={{ color: colors.ink }} numberOfLines={2}>{file.filename}</Text>
                <Text className="text-xs mt-1" style={{ color: colors.muted }}>
                  {file.courseName || `Curso ${file.courseId}`} · {file.resourceName || `Recurso ${file.resourceId}`}
                </Text>
                <Text className="text-xs mt-1" style={{ color: colors.muted }}>
                  {formatFileSize(file.size)} · Guardado {formatDateTime(file.downloadedAt)}
                </Text>
                {!file.available ? (
                  <Text className="text-xs mt-2 font-semibold" style={{ color: colors.danger }}>Archivo local no encontrado</Text>
                ) : file.isOutdated ? (
                  <Text className="text-xs mt-2 font-semibold" style={{ color: colors.warningStrong }}>
                    Hay una versión más reciente disponible al actualizar el recurso.
                  </Text>
                ) : null}
              </View>
            </View>
            <View className="flex-row mt-3" style={{ gap: 8 }}>
              <Pressable
                onPress={() => handleOpen(file)}
                disabled={Boolean(busyUrl) || !file.available}
                className="flex-1 rounded-lg p-3 flex-row justify-center items-center"
                style={{ backgroundColor: !file.available ? colors.disabled : colors.primary }}
              >
                {busyUrl === file.fileUrl ? <ActivityIndicator size="small" color={colors.onPrimary} /> : <Feather name="external-link" size={16} color={colors.onPrimary} />}
                <Text className="font-semibold ml-2" style={{ color: colors.onPrimary }}>Abrir</Text>
              </Pressable>
              <Pressable
                onPress={() => confirmUrl === file.fileUrl ? handleRemove(file) : setConfirmUrl(file.fileUrl)}
                disabled={Boolean(busyUrl)}
                className="flex-1 rounded-lg p-3 flex-row justify-center items-center"
                style={{ backgroundColor: confirmUrl === file.fileUrl ? colors.danger : colors.subtle }}
              >
                <Feather name={confirmUrl === file.fileUrl ? 'check' : 'trash-2'} size={16} color={confirmUrl === file.fileUrl ? colors.onPrimary : colors.danger} />
                <Text className="font-semibold ml-2" style={{ color: confirmUrl === file.fileUrl ? colors.onPrimary : colors.danger }}>
                  {confirmUrl === file.fileUrl ? 'Confirmar eliminación' : 'Eliminar'}
                </Text>
              </Pressable>
            </View>
            {confirmUrl === file.fileUrl ? (
              <Pressable onPress={() => setConfirmUrl(null)} className="mt-2">
                <Text className="text-center text-sm" style={{ color: colors.muted }}>Cancelar</Text>
              </Pressable>
            ) : null}
          </Card>
        )) : (
          <EmptyView message="Todavía no guardaste archivos para consultar sin conexión." icon="download" />
        )}
      </ScrollView>
    </>
  );
}
