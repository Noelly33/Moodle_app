import { View, Text, ActivityIndicator, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@/shared/theme/colors';

export function LoadingView({ message }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        backgroundColor: colors.canvas,
      }}
    >
      <View
        style={{
          width: '100%',
          maxWidth: 340,
          alignItems: 'center',
          paddingHorizontal: 24,
          paddingVertical: 28,
          borderRadius: 20,
          borderWidth: 1,
          borderColor: colors.line,
          backgroundColor: colors.surface,
        }}
      >
        <View
          style={{
            width: 64,
            height: 64,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 18,
            borderRadius: 32,
            backgroundColor: colors.primarySoft,
          }}
        >
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
        <Text style={{ color: colors.ink, fontSize: 17, fontWeight: '700', textAlign: 'center' }}>
          {message || 'Cargando...'}
        </Text>
        <Text style={{ marginTop: 8, color: colors.muted, fontSize: 14, textAlign: 'center' }}>
          Espera un momento mientras preparamos la información.
        </Text>
      </View>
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
