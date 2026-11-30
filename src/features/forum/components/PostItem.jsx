import { View, Text, TextInput, Pressable } from 'react-native';
import { stripHtml } from '@/shared/utils/html';
import { colors } from '@/shared/theme/colors';

export default function PostItem({ post, depth = 0, canReply, replyToId, onSelectReply, message, onChangeMessage, onSend, sending }) {
  const isRoot = !post.parentid;
  const isReplying = replyToId === post.id;

  return (
    <View>
      <View
        style={{ marginLeft: depth * 16, borderWidth: isRoot ? 2 : 1, borderColor: isRoot ? colors.primary : colors.line }}
        className="mb-3 p-3 rounded-lg bg-surface"
      >
        <Text className="font-semibold text-ink">{post.author?.fullname ?? 'Usuario'}</Text>
        <Text className="text-xs text-muted mb-1">{new Date(post.timecreated * 1000).toLocaleString('es-ES')}</Text>
        <Text className="text-ink">{stripHtml(post.message)}</Text>

        {canReply && !isReplying && (
          <Pressable onPress={() => onSelectReply(post.id)}>
            <Text className="text-primary text-xs mt-2 font-semibold">Responder</Text>
          </Pressable>
        )}

        {isReplying && (
          <View className="mt-3 bg-subtle rounded-lg p-3">
            <TextInput
              placeholder="Escribe tu respuesta..."
              value={message}
              onChangeText={onChangeMessage}
              multiline
              editable={!sending}
              className="border border-line-strong rounded-lg px-3 py-2 bg-surface mb-3"
            />
            <View className="flex-row justify-end gap-2">
              <Pressable onPress={() => onSelectReply(null)} className="px-4 py-2 bg-line-strong rounded-lg">
                <Text className="text-ink">Cancelar</Text>
              </Pressable>
              <Pressable
                onPress={() => onSend(post.id)}
                disabled={sending}
                className={`px-4 py-2 rounded-lg ${sending ? 'bg-disabled' : 'bg-primary'}`}
              >
                <Text className="text-on-primary font-semibold">{sending ? 'Publicando...' : 'Publicar'}</Text>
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
