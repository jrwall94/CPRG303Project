import { StyleSheet, Text, View } from "react-native";
import { COLORS } from "../constants/colors";
import QuizPrimaryButton from "./quizPrimaryButton";

type QuizResultCardProps = {
  score: number;
  totalQuestions: number;
  onPlayAgain: () => void;
};

export default function QuizResultCard({
  score,
  totalQuestions,
  onPlayAgain,
}: QuizResultCardProps) {
  return (
    <View style={styles.resultCard}>
      <Text style={styles.resultEmoji}>🐶</Text>
      <Text style={styles.resultTitle}>Quiz complete!</Text>
      <Text style={styles.finalScore}>
        {score} <Text style={styles.scoreDivider}>/ {totalQuestions}</Text>
      </Text>
      <Text style={styles.resultMessage}>points</Text>
      <QuizPrimaryButton label="Play again" onPress={onPlayAgain} />
    </View>
  );
}

const styles = StyleSheet.create({
  resultCard: {
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 28,
    marginTop: 16,
  },
  resultEmoji: {
    fontSize: 60,
    marginBottom: 10,
  },
  resultTitle: {
    color: COLORS.heading,
    fontSize: 26,
    fontWeight: "900",
  },
  finalScore: {
    color: "#5968DF",
    fontSize: 54,
    fontWeight: "900",
    marginTop: 16,
  },
  scoreDivider: {
    color: "#98A3BC",
    fontSize: 30,
    fontWeight: "700",
  },
  resultMessage: {
    color: "#71809C",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 22,
  },
});
