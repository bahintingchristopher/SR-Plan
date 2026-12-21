import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { normalizePlanFormData } from "@/lib/plan";
import PlanForm from "./plan-form";

export default async function HomePage() {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();

  if (!userData.user) {
    redirect("/login");
  }

  const { data: plan } = await supabase
    .from("plans")
    .select("form_data")
    .eq("user_id", userData.user.id)
    .maybeSingle();

  const initialData = normalizePlanFormData((plan as any)?.form_data);

  return <PlanForm initialData={initialData} />;
}
