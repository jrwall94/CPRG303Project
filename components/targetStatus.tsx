import { StyleSheet, Text, View } from "react-native";
import { COLORS } from "../constants/colors";

type TargetStatusProps = {
  score: number;
  timeLeft: number;
};

export default function TargetStatus({ score, timeLeft }: TargetStatusProps) {
  return (
    <View style={styles.statusRow}>
      <View style={styles.statusBadge}>
        <Text style={styles.statusLabel}>Score</Text>
        <Text style={styles.statusValue}>{score}</Text>
      </View>
      <View style={styles.statusBadge}>
        <Text style={styles.statusLabel}>Time</Text>
        <Text
          accessibilityLabel={`Time remaining: ${timeLeft} seconds`}
          style={[styles.statusValue, timeLeft <= 5 && styles.timeDanger]}
        >
          {timeLeft}s
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  statusRow: {
    height: 82,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
  },
  statusBadge: {
    minWidth: 112,
    height: 62,
    borderRadius: 18,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: "#DEE4F5",
    alignItems: "center",
    justifyContent: "center",
  },
  statusLabel: {
    color: "#7182A0",
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  statusValue: {
    color: COLORS.heading,
    fontSize: 24,
    fontWeight: "900",
    marginTop: 2,
  },
  timeDanger: {
    color: "#D84A69",
  },
});
