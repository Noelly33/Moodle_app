import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useState } from 'react';
import * as DocumentPicker from 'expo-document-picker';
import Toast from 'react-native-toast-message';
import { formatFileSize } from '@/shared/utils/format';
import { useTheme } from '@/shared/theme/colors';

const ACCEPTED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

export default function FilePicker({ onSubmit, submitting = false, submitLabel = 'Enviar archivo' }) {
  const { colors } = useTheme();
  const [selectedFile, setSelectedFile] = useState(null);

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: ACCEPTED_TYPES, copyToCacheDirectory: true });
      if (!result.canceled && result.assets?.[0]) setSelectedFile(result.assets[0]);
    } catch (error) {
      Toast.show({ type: 'error', text1: 'Error', text2: 'No se pudo seleccionar el archivo.' });
    }
  };

  const handleSubmit = async () => {
    if (!selectedFile) return;
    const sent = await onSubmit?.(selectedFile);
    if (sent !== false) setSelectedFile(null);
  };

  return (
    <View>
      <Text className="text-sm font-medium mb-2" style={{ color: colors.ink }}>PDF, DOC o DOCX (máx. 10 MB)</Text>

      <TouchableOpacity
        onPress={pickDocument}
        disabled={submitting}
        className="rounded-lg p-3"
        style={{ borderWidth: 1, borderColor: colors.lineStrong, backgroundColor: colors.canvas }}
      >
        <View className="flex-row items-center">
          <View className="rounded px-3 py-2 mr-3" style={{ backgroundColor: colors.subtle }}>
            <Text className="text-sm font-medium" style={{ color: colors.ink }}>Elegir archivo</Text>
          </View>
          <Text className="text-sm flex-1" style={{ color: colors.muted }} numberOfLines={1}>
            {selectedFile ? selectedFile.name : 'Ningún archivo seleccionado'}
          </Text>
        </View>
      </TouchableOpacity>

      {selectedFile?.size ? (
        <Text className="text-xs mt-1" style={{ color: colors.muted }}>Tamaño: {formatFileSize(selectedFile.size)}</Text>
      ) : null}

      {selectedFile && (
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={submitting}
          className="rounded-lg p-3 items-center mt-3"
          style={{ backgroundColor: submitting ? colors.disabled : colors.primary }}
        >
          {submitting ? (
            <ActivityIndicator color={colors.onPrimary} />
          ) : (
            <Text className="font-semibold text-sm" style={{ color: colors.onPrimary }}>{submitLabel}</Text>
          )}
        </TouchableOpacity>
      )}
    </View>
  );
}
