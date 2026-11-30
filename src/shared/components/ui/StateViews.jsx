import { View, Text, ActivityIndicator, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors } from '@/shared/theme/colors';

export function LoadingView({ message }) {
  return (
    <View className="flex-1 justify-center items-center p-6">
      <ActivityIndicator size="large" color={colors.primary} />
      {message ? <Text className="text-muted mt-3">{message}</Text> : null}
    </View>
  );
}

export function ErrorView({ message, onRetry }) {
  return (
    <View className="flex-1 justify-center items-center p-6">
      <Feather name="alert-circle" size={40} color={colors.danger} />
      <Text className="text-danger text-center mt-3">{message || 'Ocurrió un error'}</Text>
      {onRetry ? (
        <Pressable onPress={onRetry} className="mt-4 px-4 py-2 rounded-lg bg-primary">
          <Text className="text-on-primary font-semibold">Reintentar</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Lista vacía. */
export function EmptyView({ message = 'No hay elementos para mostrar', icon = 'inbox' }) {
  return (
    <View className="flex-1 justify-center items-center p-6">
      <Feather name={icon} size={40} color={colors.muted} />
      <Text className="text-muted text-center mt-3">{message}</Text>
    </View>
  );
}

/** Aviso de que se muestran datos guardados porque no hay conexión. */
export function OfflineBanner({ visible = true }) {
  if (!visible) return null;
  return (
    <View
      className="flex-row items-center justify-center mx-4 mt-4 p-3 rounded-lg"
      style={{ backgroundColor: colors.warningSoft }}
    >
      <Feather name="wifi-off" size={16} color={colors.warningDark} />
      <Text className="ml-2 font-semibold" style={{ color: colors.warningDark }}>
        Sin conexión – mostrando datos guardados
      </Text>
    </View>
  );
}
