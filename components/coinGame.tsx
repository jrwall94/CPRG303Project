import { Animated, Button, Easing, StyleSheet, Text, View, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import GameHeader from "./gameHeader";
import { COLORS } from "../constants/colors";
import { useEffect, useState } from "react";

type GamePlaceholderProps = {
  title: string;
};

export default function CoinGame({ title }: GamePlaceholderProps) {
  const [scores, setScores] = useState({ current: 0, maximum: 0 });
  const [flipAnimation] = useState(() => new Animated.Value(0));
  const [flip,setFlip] = useState('');

  useEffect(() => {
    return () => flipAnimation.stopAnimation();
  }, [flipAnimation]);

  function getFlip(){
    const randNum =Math.floor(Math.random()*2);
    if (randNum==0){
      return 'heads'
    }else{
      return 'tails'
    }
  }
  
  function flipHandler(choice:string){
    const flip = getFlip();
    setFlip(flip)
    flipAnimation.stopAnimation();
    flipAnimation.setValue(0);
    Animated.timing(flipAnimation, {
      toValue: 1,
      duration: 450,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    setScores((currentScores) => {
      const current = choice === flip ? currentScores.current + 1 : 0;
      return {
        current,
        maximum: Math.max(currentScores.maximum, current),
      };
    });
  }
  return (
    <SafeAreaView style={styles.container} edges={["left", "right"]}>
      <GameHeader title={title} score={scores.maximum} />
      <View style={styles.content}>
        <View style={styles.scoreRow}>
          <View style={styles.scoreCard}>
            <Text style={styles.scoreLabel}>Current score</Text>
            <Text style={styles.scoreValue}>{scores.current}</Text>
          </View>
          <View style={styles.scoreCard}>
            <Text style={styles.scoreLabel}>High score</Text>
            <Text style={styles.scoreValue}>{scores.maximum}</Text>
          </View>
        </View>

        <Text style={styles.message}>How many coin flips can you predict?</Text>
        <View style={styles.coinBox}>
          {flip === "" ? null : (
            <Animated.View
              style={[
                styles.coinAnimation,
                {
                  transform: [
                    { perspective: 700 },
                    {
                      rotateY: flipAnimation.interpolate({
                        inputRange: [0, 1],
                        outputRange: ["0deg", "720deg"],
                      }),
                    },
                    {
                      scaleX: flipAnimation.interpolate({
                        inputRange: [0, 0.5, 1],
                        outputRange: [1, 0.12, 1],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Image
                source={
                  flip === "tails"
                    ? require("../images/tails.jpg")
                    : require("../images/heads.jpg")
                }
                style={styles.coinImage}
                resizeMode="contain"
              />
            </Animated.View>
          )}
        </View>
        <Text style={styles.result}>
          {flip === "" ? "Make your choice" : `The coin landed on ${flip}`}
        </Text>
        <View style={styles.buttons}>
          <Button title="Heads" onPress={() => flipHandler('heads')}/>
          <Button title="Tails" onPress={() => flipHandler('tails')}/>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.screenBackground,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    gap: 14,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  scoreRow: {
    width: "100%",
    flexDirection: "row",
    gap: 12,
    marginBottom: 8,
  },
  scoreCard: {
    flex: 1,
    minHeight: 76,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#DCE6FF",
    shadowColor: "#203653",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 2,
  },
  scoreLabel: {
    color: "#7182A0",
    fontSize: 13,
    fontWeight: "700",
  },
  scoreValue: {
    color: COLORS.heading,
    fontSize: 26,
    fontWeight: "900",
    marginTop: 2,
  },
  message: {
    fontSize: 20,
    color: COLORS.heading,
    fontWeight: "800",
  },
  coinBox: {
    width: 210,
    height: 210,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.white,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#DCE6FF",
    shadowColor: "#203653",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  coinImage: {
    width: 180,
    height: 180,
  },
  coinAnimation: {
    backfaceVisibility: "hidden",
  },
  result: {
    color: "#5968DF",
    fontSize: 16,
    fontWeight: "700",
  },
  buttons: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
  }
});
