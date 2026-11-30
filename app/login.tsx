import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import { z } from "zod";
import TabHeader from "../components/tabHeader";
import { COLORS } from "../constants/colors";
import { supabase } from "../lib/supabase";

const signInSchema = z.object({
  email: z.string().min(1, "Email is required").email("Invalid email format"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(6, "Password must be at least 6 characters"),
});

const signUpSchema = signInSchema.extend({
  username: z
    .string()
    .min(2, "Username must be at least 2 characters")
    .max(20, "Username must be at most 20 characters"),
});

type FieldErrors = {
  username?: string;
  email?: string;
  password?: string;
};

function logAndAlert(title: string, userMessage: string, error?: unknown) {
  if (error) {
    console.error(title, error);
  }
  Alert.alert(title, userMessage);
}

function getFieldErrors(error: z.ZodError): FieldErrors {
  const fieldErrors: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (key === "username" || key === "email" || key === "password") {
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
  }
  return fieldErrors;
}

export default function LoginScreen() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  async function saveProfile(userId: string, name: string, mail: string) {
    const withEmail = await supabase.from("profiles").insert({
      id: userId,
      username: name,
      email: mail,
    });

    if (!withEmail.error) {
      return;
    }

    const message = withEmail.error.message.toLowerCase();
    if (message.includes("duplicate")) {
      return;
    }

    if (message.includes("email")) {
      const withoutEmail = await supabase.from("profiles").insert({
        id: userId,
        username: name,
      });

      if (
        withoutEmail.error &&
        !withoutEmail.error.message.toLowerCase().includes("duplicate")
      ) {
        throw new Error(withoutEmail.error.message);
      }
      return;
    }

    throw new Error(withEmail.error.message);
  }

  async function isEmailRegistered(mail: string) {
    const { data, error } = await supabase
      .from("profiles")
      .select("id")
      .eq("email", mail)
      .maybeSingle();

    if (error) {
      return null;
    }

    return Boolean(data);
  }

  const handleSignIn = async () => {
    const parsed = signInSchema.safeParse({
      email: email.trim(),
      password,
    });

    if (!parsed.success) {
      setFieldErrors(getFieldErrors(parsed.error));
      return;
    }

    setFieldErrors({});

    try {
      setBusy(true);
      const mail = parsed.data.email.toLowerCase();
      const registered = await isEmailRegistered(mail);
      const { error } = await supabase.auth.signInWithPassword({
        email: mail,
        password: parsed.data.password,
      });

      if (error) {
        if (!registered) {
          Alert.alert(
            "Not registered",
            "This email is not registered. Please tap Sign Up first.",
          );
          return;
        }

        Alert.alert(
          "Wrong password",
          "The password is incorrect. Please try again, or tap Forgot Password.",
        );
        return;
      }

      router.replace("/");
    } catch (error) {
      logAndAlert(
        "Sign in failed",
        "Could not sign in. Please try again.",
        error,
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSignUp = async () => {
    const name = username.trim();
    const mail = email.trim().toLowerCase();
    const parsed = signUpSchema.safeParse({
      username: name,
      email: mail,
      password,
    });

    if (!parsed.success) {
      setFieldErrors(getFieldErrors(parsed.error));
      return;
    }

    setFieldErrors({});

    try {
      setBusy(true);
      const { data, error } = await supabase.auth.signUp({
        email: mail,
        password,
        options: { data: { username: name } },
      });

      if (error) {
        const alreadyRegistered = error.message.toLowerCase().includes("already");
        Alert.alert(
          alreadyRegistered ? "Already registered" : "Sign up failed",
          alreadyRegistered
            ? "This email is already registered. Please tap Sign In."
            : "Could not create your account. Please try again.",
        );
        if (!alreadyRegistered) {
          console.error("Sign up failed", error.message);
        }
        return;
      }

      if (data.session) {
        await supabase.auth.setSession({
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
        });
      }

      if (data.user) {
        await saveProfile(data.user.id, name, mail);
      }

      router.replace("/");
    } catch (error) {
      logAndAlert(
        "Sign up failed",
        "Could not create your account. Please try again.",
        error,
      );
    } finally {
      setBusy(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      Alert.alert("Forgot Password", "Please enter your email first.");
      return;
    }

    try {
      setBusy(true);
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim());

      if (error) {
        logAndAlert(
          "Forgot Password",
          "Could not send a reset email. Use an email you can open, and make sure this account is registered.",
          error,
        );
        return;
      }

      Alert.alert(
        "Forgot Password",
        `If an account exists for ${email.trim()}, a reset email will be sent.`,
      );
    } catch (error) {
      logAndAlert(
        "Forgot Password",
        "Could not send a reset email. Please try again.",
        error,
      );
    } finally {
      setBusy(false);
    }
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
          <TabHeader title="Login" />

          <View style={styles.content}>
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Ionicons name="person-outline" size={16} color="#00B9B9" />
                <Text style={styles.label}>Username</Text>
              </View>
              <TextInput
                style={[styles.inputShell, styles.textInput]}
                placeholder="Needed for Sign Up"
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

            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Ionicons name="mail-outline" size={16} color="#00B9B9" />
                <Text style={styles.label}>Email</Text>
              </View>
              <TextInput
                style={[styles.inputShell, styles.textInput]}
                placeholder="Enter your email"
                placeholderTextColor={COLORS.placeholder}
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  setFieldErrors((current) => ({ ...current, email: undefined }));
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!busy}
              />
              {fieldErrors.email ? (
                <Text style={styles.errorText}>{fieldErrors.email}</Text>
              ) : null}
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Ionicons name="lock-closed-outline" size={16} color="#8535C7" />
                <Text style={styles.label}>Password</Text>
              </View>
              <View style={[styles.inputShell, styles.passwordContainer]}>
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Enter your password"
                  placeholderTextColor={COLORS.placeholder}
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    setFieldErrors((current) => ({
                      ...current,
                      password: undefined,
                    }));
                  }}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  editable={!busy}
                />
                <Pressable
                  onPress={() => setShowPassword(!showPassword)}
                  hitSlop={10}
                >
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color={COLORS.placeholder}
                  />
                </Pressable>
              </View>
              {fieldErrors.password ? (
                <Text style={styles.errorText}>{fieldErrors.password}</Text>
              ) : null}
            </View>

            <View style={styles.buttonRow}>
              <Pressable
                disabled={busy}
                style={({ pressed }) => [
                  styles.signUpButton,
                  pressed && styles.pressed,
                  busy && styles.busy,
                ]}
                onPress={handleSignUp}
              >
                <Text style={styles.signUpText}>Sign Up</Text>
              </Pressable>

              <Pressable
                disabled={busy}
                style={({ pressed }) => [
                  styles.signInButton,
                  pressed && styles.pressed,
                  busy && styles.busy,
                ]}
                onPress={handleSignIn}
              >
                <LinearGradient
                  colors={["#8534C5", "#5364E5", "#00B7BC"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.signInGradient}
                >
                  <Text style={styles.signInText}>Sign In</Text>
                  <Ionicons
                    name="arrow-forward"
                    size={25}
                    color={COLORS.white}
                  />
                </LinearGradient>
              </Pressable>
            </View>

            <Pressable
              disabled={busy}
              style={styles.forgotButton}
              onPress={handleForgotPassword}
            >
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </Pressable>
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
  buttonRow: {
    flexDirection: "row",
    gap: 14,
    marginTop: 1,
  },
  signUpButton: {
    flex: 1,
    height: 61,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: "#DDE4FF",
    backgroundColor: "#EAEFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  signUpText: {
    fontSize: 20,
    fontWeight: "900",
    color: "#4861E8",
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
  forgotButton: {
    alignSelf: "center",
    marginTop: 74,
  },
  forgotText: {
    color: "#4057D7",
    fontSize: 15,
    fontWeight: "800",
    textDecorationLine: "underline",
  },
  errorText: {
    marginTop: 8,
    color: "#C62828",
    fontSize: 13,
    fontWeight: "700",
  },
});
