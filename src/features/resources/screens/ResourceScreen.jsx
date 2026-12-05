import { useEffect, useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { MaterialIcons, Feather } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import Card from '@/shared/components/ui/Card';
import HtmlContent from '@/shared/components/ui/HtmlContent';
import { LoadingView, ErrorView, EmptyView, OfflineBanner } from '@/shared/components/ui/StateViews';
import { useTheme } from '@/shared/theme/colors';
import { formatDateTime, formatFileSize } from '@/shared/utils/format';
import { useCourseResource } from '../hooks/useResources';
import {
  downloadAndOpen,
  getOfflineResourceFile,
  openDownloadedResource,
  saveResourceForOffline,
} from '../service';

function FileIcon({ mimetype }) {
  const { colors } = useTheme();
  if (mimetype?.includes('pdf')) return <MaterialIcons name="picture-as-pdf" size={40} color={colors.danger} />;
  if (mimetype?.startsWith('image/')) return <Feather name="image" size={40} color={colors.primary} />;
  return <Feather name="file" size={40} color={colors.muted} />;
}

export default function ResourceScreen() {
  const { colors } = useTheme();
  const { courseId, resourceId, resourceName } = useLocalSearchParams();
  const { resource, offline, loading, error, reload } = useCourseResource(Number(courseId), Number(resourceId));
  const [offlineFiles, setOfflineFiles] = useState({});
  const [busyUrl, setBusyUrl] = useState(null);

  useEffect(() => {
    let active = true;
    if (!resource) return undefined;

    Promise.all(resource.files.map(async file => [file.fileurl, await getOfflineResourceFile(file)]))
      .then(entries => {
        if (active) setOfflineFiles(Object.fromEntries(entries.filter(([, saved]) => saved)));
      })
      .catch(error => console.warn('No se pudo consultar los recursos guardados:', error));

    return () => {
      active = false;
    };
  }, [resource]);

  const title = resource?.name || resourceName || 'Recurso';
  const header = <Stack.Screen options={{ headerTitle: title }} />;

  if (loading && !resource) return <>{header}<LoadingView /></>;
  if (error) return <>{header}<ErrorView message={error} onRetry={reload} /></>;
  if (!resource) return <>{header}<EmptyView message="No se encontró el recurso" icon="file" /></>;

  const handleOpen = async file => {
    try {
      setBusyUrl(file.fileurl);
      const saved = offlineFiles[file.fileurl] ?? await getOfflineResourceFile(file);
      if (saved) setOfflineFiles(current => ({ ...current, [file.fileurl]: saved }));
      if (saved) await openDownloadedResource(file, saved.localUri);
      else await downloadAndOpen(file);
    } catch (err) {
      Toast.show({ type: 'error', text1: 'No se pudo abrir', text2: err.message || 'Intenta nuevamente.' });
    } finally {
      setBusyUrl(null);
    }
  };

  const handleSaveOffline = async file => {
    try {
      setBusyUrl(file.fileurl);
      const saved = await saveResourceForOffline(file, Number(courseId), Number(resourceId));
      setOfflineFiles(current => ({ ...current, [file.fileurl]: saved }));
      Toast.show({ type: 'success', text1: 'Recurso guardado', text2: 'Ya está disponible sin conexión.' });
    } catch (err) {
      Toast.show({ type: 'error', text1: 'No se pudo guardar', text2: err.message || 'Intenta nuevamente.' });
    } finally {
      setBusyUrl(null);
    }
  };

  return (
    <>
      {header}
      <ScrollView style={{ flex: 1, backgroundColor: colors.canvas }} contentContainerStyle={{ padding: 16 }}>
        <OfflineBanner visible={offline} />

        <Card>
          <Text className="text-lg font-bold" style={{ color: colors.ink }}>{title}</Text>
          {resource.section?.name ? (
            <View className="flex-row items-center mt-2">
              <Feather name="folder" size={16} color={colors.muted} />
              <Text className="ml-2" style={{ color: colors.muted }}>{resource.section.name}</Text>
            </View>
          ) : null}
          {resource.description ? (
            <View className="mt-3">
              <HtmlContent html={resource.description} />
            </View>
          ) : null}
        </Card>

        <Card title={`Archivos (${resource.files.length})`}>
          {resource.files.map((file, index) => {
            const busy = busyUrl === file.fileurl;
            const saved = offlineFiles[file.fileurl];
            return (
              <View
                key={file.fileurl}
                className={index > 0 ? 'pt-3 mt-3' : 'pt-1'}
                style={index > 0 ? { borderTopWidth: 1, borderTopColor: colors.line } : undefined}
              >
                <View className="flex-row items-start mb-3">
                  <FileIcon mimetype={file.mimetype} />
                  <View className="flex-1 ml-3">
                    <Text className="font-medium text-base" style={{ color: colors.ink }} numberOfLines={2}>{file.filename}</Text>
                    <Text className="text-sm mt-1" style={{ color: colors.muted }}>{formatFileSize(file.filesize)}</Text>
                  </View>
                </View>

                {saved ? (
                  <Text className="text-xs mb-2" style={{ color: saved.isOutdated ? colors.warningStrong : colors.successStrong }}>
                    {saved.isOutdated ? 'Copia guardada desactualizada' : 'Disponible sin conexión'}
                    {' · Guardado '}
                    {formatDateTime(saved.downloadedAt)}
                  </Text>
                ) : null}

                <TouchableOpacity
                  onPress={() => handleOpen(file)}
                  disabled={Boolean(busyUrl)}
                  className="rounded-lg p-3 flex-row items-center justify-center"
                  style={{ backgroundColor: busy ? colors.disabled : colors.primary }}
                >
                  {busy ? (
                    <ActivityIndicator color={colors.onPrimary} size="small" />
                  ) : (
                    <Feather name={saved ? 'file' : 'download'} size={18} color={colors.onPrimary} />
                  )}
                  <Text className="font-medium ml-2" style={{ color: colors.onPrimary }}>
                    {busy ? 'Procesando...' : saved ? 'Abrir archivo guardado' : 'Abrir archivo'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => handleSaveOffline(file)}
                  disabled={Boolean(busyUrl)}
                  className="rounded-lg p-3 flex-row items-center justify-center mt-2"
                  style={{ backgroundColor: colors.subtle }}
                >
                  <Feather name={saved?.isOutdated ? 'refresh-cw' : 'download'} size={18} color={colors.primary} />
                  <Text className="font-medium ml-2" style={{ color: colors.primary }}>
                    {saved ? 'Actualizar copia guardada' : 'Guardar sin conexión'}
                  </Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </Card>
      </ScrollView>
    </>
  );
}
