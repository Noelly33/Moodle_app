import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';
import RenderHTML from 'react-native-render-html';
import { useTheme } from '@/shared/theme/colors';

function getBaseTagsStyles(colors) {
  return {
    body: { fontSize: 14, color: colors.ink, lineHeight: 20 },
    p: { marginTop: 0, marginBottom: 8 },
    li: { marginBottom: 4 },
    a: { color: colors.primary },
    h1: { fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
    h2: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
    h3: { fontSize: 16, fontWeight: 'bold', marginBottom: 8 },
    strong: { fontWeight: 'bold' },
    em: { fontStyle: 'italic' },
  };
}

export default function HtmlContent({ html, horizontalPadding = 64, tagsStyles }) {
  const { width } = useWindowDimensions();
  const { colors } = useTheme();
  const styles = useMemo(() => ({ ...getBaseTagsStyles(colors), ...tagsStyles }), [colors, tagsStyles]);

  if (!html) return null;

  return <RenderHTML contentWidth={width - horizontalPadding} source={{ html }} tagsStyles={styles} />;
}
