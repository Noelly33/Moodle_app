import { View, Text, Pressable, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DrawerSubMenuItem from './DrawerSubMenuItem';
import { useTheme } from '@/shared/theme/colors';

const fallbackAnim = new Animated.Value(0);

export default function DrawerMenuItem({ item, animatedHeight, onPress, onNavigate }) {
  const { colors } = useTheme();
  const animValue = animatedHeight || fallbackAnim;
  const hasSubMenu = item.subMenu && item.subMenu.length > 0;

  return (
    <View>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: 14,
          paddingHorizontal: 20,
          marginHorizontal: 8,
          marginVertical: 4,
          borderRadius: 20,
          backgroundColor: pressed ? colors.primarySoft : colors.surface,
        })}
      >
        {({ pressed }) => (
          <>
            {item.icon && (
              <Ionicons
                name={item.icon}
                size={20}
                color={pressed ? colors.primary : colors.muted}
                style={{ marginRight: 12 }}
              />
            )}
            <Text style={{ fontSize: 16, fontWeight: '600', color: pressed ? colors.primaryStrong : colors.ink }}>
              {item.label}
            </Text>

            {hasSubMenu && (
              <Animated.View
                style={{
                  marginLeft: 'auto',
                  transform: [
                    {
                      rotate: animValue.interpolate({
                        inputRange: [0, 1],
                        outputRange: ['0deg', '180deg'],
                      }),
                    },
                  ],
                }}
              >
                <Ionicons name="chevron-down" size={20} color={colors.muted} />
              </Animated.View>
            )}
          </>
        )}
      </Pressable>

      {hasSubMenu && (
        <Animated.View
          style={{
            backgroundColor: colors.canvas,
            overflow: 'hidden',
            maxHeight: animValue.interpolate({ inputRange: [0, 1], outputRange: [0, 500] }),
            opacity: animValue.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 0.5, 1] }),
          }}
        >
          {item.subMenu.map((subItem, index) => (
            <DrawerSubMenuItem key={index} item={subItem} onNavigate={onNavigate} />
          ))}
        </Animated.View>
      )}
    </View>
  );
}
