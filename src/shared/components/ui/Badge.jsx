import { Text } from 'react-native';

const SIZES = {
  sm: 'text-xs',
  base: 'text-sm',
  lg: 'text-base',
};

// Colores de la paleta (tailwind.config.js). Se usan por significado, no por tono.
const COLORS = {
  primary: 'bg-primary-soft text-primary-dark',
  neutral: 'bg-subtle text-muted',
  danger: 'bg-danger-soft text-danger-dark',
  success: 'bg-success-soft text-success-dark',
  warning: 'bg-warning-soft text-warning-dark',
};

export default function Badge({ color = 'primary', size = 'base', children }) {
  return (
    <Text
      className={`${SIZES[size] || SIZES.base} ${COLORS[color] || COLORS.primary} font-semibold px-2.5 py-0.5 rounded-full text-center overflow-hidden`}
      numberOfLines={1}
    >
      {children}
    </Text>
  );
}
