import { Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS } from "../constants/colors";

type TargetResultCardProps = {
  score: number;
  onPlayAgain: () => void;
};

export default function TargetResultCard({
  score,
  onPlayAgain,
}: TargetResultCardProps) {
  return (
    <View style={styles.resultCard}>
      <Text style={styles.resultEmoji}>🎯</Text>
      <Text style={styles.resultTitle}>Time&apos;s up!</Text>
      <Text style={styles.finalScore}>{score}</Text>
      <Text style={styles.resultMessage}>
        {score === 1 ? "target hit" : "targets hit"}
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={onPlayAgain}
        style={({ pressed }) => [
          styles.playAgainButton,
          pressed && styles.pressed,
        ]}
      >
        <Text style={styles.playAgainText}>Play again</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  resultCard: {
    width: "86%",
    maxWidth: 390,
    alignSelf: "center",
    marginTop: "auto",
    marginBottom: "auto",
    borderRadius: 28,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: "#DEE4F5",
    alignItems: "center",
    paddingVertical: 36,
    paddingHorizontal: 24,
  },
  resultEmoji: {
    fontSize: 52,
    marginBottom: 10,
  },
  resultTitle: {
    color: COLORS.heading,
    fontSize: 28,
    fontWeight: "900",
  },
  finalScore: {
    color: "#6254DB",
    fontSize: 64,
    lineHeight: 70,
    fontWeight: "900",
    marginTop: 8,
  },
  resultMessage: {
    color: "#7182A0",
    fontSize: 17,
    fontWeight: "700",
    marginBottom: 24,
  },
  playAgainButton: {
    width: "100%",
    height: 56,
    borderRadius: 16,
    backgroundColor: "#6254DB",
    alignItems: "center",
    justifyContent: "center",
  },
  playAgainText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "900",
  },
  pressed: {
    opacity: 0.75,
  },
});
