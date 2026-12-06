import { supabase } from "./supabase";
import type { Session } from "@supabase/supabase-js";

export type GameScore = {
  game_name: string;
  score: number;
  session: Session;
};

export async function getUserName(
  userId: string,
) {
  const { data, error } = await supabase
    .from("profiles")
    .select(
      `
      username
    `,
    )
    .eq("id", userId);

  if (error) throw error;

  return data[0].username;
}

export async function getGameScores(
  userId: string,
): Promise<GameScore[]> {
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

  return ((data ?? []) as unknown as GameScore[])
    .filter((row) => row.score !== null);
}

export async function postScores(
  gameName: string,
  score: number,
  session: Session | null,
) {
    
  if (session == null) {
      return null;
  }
  const user = session?.user;

  const { data, count } = await supabase
  .from("scores")
  .select(
    `
    score
    `,
  ).eq("user_id", user.id)
  .eq("game_name", gameName);
  
  if(count == null) {
    const { error } = await supabase
    .from("scores")
    .insert([{user_id: user.id, game_name: gameName, score: score}]);
  }

  if(data != null && data[0].score < score){
    const { error } = await supabase
    .from("scores")
    .update({ score: score })
    .eq("user_id", user.id)
    .eq("game_name", gameName);
  }
}