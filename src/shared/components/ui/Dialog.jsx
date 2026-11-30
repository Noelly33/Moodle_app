import { View, Text, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/shared/theme/colors';

export default function Dialog({ type = 'error', message, onClose }) {
  const { colors } = useTheme();
  const isError = type === 'error';
  const tone = isError
    ? { bg: colors.dangerSoft, icon: colors.danger, text: colors.dangerStrong }
    : { bg: colors.successSoft, icon: colors.success, text: colors.successStrong };

  return (
    <View className="flex-row items-start gap-2 p-3 rounded-lg mb-3" style={{ backgroundColor: tone.bg }}>
      <Ionicons name={isError ? 'alert-circle' : 'checkmark-circle'} size={22} color={tone.icon} />

      <Text className="flex-1 text-sm" style={{ color: tone.text }}>
        {message}
      </Text>

      {onClose && (
        <Pressable onPress={onClose}>
          <Ionicons name="close" size={18} color={tone.icon} />
        </Pressable>
      )}
    </View>
  );
}
