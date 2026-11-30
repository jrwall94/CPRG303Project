import { StyleSheet, Text, View } from "react-native";
import { COLORS } from "../constants/colors";

type QuizStatusProps = {
  questionNumber: number;
  totalQuestions: number;
  score: number;
};

export default function QuizStatus({
  questionNumber,
  totalQuestions,
  score,
}: QuizStatusProps) {
  return (
    <View style={styles.statusRow}>
      <Text style={styles.progressText}>
        Question {questionNumber} of {totalQuestions}
      </Text>
      <View style={styles.scoreBadge}>
        <Text style={styles.scoreText}>Score: {score}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  progressText: {
    color: COLORS.heading,
    fontSize: 16,
    fontWeight: "700",
  },
  scoreBadge: {
    backgroundColor: "#E8EAFE",
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  scoreText: {
    color: "#4D59C8",
    fontSize: 15,
    fontWeight: "800",
  },
});
