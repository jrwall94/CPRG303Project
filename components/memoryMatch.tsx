import { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import GameHeader from "./gameHeader";
import MemoryResultCard from "./memoryResultCard";
import { COLORS } from "../constants/colors";
import { postCurrentUserScore } from "../lib/db";

type Difficulty = "Easy" | "Hard";

type MemoryCard = {
  id: number;
  symbol: string;
};

const SYMBOLS = [
  "🐶", "🐱", "🐸", "🦊", "🐼", "🐵",
  "🦁", "🐯", "🐨", "🐷", "🐰", "🐻",
  "🐙", "🦋", "🐢", "🦉", "🐧", "🐳",
];

function createCards(difficulty: Difficulty): MemoryCard[] {
  const pairCount = difficulty === "Easy" ? 8 : 18;

  const selectedSymbols = SYMBOLS.slice(0, pairCount);
  const cards = [...selectedSymbols, ...selectedSymbols].map(
    (symbol, index) => ({
      id: index,
      symbol,
    })
  );

  cards.sort(() => Math.random() - 0.5);

  return cards;
}

export default function MemoryMatch() {
  const [difficulty, setDifficulty] = useState<Difficulty>("Easy");
  const [cards, setCards] = useState<MemoryCard[]>(() =>
    createCards("Easy")
  );
  const [selectedCards, setSelectedCards] = useState<number[]>([]);
  const [matchedCards, setMatchedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  const pairCount = cards.length / 2;

  useEffect(() => {
    if (gameOver) {
      return;
    }

    const timer = setInterval(() => {
      setSeconds((currentSeconds) => currentSeconds + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [gameOver]);

  useEffect(() => {
    if (selectedCards.length !== 2) {
      return;
    }

    const firstCard = cards[selectedCards[0]];
    const secondCard = cards[selectedCards[1]];

    if (firstCard.symbol === secondCard.symbol) {
      return;
    }

    const timeout = setTimeout(() => {
      setSelectedCards([]);
    }, 800);

    return () => clearTimeout(timeout);
  }, [selectedCards, cards]);

  function startGame(newDifficulty: Difficulty) {
    setDifficulty(newDifficulty);
    setCards(createCards(newDifficulty));
    setSelectedCards([]);
    setMatchedCards([]);
    setMoves(0);
    setSeconds(0);
    setGameOver(false);
  }

  async function handlePlayAgain() {
    try {
      await postCurrentUserScore("Memory Match", score);
    } catch (error) {
      console.error("Could not save game score", error);
      Alert.alert(
        "Score not saved",
        "Could not save your score. Please try again.",
      );
      return;
    }

    startGame(difficulty);
  }

  function selectCard(index: number) {
    if (
      gameOver ||
      selectedCards.length === 2 ||
      selectedCards.includes(index) ||
      matchedCards.includes(index)
    ) {
      return;
    }

    const newSelectedCards = [...selectedCards, index];
    setSelectedCards(newSelectedCards);

    if (newSelectedCards.length === 2) {
      setMoves((currentMoves) => currentMoves + 1);

      const firstCard = cards[newSelectedCards[0]];
      const secondCard = cards[newSelectedCards[1]];

      if (firstCard.symbol === secondCard.symbol) {
        const newMatchedCards = [
          ...matchedCards,
          newSelectedCards[0],
          newSelectedCards[1],
        ];

        setMatchedCards(newMatchedCards);
        setSelectedCards([]);

        if (newMatchedCards.length === cards.length) {
          setGameOver(true);
        }
      }
    }
  }

  const score = moves;

  return (
    <SafeAreaView style={styles.container} edges={["left", "right"]}>
      <GameHeader title="Memory Match" score={gameOver ? score : -1} />

      <ScrollView contentContainerStyle={styles.content}>
        {gameOver ? (
          <MemoryResultCard
            score={score}
            moves={moves}
            time={seconds}
            difficulty={difficulty}
            onPlayAgain={handlePlayAgain}
          />
        ) : (
          <>
            <Text style={styles.heading}>Find the Matching Pairs</Text>
            <Text style={styles.instructions}>
              Find matching pairs. Your score is the number of moves. Fewer is better.
            </Text>

            <View style={styles.difficultyContainer}>
              <Pressable
                style={[
                  styles.difficultyButton,
                  difficulty === "Easy" && styles.selectedDifficulty,
                ]}
                onPress={() => startGame("Easy")}
              >
                <Text
                  style={[
                    styles.difficultyText,
                    difficulty === "Easy" && styles.selectedDifficultyText,
                  ]}
                >
                  Easy (4×4)
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.difficultyButton,
                  difficulty === "Hard" && styles.selectedDifficulty,
                ]}
                onPress={() => startGame("Hard")}
              >
                <Text
                  style={[
                    styles.difficultyText,
                    difficulty === "Hard" && styles.selectedDifficultyText,
                  ]}
                >
                  Hard (6×6)
                </Text>
              </Pressable>
            </View>

            <View style={styles.statsContainer}>
              <Text style={styles.statText}>Moves: {moves}</Text>
              <Text style={styles.statText}>Time: {seconds}s</Text>
              <Text style={styles.statText}>
                Pairs: {matchedCards.length / 2}/{pairCount}
              </Text>
            </View>

            <View
              style={[
                styles.board,
                difficulty === "Easy" ? styles.easyBoard : styles.hardBoard,
              ]}
            >
              {cards.map((card, index) => {
                const isRevealed =
                  selectedCards.includes(index) ||
                  matchedCards.includes(index);

                return (
                  <Pressable
                    key={card.id}
                    style={[
                      styles.card,
                      difficulty === "Easy"
                        ? styles.easyCard
                        : styles.hardCard,
                      isRevealed && styles.revealedCard,
                      matchedCards.includes(index) && styles.matchedCard,
                    ]}
                    onPress={() => selectCard(index)}
                    disabled={isRevealed || selectedCards.length === 2}
                    accessibilityRole="button"
                    accessibilityLabel={
                      isRevealed ? card.symbol : "Hidden card"
                    }
                  >
                    <Text style={styles.cardText}>
                      {isRevealed ? card.symbol : "?"}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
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
  content: {
    padding: 16,
    alignItems: "center",
  },
  heading: {
    fontSize: 24,
    fontWeight: "bold",
    color: COLORS.heading,
    textAlign: "center",
    marginTop: 12,
  },
  instructions: {
    fontSize: 15,
    color: COLORS.label,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 20,
  },
  difficultyContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 18,
  },
  difficultyButton: {
    paddingVertical: 10,
    paddingHorizontal: 22,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DEE4F5",
  },
  selectedDifficulty: {
    backgroundColor: "#7256DE",
    borderColor: "#7256DE",
  },
  difficultyText: {
    color: COLORS.label,
    fontWeight: "600",
  },
  selectedDifficultyText: {
    color: "#FFFFFF",
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    maxWidth: 420,
    marginBottom: 14,
  },
  statText: {
    color: COLORS.heading,
    fontSize: 15,
    fontWeight: "600",
  },
  board: {
    width: "100%",
    maxWidth: 420,
    aspectRatio: 1,
    backgroundColor: "#EDF1FF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#DEE5F8",
    padding: 8,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignContent: "space-between",
  },
  easyBoard: {
    padding: 12,
  },
  hardBoard: {
    padding: 8,
  },
  card: {
    backgroundColor: "#7256DE",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#5F48C5",
  },
  easyCard: {
    width: "23%",
    height: "23%",
  },
  hardCard: {
    width: "15%",
    height: "15%",
  },
  revealedCard: {
    backgroundColor: "#FFFFFF",
    borderColor: "#DEE4F5",
  },
  matchedCard: {
    backgroundColor: "#DDF3E4",
    borderColor: "#A8D9B6",
  },
  cardText: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
});