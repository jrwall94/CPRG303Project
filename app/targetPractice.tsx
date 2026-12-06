import { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  LayoutChangeEvent,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import GameHeader from "../components/gameHeader";
import TargetMarker, {
  TARGET_SIZE,
  TargetPosition,
} from "../components/targetMarker";
import TargetCountdown from "../components/targetCountdown";
import TargetResultCard from "../components/targetResultCard";
import TargetStatus from "../components/targetStatus";
import { COLORS } from "../constants/colors";
import { postCurrentUserScore } from "../lib/db";

const GAME_DURATION = 30;
const COUNTDOWN_DURATION = 3;
const TARGET_MARGIN = 16;
const MIN_TARGET_DISTANCE = 130;

type ArenaSize = {
  width: number;
  height: number;
};

export default function Game3() {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [finished, setFinished] = useState(false);
  const [countdown, setCountdown] = useState(COUNTDOWN_DURATION);

  const [arenaSize, setArenaSize] = useState<ArenaSize>({
    width: 0,
    height: 0,
  });

  const [targetPosition, setTargetPosition] = useState<TargetPosition>({
    x: 0,
    y: 0,
  });

  const [targetHit, setTargetHit] = useState(false);
  const [burstVisible, setBurstVisible] = useState(false);
  const [targetGeneration, setTargetGeneration] = useState(0);

  const finishedRef = useRef(false);
  const hitLocked = useRef(false);
  const countdownEndsAtRef = useRef(0);
  const endTimeRef = useRef(0);

  const targetScale = useRef(new Animated.Value(1)).current;
  const targetOpacity = useRef(new Animated.Value(1)).current;
  const burstScale = useRef(new Animated.Value(1)).current;
  const burstOpacity = useRef(new Animated.Value(0)).current;

  const resetAnimations = useCallback((keepTargetHidden = false) => {
    targetScale.stopAnimation();
    targetOpacity.stopAnimation();
    burstScale.stopAnimation();
    burstOpacity.stopAnimation();

    targetScale.setValue(1);
    targetOpacity.setValue(keepTargetHidden ? 0 : 1);
    burstScale.setValue(1);
    burstOpacity.setValue(0);
  }, [targetScale, targetOpacity, burstScale, burstOpacity]);

  const getRandomPosition = useCallback(
    (size: ArenaSize, previousPosition?: TargetPosition): TargetPosition => {
      const maxX = Math.max(0, size.width - TARGET_SIZE);
      const maxY = Math.max(0, size.height - TARGET_SIZE);

      const minX = Math.min(TARGET_MARGIN, maxX);
      const minY = Math.min(TARGET_MARGIN, maxY);

      const allowedMaxX = Math.max(minX, Math.min(maxX - TARGET_MARGIN, maxX));

      const allowedMaxY = Math.max(minY, Math.min(maxY - TARGET_MARGIN, maxY));

      const randomPosition = (): TargetPosition => ({
        x: minX + Math.random() * (allowedMaxX - minX),
        y: minY + Math.random() * (allowedMaxY - minY),
      });

      if (!previousPosition) {
        return randomPosition();
      }

      let bestPosition = randomPosition();
      let bestDistance = 0;

      for (let attempt = 0; attempt < 20; attempt += 1) {
        const candidate = randomPosition();

        const distance = Math.hypot(
          candidate.x - previousPosition.x,
          candidate.y - previousPosition.y,
        );

        if (distance >= MIN_TARGET_DISTANCE) {
          return candidate;
        }

        if (distance > bestDistance) {
          bestDistance = distance;
          bestPosition = candidate;
        }
      }

      // Small arenas may not allow 130px of movement.
      return bestPosition;
    },
    [],
  );

  const finishGame = useCallback(() => {
    if (finishedRef.current) return;

    finishedRef.current = true;
    hitLocked.current = true;

    setFinished(true);
    setTimeLeft(0);
  }, []);

  useEffect(() => {
    if (finished || countdown === 0) return;

    if (countdownEndsAtRef.current === 0) {
      countdownEndsAtRef.current = Date.now() + COUNTDOWN_DURATION * 1000;
    }

    const updateCountdown = () => {
      const remaining = Math.max(
        0,
        Math.ceil((countdownEndsAtRef.current - Date.now()) / 1000),
      );
      setCountdown(remaining);
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 100);

    return () => clearInterval(interval);
  }, [countdown, finished]);

  // Accurate timer based on an absolute deadline.
  useEffect(() => {
    if (finished || countdown > 0) return;

    endTimeRef.current = Date.now() + GAME_DURATION * 1000;
    const updateTimer = () => {
      const remaining = Math.max(
        0,
        Math.ceil((endTimeRef.current - Date.now()) / 1000),
      );

      setTimeLeft(remaining);

      if (remaining === 0) {
        finishGame();
      }
    };

    updateTimer();

    const interval = setInterval(updateTimer, 200);

    return () => clearInterval(interval);
  }, [countdown, finished, finishGame]);

  const handleArenaLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;

    if (width <= 0 || height <= 0) return;

    setArenaSize((previous) => {
      if (previous.width === width && previous.height === height) {
        return previous;
      }

      return { width, height };
    });

    // Reposition the target if the arena changes size.
    setTargetPosition((previous) => {
      if (previous.x === 0 && previous.y === 0) {
        return getRandomPosition({ width, height });
      }

      const maxX = Math.max(0, width - TARGET_SIZE);
      const maxY = Math.max(0, height - TARGET_SIZE);

      if (previous.x > maxX || previous.y > maxY) {
        return getRandomPosition({ width, height }, previous);
      }

      return previous;
    });
  };

  const handleTargetPress = () => {
    if (finishedRef.current || hitLocked.current) return;

    hitLocked.current = true;

    setScore((current) => current + 1);
    setTargetHit(true);
    setBurstVisible(true);

    targetScale.setValue(1);
    targetOpacity.setValue(1);
    burstScale.setValue(0.8);
    burstOpacity.setValue(0.9);

    Animated.parallel([
      Animated.timing(targetScale, {
        toValue: 1.55,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.timing(targetOpacity, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.timing(burstScale, {
        toValue: 2.8,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.timing(burstOpacity, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start(({ finished: animationFinished }) => {
      if (!animationFinished || finishedRef.current) return;

      const nextPosition = getRandomPosition(arenaSize, targetPosition);

      setTargetPosition(nextPosition);
      setTargetGeneration((generation) => generation + 1);
      setTargetHit(false);
      setBurstVisible(false);

      resetAnimations(true);

      hitLocked.current = false;
    });
  };

  const handlePlayAgain = async () => {
    try {
      await postCurrentUserScore("Target Practice", score);
    } catch (error) {
      console.error("Could not save game score", error);
      Alert.alert(
        "Score not saved",
        "Could not save your score. Please try again.",
      );
      return;
    }

    resetAnimations();

    finishedRef.current = false;
    hitLocked.current = false;

    countdownEndsAtRef.current = Date.now() + COUNTDOWN_DURATION * 1000;

    setScore(0);
    setTimeLeft(GAME_DURATION);
    setFinished(false);
    setCountdown(COUNTDOWN_DURATION);
    setTargetHit(false);
    setBurstVisible(false);

    if (arenaSize.width > 0 && arenaSize.height > 0) {
      setTargetPosition(getRandomPosition(arenaSize));
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["left", "right"]}>
      <GameHeader title="Target Practice" score={score} />

      <TargetStatus score={score} timeLeft={timeLeft} />

      <View style={styles.arena} onLayout={handleArenaLayout}>
        {!finished && countdown > 0 && (
          <TargetCountdown secondsLeft={countdown} />
        )}

        {!finished && countdown === 0 && arenaSize.width > 0 && (
          <TargetMarker
            key={targetGeneration}
            position={targetPosition}
            targetHit={targetHit}
            burstVisible={burstVisible}
            targetScale={targetScale}
            targetOpacity={targetOpacity}
            burstScale={burstScale}
            burstOpacity={burstOpacity}
            onPress={handleTargetPress}
          />
        )}

        {finished && (
          <TargetResultCard score={score} onPlayAgain={handlePlayAgain} />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.screenBackground,
  },
  arena: {
    flex: 1,
    marginHorizontal: 12,
    marginBottom: 12,
    borderRadius: 24,
    backgroundColor: "#EDF1FF",
    borderWidth: 2,
    borderColor: "#DEE5F8",
    overflow: "hidden",
  },
});
