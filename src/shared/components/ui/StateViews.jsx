import { View, Text, ActivityIndicator, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@/shared/theme/colors';

export function LoadingView({ message }) {
  const { colors } = useTheme();
  return (
    <View className="flex-1 justify-center items-center p-6">
      <ActivityIndicator size="large" color={colors.primary} />
      {message ? <Text className="mt-3" style={{ color: colors.muted }}>{message}</Text> : null}
    </View>
  );
}

export function ErrorView({ message, onRetry }) {
  const { colors } = useTheme();
  return (
    <View className="flex-1 justify-center items-center p-6">
      <Feather name="alert-circle" size={40} color={colors.danger} />
      <Text className="text-center mt-3" style={{ color: colors.danger }}>{message || 'Ocurrió un error'}</Text>
      {onRetry ? (
        <Pressable onPress={onRetry} className="mt-4 px-4 py-2 rounded-lg" style={{ backgroundColor: colors.primary }}>
          <Text className="font-semibold" style={{ color: colors.onPrimary }}>Reintentar</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Lista vacía. */
export function EmptyView({ message = 'No hay elementos para mostrar', icon = 'inbox' }) {
  const { colors } = useTheme();
  return (
    <View className="flex-1 justify-center items-center p-6">
      <Feather name={icon} size={40} color={colors.muted} />
      <Text className="text-center mt-3" style={{ color: colors.muted }}>{message}</Text>
    </View>
  );
}

/** Aviso de que se muestran datos guardados porque no hay conexión. */
export function OfflineBanner({ visible = true }) {
  const { colors } = useTheme();
  if (!visible) return null;
  return (
    <View
      className="flex-row items-center justify-center mx-4 mt-4 p-3 rounded-lg"
      style={{ backgroundColor: colors.warningSoft }}
    >
      <Feather name="wifi-off" size={16} color={colors.warningStrong} />
      <Text className="ml-2 font-semibold" style={{ color: colors.warningStrong }}>
        Sin conexión – mostrando datos guardados
      </Text>
    </View>
  );
}
