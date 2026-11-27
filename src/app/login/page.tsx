"use client";

import { Suspense, useActionState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { loginAction, type ActionState } from "./actions";
import { AuthShell } from "@/components/layout/AuthShell";
import { Label, Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

const initialState: ActionState = {};

function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);
  const params = useSearchParams();
  const next = params.get("next") ?? "";

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" />
      </div>
      <div>
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" required autoComplete="current-password" placeholder="••••••••" />
      </div>
      {state?.error && <p className="text-sm text-danger-500">{state.error}</p>}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Logging in…" : "Log in"}
      </Button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <AuthShell title="Welcome back" subtitle="Log in to find your family's next activity.">
      <Suspense>
        <LoginForm />
      </Suspense>
      <p className="mt-5 text-center text-sm text-ink-500">
        New here?{" "}
        <Link href="/signup" className="font-semibold text-brand-600 hover:underline">
          Create a parent account
        </Link>
      </p>
      <p className="mt-2 text-center text-sm text-ink-500">
        Running a business?{" "}
        <Link href="/vendor/signup" className="font-semibold text-brand-600 hover:underline">
          List your activities
        </Link>
      </p>
    </AuthShell>
  );
}
