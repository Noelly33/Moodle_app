import { Pressable, Text, Animated, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/shared/theme/colors';

export default function DrawerSubMenuItem({ item, onNavigate }) {
  const router = useRouter();
  const { colors } = useTheme();
  const [expanded, setExpanded] = useState(false);
  const [animation] = useState(new Animated.Value(0));

  const hasSubItems = item.subItems && item.subItems.length > 0;

  const toggle = () => {
    Animated.timing(animation, {
      toValue: expanded ? 0 : 1,
      duration: 250,
      useNativeDriver: false,
    }).start();
    setExpanded(!expanded);
  };

  const handleNavigation = route => {
    if (route) {
      router.push(route);
      onNavigate?.();
    }
  };

  return (
    <View>
      <Pressable
        onPress={() => (hasSubItems ? toggle() : handleNavigation(item.route))}
        style={{
          paddingVertical: 12,
          paddingLeft: 60,
          paddingRight: 20,
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: colors.canvas,
        }}
      >
        <Text style={{ fontSize: 14, fontWeight: '600', color: colors.ink }}>{item.label}</Text>

        {hasSubItems && (
          <Animated.View
            style={{
              marginLeft: 'auto',
              transform: [
                {
                  rotate: animation.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0deg', '180deg'],
                  }),
                },
              ],
            }}
          >
            <Ionicons name="chevron-down" size={16} color={colors.muted} />
          </Animated.View>
        )}
      </Pressable>

      {hasSubItems && (
        <Animated.View
          style={{
            overflow: 'hidden',
            maxHeight: animation.interpolate({ inputRange: [0, 1], outputRange: [0, 400] }),
            opacity: animation,
          }}
        >
          {item.subItems.map((subItem, index) => (
            <Pressable
              key={index}
              onPress={() => handleNavigation(subItem.route)}
              style={{ paddingVertical: 10, paddingLeft: 80, backgroundColor: colors.subtle }}
            >
              <Text style={{ fontSize: 13, color: colors.muted }}>{subItem.label}</Text>
            </Pressable>
          ))}
        </Animated.View>
      )}
    </View>
  );
}
