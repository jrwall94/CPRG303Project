import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { COLORS } from "../constants/colors";
import QuizPrimaryButton from "./quizPrimaryButton";

type QuizStateCardProps =
  | { type: "loading" }
  | { type: "error"; message: string; onRetry: () => void };

export default function QuizStateCard(props: QuizStateCardProps) {
  return (
    <View style={styles.messageCard}>
      {props.type === "loading" ? (
        <>
          <ActivityIndicator size="large" color="#5968DF" />
          <Text style={styles.messageText}>Finding a furry friend...</Text>
        </>
      ) : (
        <>
          <Text style={styles.errorTitle}>
            We couldn&apos;t load the next dog.
          </Text>
          <Text style={styles.messageText}>{props.message}</Text>
          <QuizPrimaryButton label="Try again" onPress={props.onRetry} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  messageCard: {
    flex: 1,
    minHeight: 240,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 24,
  },
  messageText: {
    color: "#71809C",
    fontSize: 15,
    textAlign: "center",
    marginTop: 14,
  },
  errorTitle: {
    color: COLORS.heading,
    fontSize: 19,
    fontWeight: "800",
    textAlign: "center",
  },
});
