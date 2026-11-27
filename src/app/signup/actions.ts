"use server";

import { redirect } from "next/navigation";
import { signUp, AuthError } from "@/lib/server/auth";
import { track } from "@/lib/data/analytics";

export interface ActionState {
  error?: string;
}

export async function signupAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");
  const fullName = String(formData.get("fullName") || "");

  try {
    const user = await signUp({ email, password, fullName, role: "parent" });
    await track("parent_signup", {}, user.id);
    redirect("/onboarding");
  } catch (err) {
    if (err instanceof AuthError) return { error: err.message };
    throw err;
  }
}
