"use server";

"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { normalizePlanFormData } from "@/lib/plan";

export type SavePlanState = {
  status: "idle" | "saved" | "error";
  message: string;
};

export async function savePlanAction(
  _previous: SavePlanState,
  formData: FormData,
): Promise<SavePlanState> {
  const raw = formData.get("payload");
  if (typeof raw !== "string") {
    return { status: "error", message: "Missing plan data." };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { status: "error", message: "Invalid plan data." };
  }

  const plan = normalizePlanFormData(parsed);
  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError || !userData.user) {
    return { status: "error", message: "You must be signed in to save." };
  }

  const { error } = await supabase.from("plans").upsert(
    {
      user_id: userData.user.id,
      title: "Self-Reliance Plan",
      form_data: plan,
      updated_at: new Date().toISOString(),
    } as any,
    { onConflict: "user_id" },
  );

  if (error) {
    return { status: "error", message: error.message };
  }

  revalidatePath("/");
  return { status: "saved", message: "Saved to server." };
}
