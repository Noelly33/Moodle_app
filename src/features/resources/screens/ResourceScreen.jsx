import { useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { MaterialIcons, Feather } from '@expo/vector-icons';
import Card from '@/shared/components/ui/Card';
import HtmlContent from '@/shared/components/ui/HtmlContent';
import { LoadingView, ErrorView, EmptyView, OfflineBanner } from '@/shared/components/ui/StateViews';
import { useTheme } from '@/shared/theme/colors';
import { formatFileSize } from '@/shared/utils/format';
import { useCourseResource } from '../hooks/useResources';
import { downloadAndOpen } from '../service';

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
  const [downloadingUrl, setDownloadingUrl] = useState(null);

  const title = resource?.name || resourceName || 'Recurso';
  const header = <Stack.Screen options={{ headerTitle: title }} />;

  if (loading && !resource) return <>{header}<LoadingView /></>;
  if (error) return <>{header}<ErrorView message={error} onRetry={reload} /></>;
  if (!resource) return <>{header}<EmptyView message="No se encontró el recurso" icon="file" /></>;

  const handleOpen = async file => {
    try {
      setDownloadingUrl(file.fileurl);
      await downloadAndOpen(file);
    } catch (err) {
      Alert.alert('Error', err.message || 'No se pudo abrir el archivo');
    } finally {
      setDownloadingUrl(null);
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
            const downloading = downloadingUrl === file.fileurl;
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

                <TouchableOpacity
                  onPress={() => handleOpen(file)}
                  disabled={Boolean(downloadingUrl)}
                  className="rounded-lg p-3 flex-row items-center justify-center"
                  style={{ backgroundColor: downloadingUrl ? colors.disabled : colors.primary }}
                >
                  {downloading ? (
                    <ActivityIndicator color={colors.onPrimary} size="small" />
                  ) : (
                    <Feather name="download" size={18} color={colors.onPrimary} />
                  )}
                  <Text className="font-medium ml-2" style={{ color: colors.onPrimary }}>
                    {downloading ? 'Descargando...' : 'Abrir archivo'}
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
