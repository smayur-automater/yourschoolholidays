import "server-only";
import { nanoid } from "nanoid";
import { db, saveDb } from "@/lib/server/jsonStore";
import { createSessionCookie, clearSessionCookie, getSessionUserId, hashPassword, verifyPassword } from "@/lib/server/localAuth";
import type { AppUser, UserRole } from "@/lib/types/domain";

/**
 * Unified auth surface used by every page/action in the app. Today this is
 * backed by the local dev store (src/lib/server/jsonStore.ts) with real
 * bcrypt-hashed passwords and signed session cookies — not a mock. Once a
 * Supabase project is connected, this module is the single seam to swap for
 * supabase.auth.* calls; every caller (pages, server actions) stays the same.
 */

export class AuthError extends Error {}

export async function signUp(input: { email: string; password: string; fullName: string; role: UserRole }): Promise<AppUser> {
  const email = input.email.trim().toLowerCase();
  if (!email || !input.password || input.password.length < 8) {
    throw new AuthError("Password must be at least 8 characters.");
  }
  const store = db();
  if (store.users.some((u) => u.email === email)) {
    throw new AuthError("An account with this email already exists.");
  }
  const user = {
    id: nanoid(),
    email,
    role: input.role,
    fullName: input.fullName.trim(),
    createdAt: new Date().toISOString(),
    passwordHash: await hashPassword(input.password),
  };
  store.users.push(user);
  saveDb();
  await createSessionCookie(user.id);
  const { passwordHash, ...publicUser } = user;
  void passwordHash;
  return publicUser;
}

export async function signIn(email: string, password: string): Promise<AppUser> {
  const store = db();
  const user = store.users.find((u) => u.email === email.trim().toLowerCase());
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    throw new AuthError("Invalid email or password.");
  }
  await createSessionCookie(user.id);
  const { passwordHash, ...publicUser } = user;
  void passwordHash;
  return publicUser;
}

export async function signOut() {
  await clearSessionCookie();
}

export async function getCurrentUser(): Promise<AppUser | null> {
  const userId = await getSessionUserId();
  if (!userId) return null;
  const store = db();
  const user = store.users.find((u) => u.id === userId);
  if (!user) return null;
  const { passwordHash, ...publicUser } = user;
  void passwordHash;
  return publicUser;
}

export async function hasAdmin(): Promise<boolean> {
  return db().users.some((u) => u.role === "admin");
}

export async function requireUser(role?: UserRole): Promise<AppUser> {
  const user = await getCurrentUser();
  if (!user) throw new AuthError("Not signed in.");
  if (role && user.role !== role) throw new AuthError("Not authorised.");
  return user;
}
