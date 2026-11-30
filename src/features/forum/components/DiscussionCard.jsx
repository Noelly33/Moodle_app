import { View, Text, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";
import { colors } from '@/shared/theme/colors';

export default function DiscussionCard({
  title,
  author,
  date,
  replies = 0,
  lastReply,
  onPress,
  onReplyPress,
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="rounded-2xl p-4 mb-3 shadow-sm"
      style={{ 
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.line
      }}
      activeOpacity={0.7}
    >
      <Text 
        className="text-base font-semibold text-ink mb-1"
        numberOfLines={2}
      >
        {title}
      </Text>

      <View className="flex-row items-center mb-3">
        <Text className="text-sm font-medium text-primary">
          {author}
        </Text>
        <Text className="text-sm text-muted ml-1">
          · {date}
        </Text>
      </View>

      <View className="flex-row justify-between items-center">
        <TouchableOpacity 
          onPress={(e) => {
            e.stopPropagation();
            onReplyPress && onReplyPress();
          }}
          className="flex-row items-center"
        >
          <Feather name="message-circle" size={16} color={colors.primary} />
          <Text className="ml-2 text-sm text-primary font-medium">
            {replies} respuestas
          </Text>
        </TouchableOpacity>

        {lastReply && (
          <Text className="text-xs text-muted">
            Última: {lastReply}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
}
