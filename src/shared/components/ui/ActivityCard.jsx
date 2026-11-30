import { View, Text, Pressable } from 'react-native';
import Badge from './Badge';
import { stripHtml } from '@/shared/utils/html';
import { cardStyle, getModuleColors, useTheme } from '@/shared/theme/colors';

const TYPE_LABELS = { assign: 'Tarea', forum: 'Foro', resource: 'Recurso' };

/** Etiqueta del estado de entrega que calcula el backend (ver activities/service.ts). */
function StatusBadge({ status, type }) {
  if (status === 'entregada') {
    return <Badge color="success" size="sm">{type === 'forum' ? 'Participaste' : 'Entregada'}</Badge>;
  }
  if (status === 'vencida') return <Badge color="danger" size="sm">Vencida</Badge>;
  if (status === 'pendiente') return <Badge color="warning" size="sm">Pendiente</Badge>;
  return null;
}

export default function ActivityCard({ data, onPress }) {
  const { colors } = useTheme();
  const type = data?.tipo?.toLowerCase();
  const typeColor = getModuleColors(colors, type);
  const label = TYPE_LABELS[type] || data?.tipo || 'Actividad';
  const overdue = data?.estado === 'vencida';

  const content = (
    <View style={{ ...cardStyle(colors), marginBottom: 12, overflow: 'hidden' }}>
      {/* Franja lateral con el color del tipo de actividad */}
      <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 6, backgroundColor: typeColor.text }} />

      <View style={{ padding: 16, paddingLeft: 22 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
          <Text style={{ flex: 1, marginRight: 8, fontSize: 16, fontWeight: 'bold', color: colors.ink }}>
            {data?.nombre}
          </Text>
          <StatusBadge status={data?.estado} type={type} />
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
          <View style={{ backgroundColor: typeColor.bg, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, marginRight: 8 }}>
            <Text style={{ color: typeColor.text, fontWeight: '600', fontSize: 12 }}>{label.toUpperCase()}</Text>
          </View>
          {data?.fechaEntrega ? (
            <Text style={{ color: overdue ? colors.danger : colors.primary, fontSize: 13, fontWeight: '600' }}>
              {data.fechaEntrega}
            </Text>
          ) : null}
        </View>

        {data?.curso ? (
          <Text style={{ fontSize: 15, fontWeight: '600', color: colors.ink, marginBottom: 4 }}>{data.curso}</Text>
        ) : null}

        <Text style={{ fontSize: 13, color: colors.muted }} numberOfLines={2}>
          {stripHtml(data?.descripcion) || 'Ver detalles de la actividad'}
        </Text>
      </View>
    </View>
  );

  return onPress ? <Pressable onPress={onPress}>{content}</Pressable> : content;
}
