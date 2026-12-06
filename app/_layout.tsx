import { useEffect, useState } from "react";
import { Stack, router, useSegments } from "expo-router";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";

export default function RootLayoutNav() {
  const segments = useSegments();
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    async function loadSession() {
      const { data } = await supabase.auth.getSession();

      if (!data.session) {
        setSession(null);
        return;
      }

      const { data: userData, error } = await supabase.auth.getUser();
      if (error || !userData.user) {
        await supabase.auth.signOut();
        setSession(null);
        return;
      }

      setSession(data.session);
    }

    loadSession();

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session === undefined) {
      return;
    }

    const onLogin = segments[0] === "login";

    if (!session && !onLogin) {
      router.replace("/login");
    }
  }, [session, segments]);

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="coinGame" options={{ headerShown: false }} />
      <Stack.Screen name="dogQuiz" options={{ headerShown: false }} />
      <Stack.Screen name="targetPractice" options={{ headerShown: false }} />
      <Stack.Screen name="memoryMatch" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ headerShown: false }} />
    </Stack>
  );
}
