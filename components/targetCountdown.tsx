import { StyleSheet, Text, View } from "react-native";
import { COLORS } from "../constants/colors";

type TargetCountdownProps = {
  secondsLeft: number;
};

export default function TargetCountdown({
  secondsLeft,
}: TargetCountdownProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Get ready</Text>
      <Text style={styles.countdown}>{secondsLeft}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    color: COLORS.heading,
    fontSize: 20,
    fontWeight: "700",
  },
  countdown: {
    color: "#6254DB",
    fontSize: 80,
    lineHeight: 92,
    fontWeight: "900",
  },
});
