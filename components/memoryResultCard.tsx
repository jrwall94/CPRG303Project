import { Pressable, StyleSheet, Text, View } from "react-native";

type MemoryResultCardProps = {
  score: number;
  moves: number;
  time: number;
  difficulty: string;
  onPlayAgain: () => void;
};

export default function MemoryResultCard({
  score,
  moves,
  time,
  difficulty,
  onPlayAgain,
}: MemoryResultCardProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>🎉</Text>
      <Text style={styles.title}>Game Complete!</Text>

      <Text style={styles.score}>{score}</Text>
      <Text style={styles.scoreLabel}>Your Score</Text>

      <View style={styles.details}>
        <Text style={styles.detailText}>Difficulty: {difficulty}</Text>
        <Text style={styles.detailText}>Moves: {moves}</Text>
        <Text style={styles.detailText}>Time: {time} seconds</Text>
      </View>

      <Pressable
        style={styles.button}
        onPress={onPlayAgain}
        accessibilityRole="button"
      >
        <Text style={styles.buttonText}>Play Again</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 28,
    margin: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#DEE4F5",
  },
  emoji: {
    fontSize: 52,
    marginBottom: 10,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#203653",
    marginBottom: 16,
  },
  score: {
    fontSize: 58,
    fontWeight: "bold",
    color: "#7256DE",
  },
  scoreLabel: {
    fontSize: 16,
    color: "#30466A",
    marginBottom: 20,
  },
  details: {
    alignItems: "center",
    marginBottom: 24,
    gap: 8,
  },
  detailText: {
    fontSize: 16,
    color: "#30466A",
  },
  button: {
    backgroundColor: "#7256DE",
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 14,
    width: "100%",
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
  },
});