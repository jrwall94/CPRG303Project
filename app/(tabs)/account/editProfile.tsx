import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import TabHeader from "../../../components/tabHeader";
import { COLORS } from "../../../constants/colors";
import { supabase } from "../../../lib/supabase";
import type { Session } from "@supabase/supabase-js";

type FieldErrors = {
  username?: string;
};

export default function EditProfileScreen() {
  const [session, setSession] = useState<Session | null>(null);
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => setSession(nextSession),
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session?.user.id) {
      return;
    }

    supabase
      .from("profiles")
      .select("username")
      .eq("id", session.user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) {
          console.error("Could not load profile", error);
          return;
        }
        setUsername(data?.username ?? "");
      });
  }, [session?.user.id]);

  const handleSubmit = async () => {
    const user = session?.user;
    const nextUsername = username.trim();

    if (!user) {
      Alert.alert("Not signed in", "Please sign in again.");
      return;
    }

    if (nextUsername.length < 2 || nextUsername.length > 20) {
      setFieldErrors({
        username: "Username must be between 2 and 20 characters",
      });
      return;
    }

    setBusy(true);
    setFieldErrors({});

    const { error } = await supabase
      .from("profiles")
      .update({ username: nextUsername })
      .eq("id", user.id);

    setBusy(false);

    if (error) {
      console.error("Could not update profile", error);
      Alert.alert("Update failed", "Could not save your profile.");
      return;
    }

    router.back();
  };

  return (
    <SafeAreaView style={styles.container} edges={["left", "right"]}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          <TabHeader
            title="Edit Profile"
            onBack={() => router.back()}
            showLogo={false}
          />

          <View style={styles.content}>
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Ionicons name="person-outline" size={16} color="#00B9B9" />
                <Text style={styles.label}>Username</Text>
              </View>
              <TextInput
                style={[styles.inputShell, styles.textInput]}
                placeholder="Enter New Username"
                placeholderTextColor={COLORS.placeholder}
                value={username}
                onChangeText={(text) => {
                  setUsername(text);
                  setFieldErrors((current) => ({ ...current, username: undefined }));
                }}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!busy}
              />
              {fieldErrors.username ? (
                <Text style={styles.errorText}>{fieldErrors.username}</Text>
              ) : null}
            </View>

            <View>
            <Pressable
              disabled={busy}
              style={({ pressed }) => [
                styles.signInButton,
                pressed && styles.pressed,
                busy && styles.busy,
              ]}
              onPress={handleSubmit}
            >
              <LinearGradient
                colors={["#8534C5", "#5364E5", "#00B7BC"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.signInGradient}
              >
                <Text style={styles.signInText}>Save Changes</Text>
                <Ionicons
                  name="arrow-forward"
                  size={25}
                  color={COLORS.white}
                />
              </LinearGradient>
            </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.screenBackground,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  content: {
    flex: 1,
    paddingHorizontal: 41,
    paddingTop: 47,
  },
  inputGroup: {
    marginBottom: 29,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    marginBottom: 17,
  },
  label: {
    color: COLORS.label,
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  inputShell: {
    height: 53,
    width: "100%",
    borderRadius: 30,
    borderWidth: 2,
    borderColor: "#DFE6FF",
    backgroundColor: "#F0F4FF",
  },
  textInput: {
    paddingHorizontal: 23,
    fontSize: 16,
    color: COLORS.inputText,
  },
  passwordContainer: {
    paddingLeft: 23,
    paddingRight: 19,
    flexDirection: "row",
    alignItems: "center",
  },
  passwordInput: {
    flex: 1,
    fontSize: 16,
    color: COLORS.inputText,
  },
  signInButton: {
    flex: 1,
    height: 61,
    borderRadius: 15,
    overflow: "hidden",
    elevation: 5,
    shadowColor: "#6573B5",
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
  },
  signInGradient: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  signInText: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: "900",
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
  },
  busy: {
    opacity: 0.6,
  },
  errorText: {
    marginTop: 8,
    color: "#C62828",
    fontSize: 13,
    fontWeight: "700",
  },
});
