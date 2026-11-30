import { View, Text, Pressable } from "react-native";
import { useState } from "react";
import AntDesign from "@expo/vector-icons/AntDesign";
import { colors } from "@/shared/theme/colors";

function AccordionItem({ title, children }) {
  const [open, setOpen] = useState(false);

  return (
    <View className="border border-line rounded-xl mb-4 overflow-hidden bg-surface">
      <Pressable
        onPress={() => setOpen(!open)}
        className="flex-row justify-between items-center px-5 py-4"
      >
        <Text className="text-base font-semibold text-ink">
          {title}
        </Text>

        <AntDesign
          name={open ? "up" : "down"}
          size={16}
          color={colors.ink}
        />
      </Pressable>

      {open && (
        <View className="border-t border-line px-5 py-4">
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
