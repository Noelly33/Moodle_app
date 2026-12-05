import { FlatList, RefreshControl, Text, View } from 'react-native';
import { useCallback, useRef } from 'react';
import { Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import DiscussionCard from '../components/DiscussionCard';
import { useForumDiscussions } from '../hooks/useForum';
import { routes } from '@/shared/navigation/routes';
import HtmlContent from '@/shared/components/ui/HtmlContent';
import { LoadingView, ErrorView, EmptyView } from '@/shared/components/ui/StateViews';
import { cardStyle, useTheme } from '@/shared/theme/colors';
import { formatDate, formatDateTime } from '@/shared/utils/format';

export default function ForumScreen() {
  const { colors } = useTheme();
  const { courseId, forumId, forumName } = useLocalSearchParams();
  const { forum, discussions, closed, loading, error, reload } = useForumDiscussions(Number(courseId), Number(forumId));
  const firstFocus = useRef(true);

  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }

      reload();
    }, [reload])
  );

  const header = <Stack.Screen options={{ headerTitle: forum?.name || forumName || 'Foro' }} />;

  if (loading && !discussions.length) return <>{header}<LoadingView /></>;
  if (error) return <>{header}<ErrorView message={error} onRetry={reload} /></>;

  const openDiscussion = item => routes.discussion(courseId, forumId, item.discussion, item.subject);

  return (
    <>
      {header}
      <FlatList
        data={discussions}
        keyExtractor={item => String(item.discussion)}
        contentContainerStyle={{ padding: 16, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} />}
        ListHeaderComponent={
          forum ? (
            <View style={{ ...cardStyle(colors), padding: 16, marginBottom: 16 }}>
              {forum.intro ? <HtmlContent html={forum.intro} /> : null}
              {forum.duedate ? (
                <Text className="mt-2 font-semibold" style={{ color: colors.primary }}>
                  Fecha de entrega: {formatDateTime(forum.duedate)}
                </Text>
              ) : null}
              {closed ? (
                <Text className="mt-1 font-semibold" style={{ color: colors.danger }}>El foro está cerrado.</Text>
              ) : null}
            </View>
          ) : null
        }
        ListEmptyComponent={<EmptyView message="No hay discusiones en este foro" icon="message-circle" />}
        renderItem={({ item }) => (
          <DiscussionCard
            title={item.subject}
            author={item.userfullname}
            date={formatDate(item.created)}
            replies={item.numreplies}
            onPress={() => openDiscussion(item)}
            onReplyPress={() => openDiscussion(item)}
          />
        )}
      />
    </>
  );
}
