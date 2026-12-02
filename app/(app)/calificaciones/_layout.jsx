import { Stack } from 'expo-router';
import MenuButton from '@/shared/components/drawer/MenuButton';
import { headerOptions, useTheme } from '@/shared/theme/colors';

export default function GradesLayout() {
  const { colors } = useTheme();

  return (
    <Stack screenOptions={{ ...headerOptions(colors), headerShown: true }}>
      <Stack.Screen name="index" options={{ headerTitle: 'Calificaciones', headerLeft: () => <MenuButton /> }} />
      <Stack.Screen name="[courseId]" options={{ headerTitle: 'Notas del curso' }} />
    </Stack>
  );
}
