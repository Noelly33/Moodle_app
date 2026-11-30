import { useMemo, useState } from 'react';
import { ScrollView, Text, RefreshControl } from 'react-native';
import ActivityCard from '@/shared/components/ui/ActivityCard';
import { LoadingView, ErrorView, OfflineBanner } from '@/shared/components/ui/StateViews';
import { useTheme } from '@/shared/theme/colors';
import { useMyActivities } from '@/features/activities/hooks/useActivities';
import { openActivity } from '@/features/activities/navigation';
import MonthCalendar from '../components/MonthCalendar';
import { addMonths, dayKey, groupByDay, startOfMonth } from '../utils';

/** Calendario de entregas: tareas y foros con fecha, de todos los cursos. */
export default function CalendarScreen() {
  const { colors } = useTheme();
  const { activities, offline, loading, error, reload } = useMyActivities();
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selectedDate, setSelectedDate] = useState(() => new Date());

  const activitiesByDay = useMemo(() => groupByDay(activities), [activities]);
  const dayActivities = activitiesByDay.get(dayKey(selectedDate)) ?? [];

  if (loading && !activities.length) return <LoadingView message="Cargando entregas..." />;
  if (error && !activities.length) return <ErrorView message={error} onRetry={reload} />;

  const changeMonth = amount => setMonth(current => addMonths(current, amount));

  const selectDate = date => {
    setSelectedDate(date);
    if (date.getMonth() !== month.getMonth()) setMonth(startOfMonth(date));
  };

  const dayTitle = selectedDate.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.canvas }}
      contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} />}
    >
      <OfflineBanner visible={offline} />

      <MonthCalendar
        month={month}
        activitiesByDay={activitiesByDay}
        selectedDate={selectedDate}
        onSelectDate={selectDate}
        onChangeMonth={changeMonth}
      />

      <Text className="text-base font-bold mb-3" style={{ color: colors.ink }}>
        Entregas del {dayTitle}
      </Text>

      {dayActivities.length ? (
        dayActivities.map(activity => (
          <ActivityCard key={activity.id} data={activity} onPress={() => openActivity(activity)} />
        ))
      ) : (
        <Text className="text-center py-6" style={{ color: colors.muted }}>No hay entregas este día.</Text>
      )}
    </ScrollView>
  );
}
