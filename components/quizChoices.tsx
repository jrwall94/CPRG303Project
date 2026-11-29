import { Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS } from "../constants/colors";

export type QuizChoice = {
  label: string;
  path: string;
};

type QuizChoicesProps = {
  choices: QuizChoice[];
  correctPath: string;
  selectedPath: string | null;
  onSelect: (path: string) => void;
};

export default function QuizChoices({
  choices,
  correctPath,
  selectedPath,
  onSelect,
}: QuizChoicesProps) {
  return (
    <View style={styles.choices}>
      {choices.map((choice, index) => {
        const isCorrect = choice.path === correctPath;
        const isSelected = choice.path === selectedPath;
        const showCorrect = selectedPath !== null && isCorrect;
        const showIncorrect = isSelected && !isCorrect;

        return (
          <Pressable
            key={choice.path}
            accessibilityRole="button"
            accessibilityState={{ disabled: selectedPath !== null }}
            disabled={selectedPath !== null}
            onPress={() => onSelect(choice.path)}
            style={({ pressed }) => [
              styles.choiceButton,
              showCorrect && styles.correctChoice,
              showIncorrect && styles.incorrectChoice,
              pressed && selectedPath === null && styles.choicePressed,
            ]}
          >
            <Text
              style={[
                styles.choiceNumber,
                (showCorrect || showIncorrect) && styles.selectedChoiceText,
              ]}
            >
              {index + 1}
            </Text>
            <Text
              style={[
                styles.choiceText,
                (showCorrect || showIncorrect) && styles.selectedChoiceText,
              ]}
            >
              {choice.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  choices: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
  },
  choiceButton: {
    width: "48.5%",
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F3FC",
    borderColor: "#E2E6F3",
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  choiceNumber: {
    color: "#6673D8",
    fontSize: 14,
    fontWeight: "800",
    marginRight: 8,
  },
  choiceText: {
    flex: 1,
    color: COLORS.label,
    fontSize: 14,
    fontWeight: "700",
  },
  correctChoice: {
    backgroundColor: "#2E9F67",
    borderColor: "#2E9F67",
  },
  incorrectChoice: {
    backgroundColor: "#D9534F",
    borderColor: "#D9534F",
  },
  selectedChoiceText: {
    color: COLORS.white,
  },
  choicePressed: {
    opacity: 0.72,
  },
});
