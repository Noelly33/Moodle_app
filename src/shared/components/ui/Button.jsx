import { TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { useTheme } from '@/shared/theme/colors';

/** Botón principal. color: "primary" | "danger" | "success". */
export default function Button({ children, onPress, color = 'primary', loading = false, disabled = false, style, ...props }) {
  const { colors } = useTheme();
  const background = disabled ? colors.disabled : colors[color] || colors.primary;

  return (
    <TouchableOpacity
      style={[
        {
          paddingVertical: 12,
          paddingHorizontal: 24,
          borderRadius: 8,
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 48,
          backgroundColor: background,
        },
        style,
      ]}
      onPress={onPress}
      disabled={loading || disabled}
      activeOpacity={0.8}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={colors.onPrimary} />
      ) : (
        <Text style={{ fontSize: 16, fontWeight: '600', color: colors.onPrimary }}>{children}</Text>
      )}
    </TouchableOpacity>
  );
}
