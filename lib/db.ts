import { supabase } from "./supabase";

export type GameScore = {
  game_name: string;
  score: number;
};

export async function getUserName(userId: string): Promise<string | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw error;

  return data?.username ?? null;
}

export async function getGameScores(userId: string): Promise<GameScore[]> {
  const { data, error } = await supabase
    .from("scores")
    .select(
      `
      game_name,
      score
    `,
    )
    .eq("user_id", userId);

  if (error) throw error;

  return ((data ?? []) as unknown as GameScore[]).filter(
    (row) => row.score !== null,
  );
}

export async function postScores(
  gameName: string,
  score: number,
  userId: string | null,
): Promise<void> {
  if (!userId || score < 0) {
    return;
  }

  const { data, error: selectError } = await supabase
    .from("scores")
    .select("score")
    .eq("user_id", userId)
    .eq("game_name", gameName)
    .maybeSingle();

  if (selectError) throw selectError;

  if (!data) {
    const { error: insertError } = await supabase
      .from("scores")
      .insert({ user_id: userId, game_name: gameName, score });

    if (insertError) throw insertError;
    return;
  }

  const isBetterScore =
    gameName === "Memory Match" ? score < data.score : score > data.score;

  if (typeof data.score === "number" && isBetterScore) {
    const { error: updateError } = await supabase
      .from("scores")
      .update({ score })
      .eq("user_id", userId)
      .eq("game_name", gameName);

    if (updateError) throw updateError;
  }
}

export async function postCurrentUserScore(
  gameName: string,
  score: number,
): Promise<void> {
  const { data, error } = await supabase.auth.getSession();

  if (error) throw error;

  await postScores(gameName, score, data.session?.user.id ?? null);
}
