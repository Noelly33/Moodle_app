import { Text } from 'react-native';
import { useTheme } from '@/shared/theme/colors';

const SIZES = { sm: 12, base: 14, lg: 16 };

/** Etiqueta redondeada. color: "primary" | "neutral" | "danger" | "success" | "warning". */
export default function Badge({ color = 'primary', size = 'base', children }) {
  const { colors } = useTheme();
  const tones = {
    primary: [colors.primarySoft, colors.primaryStrong],
    neutral: [colors.subtle, colors.muted],
    danger: [colors.dangerSoft, colors.dangerStrong],
    success: [colors.successSoft, colors.successStrong],
    warning: [colors.warningSoft, colors.warningStrong],
  };
  const [background, text] = tones[color] || tones.primary;

  return (
    <Text
      className="font-semibold px-2.5 py-0.5 rounded-full text-center overflow-hidden"
      style={{ fontSize: SIZES[size] || SIZES.base, backgroundColor: background, color: text }}
      numberOfLines={1}
    >
      {children}
    </Text>
  );
}
