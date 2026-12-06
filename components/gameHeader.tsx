import { Alert, Pressable, StatusBar, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { COLORS, HEADER_GRADIENT } from "../constants/colors";
import { postScores } from "@/lib/db";
import { supabase } from "@/lib/supabase";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";

type GameHeaderProps = {
  title: string;
  score: number;
};

export default function GameHeader({ title, score }: GameHeaderProps) {
  const insets = useSafeAreaInsets();

  const [session, setSession] = useState<Session | null>(null);
    
    useEffect(() => {
      supabase.auth.getSession().then(({ data }) => setSession(data.session));
      const { data: listener } = supabase.auth.onAuthStateChange(
        (_event, nextSession) => setSession(nextSession),
      );
  
      return () => listener.subscription.unsubscribe();
    }, []);

  async function handleBack() {
    try {
      await postScores(title, score, session?.user.id ?? null);
      router.back();
    } catch (error) {
      console.error("Could not save game score", error);
      Alert.alert(
        "Score not saved",
        "Could not save your score. Please try again.",
      );
    }
  }

  async function handleLeaderboard() {
    try {
      await postScores(title, score, session?.user.id ?? null);
      router.navigate({
        pathname: "/leaderboard",
        params: { game: title },
      });
    } catch (error) {
      console.error("Could not save game score", error);
      Alert.alert(
        "Score not saved",
        "Could not save your score. Please try again.",
      );
    }
  }

  return (
    <>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={HEADER_GRADIENT}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[
          styles.header,
          { height: 100 + insets.top, paddingTop: insets.top },
        ]}
      >
        <View style={styles.controls}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => handleBack()}
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="arrow-back" size={24} color={COLORS.white} />
          </Pressable>

          <Text style={styles.title}>{title}</Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open leaderboard"
            onPress={handleLeaderboard}
            style={({ pressed }) => [
              styles.controlButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.trophy}>🏆</Text>
          </Pressable>
        </View>
      </LinearGradient>
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    width: "100%",
    justifyContent: "flex-end",
    paddingHorizontal: 24,
    paddingBottom: 22,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  controlButton: {
    width: 53,
    height: 53,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.5)",
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    flex: 1,
    color: COLORS.white,
    fontSize: 28,
    fontWeight: "800",
    textAlign: "center",
  },
  trophy: {
    fontSize: 25,
  },
  pressed: {
    opacity: 0.75,
  },
});
