"use server";

import { redirect } from "next/navigation";
import { signUp, hasAdmin, AuthError } from "@/lib/server/auth";

export interface ActionState {
  error?: string;
}

export async function createFirstAdminAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (await hasAdmin()) {
    return { error: "An admin account already exists. Ask an existing admin to invite you." };
  }
  const email = String(formData.get("email") || "");
  const password = String(formData.get("password") || "");
  const fullName = String(formData.get("fullName") || "");

  try {
    await signUp({ email, password, fullName, role: "admin" });
  } catch (err) {
    if (err instanceof AuthError) return { error: err.message };
    throw err;
  }
  redirect("/admin");
}
