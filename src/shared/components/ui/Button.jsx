import { TouchableOpacity, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { colors } from '@/shared/theme/colors';

const BACKGROUNDS = {
  primary: colors.primary,
  danger: colors.danger,
  success: colors.success,
};

export default function Button({ children, onPress, color = 'primary', loading = false, ...props }) {
  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: BACKGROUNDS[color] || colors.primary }]}
      onPress={onPress}
      disabled={loading}
      activeOpacity={0.8}
      {...props}
    >
      {loading ? <ActivityIndicator color={colors.onPrimary} /> : <Text style={styles.text}>{children}</Text>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.onPrimary,
  },
});
