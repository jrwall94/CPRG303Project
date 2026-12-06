import { useEffect, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import GameHeader from "../components/gameHeader";
import QuizChoices from "../components/quizChoices";
import QuizPrimaryButton from "../components/quizPrimaryButton";
import QuizResultCard from "../components/quizResultCard";
import QuizStateCard from "../components/quizStateCard";
import QuizStatus from "../components/quizStatus";
import { COLORS } from "../constants/colors";
import { postCurrentUserScore } from "../lib/db";
import {
  BreedChoice,
  DogQuestion,
  fetchBreeds,
  fetchDogQuestion,
} from "../services/dogApi";

const TOTAL_QUESTIONS = 10;

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

export default function DogQuiz() {
  const [breeds, setBreeds] = useState<BreedChoice[]>([]);
  const [question, setQuestion] = useState<DogQuestion | null>(null);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [score, setScore] = useState(0);
  const [selectedBreed, setSelectedBreed] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function startGame() {
      try {
        const availableBreeds = await fetchBreeds();
        const firstQuestion = await fetchDogQuestion(availableBreeds);
        if (active) {
          setBreeds(availableBreeds);
          setQuestion(firstQuestion);
        }
      } catch (requestError) {
        if (active) {
          setError(getErrorMessage(requestError));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void startGame();
    return () => {
      active = false;
    };
  }, []);

  const handleAnswer = (breedPath: string) => {
    if (selectedBreed !== null || question === null) {
      return;
    }

    setSelectedBreed(breedPath);
    if (breedPath === question.breed.path) {
      setScore((currentScore) => currentScore + 1);
    }
  };

  const handleContinue = async () => {
    if (questionNumber >= TOTAL_QUESTIONS) {
      setFinished(true);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const nextQuestion = await fetchDogQuestion(breeds);

      setQuestion(nextQuestion);
      setQuestionNumber((current) => current + 1);
      setSelectedBreed(null);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = async () => {
    setLoading(true);
    setError(null);
    try {
      const availableBreeds = breeds.length > 0 ? breeds : await fetchBreeds();
      const nextQuestion = await fetchDogQuestion(availableBreeds);
      if (breeds.length === 0) {
        setBreeds(availableBreeds);
      }
      setQuestion(nextQuestion);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  const handlePlayAgain = async () => {
    try {
      await postCurrentUserScore("Dog Quiz", score);
    } catch (error) {
      console.error("Could not save game score", error);
      Alert.alert(
        "Score not saved",
        "Could not save your score. Please try again.",
      );
      return;
    }

    setQuestionNumber(1);
    setScore(0);
    setSelectedBreed(null);
    setFinished(false);
    await handleRetry();
  };

  return (
    <SafeAreaView style={styles.container} edges={["left", "right"]}>
      <GameHeader title="Dog Quiz" score={score}/>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {finished ? (
          <QuizResultCard
            score={score}
            totalQuestions={TOTAL_QUESTIONS}
            onPlayAgain={handlePlayAgain}
          />
        ) : (
          <>
            <QuizStatus
              questionNumber={questionNumber}
              totalQuestions={TOTAL_QUESTIONS}
              score={score}
            />

            {loading ? (
              <QuizStateCard type="loading" />
            ) : error ? (
              <QuizStateCard
                type="error"
                message={error}
                onRetry={handleRetry}
              />
            ) : question ? (
              <>
                <View style={styles.questionCard}>
                  <Text style={styles.prompt}>Which breed is this?</Text>

                  <View style={styles.imageContainer}>
                    {imageLoading && (
                      <View style={styles.imageLoader}>
                        <ActivityIndicator size="large" color="#5968DF" />
                        <Text style={styles.imageLoadingText}>
                          Loading dog picture...
                        </Text>
                      </View>
                    )}

                    <Image
                      accessibilityLabel="A dog to identify"
                      source={{ uri: question.imageUrl }}
                      onLoadStart={() => setImageLoading(true)}
                      onLoad={() => setImageLoading(false)}
                      onError={() => {
                        setImageLoading(false);
                        setError(
                          "The dog picture could not be displayed. Please try again.",
                        );
                      }}
                      style={styles.dogImage}
                      resizeMode="contain"
                    />
                  </View>
                  <Text style={styles.helperText}>
                    Choose the correct breed below
                  </Text>

                  <QuizChoices
                    choices={question.choices}
                    correctPath={question.breed.path}
                    selectedPath={selectedBreed}
                    onSelect={handleAnswer}
                  />

                  {selectedBreed !== null && (
                    <View style={styles.feedback}>
                      <Text
                        style={[
                          styles.feedbackText,
                          selectedBreed === question.breed.path
                            ? styles.correctFeedback
                            : styles.incorrectFeedback,
                        ]}
                      >
                        {selectedBreed === question.breed.path
                          ? "Correct! You earned 1 point."
                          : `Not quite! 0 points. The answer was ${question.breed.label}.`}
                      </Text>
                      <QuizPrimaryButton
                        label={
                          questionNumber === TOTAL_QUESTIONS
                            ? "Continue"
                            : "Next question"
                        }
                        onPress={handleContinue}
                      />
                    </View>
                  )}
                </View>
              </>
            ) : null}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.screenBackground,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 32,
  },
  questionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 18,
    shadowColor: "#203653",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  prompt: {
    color: COLORS.heading,
    fontSize: 23,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 16,
  },
  dogImage: {
    width: "100%",
    height: 250,
    borderRadius: 16,
    backgroundColor: "#E7EAF2",
  },
  helperText: {
    color: "#71809C",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
    marginTop: 14,
    marginBottom: 12,
  },
  feedback: {
    alignItems: "center",
    marginTop: 16,
  },
  feedbackText: {
    fontSize: 16,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 12,
  },
  correctFeedback: {
    color: "#258253",
  },
  incorrectFeedback: {
    color: "#C7423D",
  },
  imageContainer: {
    width: "100%",
    height: 250,
    borderRadius: 16,
    backgroundColor: "#E7EAF2",
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },

  imageLoader: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },

  imageLoadingText: {
    color: "#71809C",
    fontSize: 13,
    fontWeight: "600",
    marginTop: 10,
  },
});
