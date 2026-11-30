import { View, Text } from 'react-native';
import { colors, moduleColors, cardShadow } from '@/shared/theme/colors';

const CourseCard = ({ data }) => {
  const typeColor = moduleColors.course;

  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: colors.line,
        borderRadius: 12,
        backgroundColor: colors.surface,
        marginBottom: 12,
        overflow: 'hidden',
        ...cardShadow,
      }}
    >
      <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 6, backgroundColor: colors.primary }} />

      <View style={{ padding: 16, paddingLeft: 22 }}>
        <Text style={{ fontSize: 16, fontWeight: 'bold', color: colors.ink, marginBottom: 8 }}>
          {data?.nombre || data?.titulo}
        </Text>

        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
          <View style={{ backgroundColor: typeColor.bg, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, marginRight: 8 }}>
            <Text style={{ color: typeColor.text, fontWeight: '600', fontSize: 12 }}>
              {data?.tipo?.toUpperCase() || 'CURSO'}
            </Text>
          </View>
          {data?.fechaEntrega ? (
            <Text style={{ color: colors.primary, fontSize: 13, fontWeight: '600' }}>{data.fechaEntrega}</Text>
          ) : null}
        </View>

        {data?.curso ? (
          <Text style={{ fontSize: 15, fontWeight: '600', color: colors.ink, marginBottom: 4 }}>{data.curso}</Text>
        ) : null}

        <Text style={{ fontSize: 13, color: colors.muted }}>{data?.descripcion || 'Ver detalles del curso'}</Text>
      </View>
    </View>
  );
};

export default CourseCard;
