// app/(tabs)/courses/_layout.tsx
import { Stack } from "expo-router";

export default function AccountLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          title: "Account",
          headerShown: false, // Hide header since tabs already have one, or set to true if you want it
        }}
      />
      <Stack.Screen
        name="editProfile"
        options={{
          title: "Edit profile",
          headerShown: false,
        }}
      />
    </Stack>
  );
}
