import { View, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { cardStyle, useTheme } from '@/shared/theme/colors';

/** Tarjeta con el fondo y borde del tema, opcionalmente con título e ícono (Feather). */
export default function Card({ title, icon, right, children, style }) {
  const { colors } = useTheme();

  return (
    <View style={[{ ...cardStyle(colors), padding: 16, marginBottom: 16 }, style]}>
      {title ? (
        <View className="flex-row items-center mb-3">
          {icon ? <Feather name={icon} size={18} color={colors.ink} style={{ marginRight: 8 }} /> : null}
          <Text className="text-lg font-bold flex-1" style={{ color: colors.ink }}>{title}</Text>
          {right}
        </View>
      ) : null}
      {children}
    </View>
  );
}
