"use client";

import { useActionState } from "react";
import Link from "next/link";
import { vendorSignupAction, type ActionState } from "./actions";
import { AuthShell } from "@/components/layout/AuthShell";
import { Label, Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

const initialState: ActionState = {};

export default function VendorSignupPage() {
  const [state, formAction, pending] = useActionState(vendorSignupAction, initialState);

  return (
    <AuthShell
      title="List your activities"
      subtitle="Free to get started. Reach thousands of local parents searching for things to do."
    >
      <form action={formAction} className="space-y-4">
        <div>
          <Label htmlFor="fullName">Your name</Label>
          <Input id="fullName" name="fullName" required autoComplete="name" placeholder="Sam Taylor" />
        </div>
        <div>
          <Label htmlFor="email">Work email</Label>
          <Input id="email" name="email" type="email" required autoComplete="email" placeholder="hello@yourbusiness.com" />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" placeholder="At least 8 characters" />
        </div>
        {state?.error && <p className="text-sm text-danger-500">{state.error}</p>}
        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Creating account…" : "Create business account"}
        </Button>
      </form>
      <p className="mt-5 text-center text-sm text-ink-500">
        Already listing with us?{" "}
        <Link href="/login" className="font-semibold text-brand-600 hover:underline">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}
