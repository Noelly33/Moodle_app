import { View, Text, Pressable } from 'react-native';
import { useState } from 'react';
import AntDesign from '@expo/vector-icons/AntDesign';
import { useTheme } from '@/shared/theme/colors';

function AccordionItem({ title, children }) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <View
      className="rounded-xl mb-4 overflow-hidden"
      style={{ borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface }}
    >
      <Pressable onPress={() => setOpen(!open)} className="flex-row justify-between items-center px-5 py-4">
        <Text className="text-base font-semibold flex-1 mr-2" style={{ color: colors.ink }}>
          {title}
        </Text>
        <AntDesign name={open ? 'up' : 'down'} size={16} color={colors.ink} />
      </Pressable>

      {open && (
        <View className="px-5 py-4" style={{ borderTopWidth: 1, borderTopColor: colors.line }}>
          {children}
        </View>
      )}
    </View>
  );
}

export default function Accordion({ items = [] }) {
  return (
    <View>
      {items.map((item, index) => (
        <AccordionItem key={index} title={item.title}>
          {item.content}
        </AccordionItem>
      ))}
    </View>
  );
}
