import { View, Text } from 'react-native';
import HtmlContent from '@/shared/components/ui/HtmlContent';
import { cardStyle, useTheme } from '@/shared/theme/colors';

export default function CourseInfoCard({ title, description, isHtml = false }) {
  const { colors } = useTheme();

  return (
    <View style={{ ...cardStyle(colors), padding: 16, marginBottom: 16 }}>
      {title ? (
        <Text style={{ fontSize: 20, fontWeight: 'bold', color: colors.ink, marginBottom: 8 }}>{title}</Text>
      ) : null}

      {description ? (
        isHtml ? (
          <HtmlContent html={description} />
        ) : (
          <Text style={{ fontSize: 14, color: colors.muted, lineHeight: 20 }}>{description}</Text>
        )
      ) : null}
    </View>
  );
}
