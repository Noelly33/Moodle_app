import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "@/shared/theme/colors";

export default function Dialog({
  type = "error",
  message,
  onClose,
}) {
  const isError = type === "error";

  return (
    <View
      className={`flex-row items-start gap-2 p-3 rounded-lg mb-3 ${
        isError ? "bg-danger-soft" : "bg-success-soft"
      }`}
    >
      <Ionicons
        name={isError ? "alert-circle" : "checkmark-circle"}
        size={22}
        color={isError ? colors.danger : colors.success}
      />

      <Text
        className={`flex-1 text-sm ${
          isError ? "text-danger-dark" : "text-success-dark"
        }`}
      >
        {message}
      </Text>

      {onClose && (
        <Pressable onPress={onClose}>
          <Ionicons
            name="close"
            size={18}
            color={isError ? colors.danger : colors.success}
          />
        </Pressable>
      )}
    </View>
  );
}
