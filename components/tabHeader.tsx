import {
  Image,
  Text,
  StyleSheet,
  StatusBar,
  Pressable,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { HEADER_GRADIENT } from "../constants/colors";

export default function TabHeader({
  title,
  onBack,
  showLogo = true,
  showTitle = true,
}: {
  title: string;
  onBack?: () => void;
  showLogo?: boolean;
  showTitle?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const headerHeight =
    (showLogo && showTitle ? 190 : showLogo ? 150 : 112) + insets.top;

  return (
    <>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={HEADER_GRADIENT}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[
          styles.header,
          { height: headerHeight, paddingTop: insets.top },
        ]}
      >
        <View pointerEvents="none" style={[styles.orb, styles.topOrb]} />
        <View pointerEvents="none" style={[styles.orb, styles.bottomOrb]} />
        {onBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back to account"
            onPress={onBack}
            style={({ pressed }) => [
              styles.backButton,
              { top: insets.top + 8 },
              pressed && styles.backButtonPressed,
            ]}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </Pressable>
        ) : null}
        {showLogo ? (
          <View style={styles.logoFrame}>
            <Image
              source={require("../images/gooplogo.png")}
              style={styles.logo}
              resizeMode="contain"
              accessible
              accessibilityLabel="Goop logo"
            />
          </View>
        ) : null}
        {showTitle ? (
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
        ) : null}
      </LinearGradient>
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 24,
    overflow: "hidden",
  },
  orb: {
    position: "absolute",
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  topOrb: {
    width: 190,
    height: 190,
    top: -105,
    right: -48,
  },
  bottomOrb: {
    width: 130,
    height: 130,
    bottom: -84,
    left: -28,
  },
  backButton: {
    position: "absolute",
    left: 18,
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  backButtonPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.96 }],
  },
  logoFrame: {
    width: 112,
    height: 112,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 34,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.58)",
    backgroundColor: "rgba(255,255,255,0.2)",
    shadowColor: "#17145B",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 14,
    elevation: 7,
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 30,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "900",
    letterSpacing: 2,
    marginTop: 10,
    maxWidth: "90%",
    textShadowColor: "rgba(20,25,90,0.3)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 5,
  },
});
