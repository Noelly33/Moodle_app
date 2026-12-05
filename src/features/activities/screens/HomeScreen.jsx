import { Pressable, View } from 'react-native';
import { useCallback, useRef } from 'react';
import { Stack, useFocusEffect } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import ActivityList from '../components/ActivityList';
import { useMyActivities } from '../hooks/useActivities';
import { useHomeDashboard } from '../hooks/useHomeDashboard';
import HomeDashboard from '../components/HomeDashboard';
import { openActivity } from '../navigation';
import { useTheme } from '@/shared/theme/colors';
import { LoadingView, ErrorView, OfflineBanner } from '@/shared/components/ui/StateViews';
import { routes } from '@/shared/navigation/routes';

export default function HomeScreen() {
  const { colors } = useTheme();
  const { activities, courses, offline, loading, error, reload } = useMyActivities();
  const dashboard = useHomeDashboard(courses);
  const firstFocus = useRef(true);

  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }
      void dashboard.reload();
    }, [dashboard.reload])
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <Stack.Screen
        options={{
          headerTitle: 'Mis actividades',
          headerRight: () => (
            <Pressable onPress={routes.search} accessibilityRole="button" accessibilityLabel="Buscar">
              <Feather name="search" size={22} color={colors.ink} />
            </Pressable>
          ),
        }}
      />
      <OfflineBanner visible={offline} />

      {loading && !activities.length ? (
        <LoadingView message="Cargando actividades..." />
      ) : error ? (
        <ErrorView message={error} onRetry={reload} />
      ) : (
        <ActivityList
          activities={activities}
          loading={loading}
          onRefresh={reload}
          onActivityPress={openActivity}
          ListHeaderComponent={
            <HomeDashboard
              activities={activities}
              summary={dashboard.data}
              loading={dashboard.loading}
              error={dashboard.error}
              offline={offline}
              onRetry={dashboard.reload}
            />
          }
        />
      )}
    </View>
  );
}
