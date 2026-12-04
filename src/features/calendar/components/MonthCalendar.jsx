import { View, Text, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { cardStyle, useTheme } from '@/shared/theme/colors';
import { WEEKDAYS, dayKey, monthGrid, monthTitle } from '../utils';

/** Color del punto según el estado de la entrega. */
export function statusColor(colors, status) {
  if (status === 'entregada') return colors.success;
  if (status === 'vencida') return colors.danger;
  if (status === 'pendiente') return colors.warning;
  return colors.muted;
}

function DayCell({ date, activities, selected, today, onPress }) {
  const { colors } = useTheme();

  if (!date) return <View style={{ flex: 1, height: 48 }} />;

  return (
    <Pressable
      onPress={() => onPress(date)}
      style={{ flex: 1, height: 48, alignItems: 'center', justifyContent: 'center' }}
      accessibilityLabel={`${date.getDate()}, ${activities.length} entregas`}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 18,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: selected ? colors.primary : 'transparent',
          borderWidth: today && !selected ? 1.5 : 0,
          borderColor: colors.primary,
        }}
      >
        <Text style={{ color: selected ? colors.onPrimary : colors.ink, fontWeight: today || selected ? '700' : '400' }}>
          {date.getDate()}
        </Text>
      </View>

      <View style={{ flexDirection: 'row', height: 6, marginTop: 2 }}>
        {activities.slice(0, 3).map(activity => (
          <View
            key={activity.id}
            style={{ width: 5, height: 5, borderRadius: 3, marginHorizontal: 1, backgroundColor: statusColor(colors, activity.estado) }}
          />
        ))}
      </View>
    </Pressable>
  );
}

/**
 * Calendario mensual. Muestra un punto por cada entrega del día (máximo 3),
 * con el color de su estado: pendiente, entregada o vencida.
 */
export default function MonthCalendar({ month, activitiesByDay, selectedDate, onSelectDate, onChangeMonth }) {
  const { colors } = useTheme();
  const todayKey = dayKey(new Date());
  const selectedKey = selectedDate ? dayKey(selectedDate) : null;

  return (
    <View style={{ ...cardStyle(colors), padding: 12, marginBottom: 16 }}>
      <View className="flex-row items-center justify-between mb-2">
        <Pressable onPress={() => onChangeMonth(-1)} hitSlop={12} className="p-2" accessibilityLabel="Mes anterior">
          <Feather name="chevron-left" size={22} color={colors.ink} />
        </Pressable>
        <Text className="text-lg font-bold" style={{ color: colors.ink }}>{monthTitle(month)}</Text>
        <Pressable onPress={() => onChangeMonth(1)} hitSlop={12} className="p-2" accessibilityLabel="Mes siguiente">
          <Feather name="chevron-right" size={22} color={colors.ink} />
        </Pressable>
      </View>

      <View className="flex-row mb-1">
        {WEEKDAYS.map(day => (
          <Text key={day} className="flex-1 text-center text-xs font-semibold" style={{ color: colors.muted }}>
            {day}
          </Text>
        ))}
      </View>

      {monthGrid(month).map((week, index) => (
        <View key={index} className="flex-row">
          {week.map((date, i) => {
            const key = date ? dayKey(date) : `empty-${i}`;
            return (
              <DayCell
                key={key}
                date={date}
                activities={(date && activitiesByDay.get(key)) || []}
                selected={key === selectedKey}
                today={key === todayKey}
                onPress={onSelectDate}
              />
            );
          })}
        </View>
      ))}

      <View
        style={{
          flexDirection: 'row',
          alignSelf: 'stretch',
          marginTop: 12,
        }}
      >
        {[
          ['pendiente', 'Pendiente'],
          ['entregada', 'Entregada'],
          ['vencida', 'Vencida'],
        ].map(([status, label]) => (
          <View
            key={status}
            style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}
          >
            <View style={{ width: 8, height: 8, borderRadius: 4, marginRight: 6, backgroundColor: statusColor(colors, status) }} />
            <Text className="text-xs" style={{ color: colors.muted, flexShrink: 0 }}>{label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
