import { Pressable, StyleSheet, Text } from "react-native";
import { COLORS } from "../constants/colors";

type QuizPrimaryButtonProps = {
  label: string;
  onPress: () => void;
};

export default function QuizPrimaryButton({
  label,
  onPress,
}: QuizPrimaryButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Text style={styles.text}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    minWidth: 150,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#5968DF",
    borderRadius: 14,
    paddingHorizontal: 22,
    marginTop: 4,
  },
  text: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "800",
  },
  pressed: {
    opacity: 0.8,
  },
});
