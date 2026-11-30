import { View, Text, TextInput, Pressable } from 'react-native';
import { stripHtml } from '@/shared/utils/html';
import { useTheme } from '@/shared/theme/colors';

export default function PostItem({ post, depth = 0, canReply, replyToId, onSelectReply, message, onChangeMessage, onSend, sending }) {
  const { colors } = useTheme();
  const isRoot = !post.parentid;
  const isReplying = replyToId === post.id;

  return (
    <View>
      <View
        className="mb-3 p-3 rounded-lg"
        style={{
          marginLeft: depth * 16,
          borderWidth: isRoot ? 2 : 1,
          borderColor: isRoot ? colors.primary : colors.line,
          backgroundColor: colors.surface,
        }}
      >
        <Text className="font-semibold" style={{ color: colors.ink }}>{post.author?.fullname ?? 'Usuario'}</Text>
        <Text className="text-xs mb-1" style={{ color: colors.muted }}>
          {new Date(post.timecreated * 1000).toLocaleString('es-ES')}
        </Text>
        <Text style={{ color: colors.ink }}>{stripHtml(post.message)}</Text>

        {canReply && !isReplying && (
          <Pressable onPress={() => onSelectReply(post.id)}>
            <Text className="text-xs mt-2 font-semibold" style={{ color: colors.primary }}>Responder</Text>
          </Pressable>
        )}

        {isReplying && (
          <View className="mt-3 rounded-lg p-3" style={{ backgroundColor: colors.subtle }}>
            <TextInput
              placeholder="Escribe tu respuesta..."
              placeholderTextColor={colors.muted}
              value={message}
              onChangeText={onChangeMessage}
              multiline
              editable={!sending}
              className="rounded-lg px-3 py-2 mb-3"
              style={{ borderWidth: 1, borderColor: colors.lineStrong, backgroundColor: colors.surface, color: colors.ink }}
            />
            <View className="flex-row justify-end gap-2">
              <Pressable
                onPress={() => onSelectReply(null)}
                className="px-4 py-2 rounded-lg"
                style={{ backgroundColor: colors.lineStrong }}
              >
                <Text style={{ color: colors.ink }}>Cancelar</Text>
              </Pressable>
              <Pressable
                onPress={() => onSend(post.id)}
                disabled={sending}
                className="px-4 py-2 rounded-lg"
                style={{ backgroundColor: sending ? colors.disabled : colors.primary }}
              >
                <Text className="font-semibold" style={{ color: colors.onPrimary }}>{sending ? 'Publicando...' : 'Publicar'}</Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>

      {post.children.map(child => (
        <PostItem
          key={child.id}
          post={child}
          depth={depth + 1}
          canReply={canReply}
          replyToId={replyToId}
          onSelectReply={onSelectReply}
          message={message}
          onChangeMessage={onChangeMessage}
          onSend={onSend}
          sending={sending}
        />
      ))}
    </View>
  );
}
