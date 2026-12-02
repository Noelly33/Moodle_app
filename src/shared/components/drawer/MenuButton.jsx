import { Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/shared/theme/colors';
import { useDrawer } from '@/shared/context/DrawerContext';

export default function MenuButton() {
  const { openDrawer } = useDrawer();
  const { colors } = useTheme();
  return (
    <Pressable onPress={openDrawer} hitSlop={12} style={{ marginLeft: 16 }}>
      <Ionicons name="menu" size={28} color={colors.headerText} />
    </Pressable>
  );
}
