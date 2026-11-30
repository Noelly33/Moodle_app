import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Toast from 'react-native-toast-message';
import { AuthProvider, useAuth } from '@/features/auth/context/AuthProvider';
import { configureGoogleSignIn } from '@/features/auth/google';
import { configureNotifications } from '@/features/notifications/push';
import { usePushListeners, useRegisterPushToken } from '@/features/notifications/hooks/usePushNotifications';
import { DrawerProvider } from '@/shared/context/DrawerContext';
import { ThemeProvider, useTheme } from '@/shared/theme/ThemeProvider';
import { initDatabase } from '@/core/db/schema';

configureGoogleSignIn();
configureNotifications();

function AppShell() {
  const { token, loading } = useAuth();
  const { colors } = useTheme();
  usePushListeners();
  useRegisterPushToken(token);

  useEffect(() => {
    initDatabase().catch(err => console.error('Error inicializando la base local', err));
  }, []);

  if (loading) return null;
  return (
    <>
      {/* El encabezado es oscuro en ambos modos (azul en claro, pizarra en oscuro): íconos claros. */}
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.canvas } }} />
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <DrawerProvider>
          <AppShell />
          <Toast />
        </DrawerProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
