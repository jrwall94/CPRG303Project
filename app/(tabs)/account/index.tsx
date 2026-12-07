import {
  ActivityIndicator,
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import TabHeader from "../../../components/tabHeader";
import { COLORS } from "../../../constants/colors";
import { supabase } from "../../../lib/supabase";
import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";

import { getGameScores, getUserName, type GameScore } from "@/lib/db";
import { router, useFocusEffect } from "expo-router";

const GRADIENT = ["#7837C9", "#476CEB", "#08B6B9"] as const;

export default function AccountScreen() {
  const [session, setSession] = useState<Session | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [scores, setScores] = useState<GameScore[]>([]);
  const [scoresLoading, setScoresLoading] = useState(false);
  
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => setSession(nextSession),
    );

    return () => listener.subscription.unsubscribe();
  }, []);
  useFocusEffect(
    useCallback(() => {
      const userId = session?.user.id;
      if (!userId) {
        setScoresLoading(false);
        return;
      }

      let cancelled = false;
      setScoresLoading(true);

      Promise.all([getUserName(userId), getGameScores(userId)])
        .then(([name, userScores]) => {
          if (!cancelled) {
            setUsername(name);
            setScores(userScores);
          }
        })
        .catch((error) => {
          console.error("Could not load account data", error);
        })
        .finally(() => {
          if (!cancelled) {
            setScoresLoading(false);
          }
        });

      return () => {
        cancelled = true;
      };
    }, [session?.user.id]),
  );

  const handleProfilePress = () => {
    router.navigate("/(tabs)/account/editProfile");
  };

  async function onLogOut() {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("Could not log out", error);
      return;
    }
    setUsername(null);
    setScores([]);
    router.replace("/login");
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["left", "right"]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <TabHeader title="Account" showLogo={false} />

        {/* Account content */}
        <View style={styles.content}>
          <Text style={styles.username}>{username ?? "Guest"}</Text>
          <Text style={styles.sectionTitle}>Your scores</Text>

          <View style={styles.scoreList}>
            {scoresLoading ? (
              <View style={styles.scoresLoading}>
                <ActivityIndicator size="small" color="#3B67E8" />
                <Text style={styles.scoresLoadingText}>
                  loading your scores
                </Text>
              </View>
            ) : (
              scores.map((item, index) => (
                <View
                  key={`${item.game_name}-${index}`}
                  style={styles.scoreCard}
                >
                  <View style={styles.scoreDetails}>
                    <Text style={styles.gameTitle}>{item.game_name}</Text>
                    <Text style={styles.personalBest}>Personal best</Text>
                  </View>
                  <View style={styles.scoreValueWrap}>
                    <Text style={styles.scoreValue}>
                      {item.score.toLocaleString()}
                    </Text>
                    <Text style={styles.pointsLabel}>POINTS</Text>
                  </View>
                </View>
              ))
            )}
          </View>

          <View style={styles.actions}>
            <Pressable
              onPress={handleProfilePress}
              style={({ pressed }) => [
                styles.actionButton,
                pressed && styles.pressed,
              ]}
            >
              <LinearGradient colors={GRADIENT} style={styles.actionGradient}>
                <Text style={styles.actionText}>Edit Profile</Text>
              </LinearGradient>
            </Pressable>
            <Pressable
              onPress={onLogOut}
              style={({ pressed }) => [
                styles.actionButton,
                pressed && styles.pressed,
              ]}
            >
              <LinearGradient colors={GRADIENT} style={styles.actionGradient}>
                <Text style={styles.actionText}>Log Out</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F3F7FF",
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 31,
    paddingTop: 31,
    paddingBottom: 38,
  },
  username: {
    fontSize: 27,
    fontWeight: "800",
    color: "#233E69",
    marginBottom: 34,
  },
  sectionTitle: {
    fontSize: 25,
    fontWeight: "800",
    color: "#233E69",
    marginBottom: 19,
  },
  scoreList: {
    gap: 13,
  },
  scoresLoading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 20,
  },
  scoresLoadingText: {
    color: "#60799F",
    fontSize: 14,
    fontWeight: "600",
  },
  scoreCard: {
    minHeight: 85,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#DCE6FF",
    backgroundColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 16,
    paddingVertical: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  scoreDetails: {
    gap: 3,
  },
  gameTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#2E4D7A",
  },
  personalBest: {
    fontSize: 14,
    color: "#60799F",
  },
  scoreValueWrap: {
    alignItems: "flex-end",
    gap: 3,
  },
  scoreValue: {
    fontSize: 22,
    fontWeight: "800",
    color: "#3B67E8",
  },
  pointsLabel: {
    fontSize: 11,
    letterSpacing: 1.5,
    color: "#58719A",
  },
  actions: {
    flexDirection: "row",
    gap: 14,
    marginTop: 15,
  },
  actionButton: {
    flex: 1,
    borderRadius: 17,
    overflow: "hidden",
    minHeight: 61,
    shadowColor: "#4B5DAB",
    shadowOpacity: 0.16,
    shadowRadius: 13,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  actionGradient: {
    flex: 1,
    minHeight: 61,
    alignItems: "center",
    justifyContent: "center",
  },
  actionText: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.white,
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
});
