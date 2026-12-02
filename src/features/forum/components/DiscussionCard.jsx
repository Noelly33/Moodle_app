import { View, Text, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { cardStyle, useTheme } from '@/shared/theme/colors';

export default function DiscussionCard({ title, author, date, replies = 0, lastReply, onPress, onReplyPress }) {
  const { colors } = useTheme();

  return (
    <TouchableOpacity
      onPress={onPress}
      style={{ ...cardStyle(colors), borderRadius: 16, padding: 16, marginBottom: 12 }}
      activeOpacity={0.7}
    >
      <Text className="text-base font-semibold mb-1" style={{ color: colors.ink }} numberOfLines={2}>
        {title}
      </Text>

      <View className="flex-row items-center mb-3">
        <Text className="text-sm font-medium" style={{ color: colors.primary }}>{author}</Text>
        <Text className="text-sm ml-1" style={{ color: colors.muted }}>· {date}</Text>
      </View>

      <View className="flex-row justify-between items-center">
        <TouchableOpacity
          onPress={e => {
            e.stopPropagation();
            onReplyPress?.();
          }}
          className="flex-row items-center"
        >
          <Feather name="message-circle" size={16} color={colors.primary} />
          <Text className="ml-2 text-sm font-medium" style={{ color: colors.primary }}>{replies} respuestas</Text>
        </TouchableOpacity>

        {lastReply && <Text className="text-xs" style={{ color: colors.muted }}>Última: {lastReply}</Text>}
      </View>
    </TouchableOpacity>
  );
}
