import { Redirect, Stack } from 'expo-router';
import { useAuth } from '@/features/auth/context/AuthProvider';
import DrawerModal from '@/shared/components/drawer/DrawerModal';
import MenuButton from '@/shared/components/drawer/MenuButton';
import { headerOptions, useTheme } from '@/shared/theme/colors';

export default function AppLayout() {
  const { token } = useAuth();
  const { colors } = useTheme();

  if (!token) return <Redirect href="/(auth)/login" />;

  return (
    <>
      <Stack screenOptions={{ ...headerOptions(colors), headerShown: true, headerLeft: () => <MenuButton /> }}>
        <Stack.Screen name="index" options={{ title: 'Mis actividades' }} />
        <Stack.Screen name="calendario" options={{ title: 'Calendario' }} />
        <Stack.Screen name="buscar" options={{ title: 'Buscar' }} />
        <Stack.Screen name="descargas" options={{ title: 'Recursos sin conexión' }} />
        <Stack.Screen name="perfil" options={{ title: 'Perfil' }} />
        <Stack.Screen name="cursos" options={{ headerShown: false }} />
        <Stack.Screen name="calificaciones" options={{ headerShown: false }} />
      </Stack>
      <DrawerModal />
    </>
  );
}
