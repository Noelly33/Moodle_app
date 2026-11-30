import { View } from 'react-native';
import { Stack } from 'expo-router';
import ActivityList from '../components/ActivityList';
import { useMyActivities } from '../hooks/useActivities';
import { openActivity } from '../navigation';
import { useTheme } from '@/shared/theme/colors';
import { LoadingView, ErrorView, OfflineBanner } from '@/shared/components/ui/StateViews';

export default function HomeScreen() {
  const { colors } = useTheme();
  const { activities, offline, loading, error, reload } = useMyActivities();

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvas }}>
      <Stack.Screen options={{ headerTitle: 'Mis actividades' }} />
      <OfflineBanner visible={offline} />

      {loading && !activities.length ? (
        <LoadingView message="Cargando actividades..." />
      ) : error ? (
        <ErrorView message={error} onRetry={reload} />
      ) : (
        <ActivityList activities={activities} loading={loading} onRefresh={reload} onActivityPress={openActivity} />
      )}
    </View>
  );
}
