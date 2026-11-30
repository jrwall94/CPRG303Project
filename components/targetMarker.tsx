import { useEffect } from "react";
import { Animated, Pressable, StyleSheet, View } from "react-native";

export const TARGET_SIZE = 76;

export type TargetPosition = {
  x: number;
  y: number;
};

type TargetMarkerProps = {
  position: TargetPosition;
  targetHit: boolean;
  burstVisible: boolean;
  targetScale: Animated.Value;
  targetOpacity: Animated.Value;
  burstScale: Animated.Value;
  burstOpacity: Animated.Value;
  onPress: () => void;
};

export default function TargetMarker({
  position,
  targetHit,
  burstVisible,
  targetScale,
  targetOpacity,
  burstScale,
  burstOpacity,
  onPress,
}: TargetMarkerProps) {
  useEffect(() => {
    targetOpacity.setValue(1);
  }, [targetOpacity]);

  return (
    <>
      {burstVisible && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.burst,
            {
              left: position.x - 8,
              top: position.y - 8,
              opacity: burstOpacity,
              transform: [{ scale: burstScale }],
            },
          ]}
        />
      )}
      <Animated.View
        style={[
          styles.targetWrap,
          {
            left: position.x,
            top: position.y,
            opacity: targetOpacity,
            transform: [{ scale: targetScale }],
          },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Hit target"
          accessibilityHint="Tap to score a point"
          accessibilityState={{ disabled: targetHit }}
          disabled={targetHit}
          onPress={onPress}
          style={({ pressed }) => [
            styles.target,
            targetHit && styles.targetHit,
            pressed && styles.targetPressed,
          ]}
        >
          <View style={styles.ringOuter}>
            <View style={styles.ringInner}>
              <View style={styles.targetCenter} />
            </View>
          </View>
        </Pressable>
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  targetWrap: {
    position: "absolute",
    width: TARGET_SIZE,
    height: TARGET_SIZE,
  },
  target: {
    width: TARGET_SIZE,
    height: TARGET_SIZE,
    borderRadius: TARGET_SIZE / 2,
    backgroundColor: "#5C64E8",
    borderWidth: 5,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    shadowColor: "#433BA1",
    shadowOpacity: 0.25,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 4 },
  },
  targetHit: {
    backgroundColor: "#FFB52E",
  },
  targetPressed: {
    opacity: 0.85,
  },
  ringOuter: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  ringInner: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#EC5E78",
    alignItems: "center",
    justifyContent: "center",
  },
  targetCenter: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#FFFFFF",
  },
  burst: {
    position: "absolute",
    width: TARGET_SIZE + 16,
    height: TARGET_SIZE + 16,
    borderRadius: (TARGET_SIZE + 16) / 2,
    borderWidth: 8,
    borderColor: "#FFC14D",
  },
});
