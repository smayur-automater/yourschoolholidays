"use server";

import { redirect } from "next/navigation";
import { signIn, AuthError } from "@/lib/server/auth";

export interface ActionState {
  error?: string;
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");
  const next = String(formData.get("next") || "");

  try {
    const user = await signIn(email, password);
    if (next) redirect(next);
    if (user.role === "vendor") redirect("/vendor/dashboard");
    if (user.role === "admin") redirect("/admin");
    redirect("/explore");
  } catch (err) {
    if (err instanceof AuthError) return { error: err.message };
    throw err;
  }
}
