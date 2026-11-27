"use client";

import { useActionState } from "react";
import { updateProfileAction, type ActionState } from "./actions";
import { Label, Input, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import type { Vendor } from "@/lib/types/domain";

const initialState: ActionState = {};

export function ProfileForm({ vendor }: { vendor: Vendor }) {
  const [state, formAction, pending] = useActionState(updateProfileAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <Label htmlFor="name">Business name</Label>
        <Input id="name" name="name" defaultValue={vendor.name} required />
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" name="description" rows={4} defaultValue={vendor.description} required />
      </div>
      <div>
        <Label htmlFor="website">Website</Label>
        <Input id="website" name="website" type="url" defaultValue={vendor.website ?? ""} />
      </div>
      <p className="text-xs text-ink-400">
        Address: {vendor.location.suburb}, {vendor.location.city} {vendor.location.postcode} — contact support to change your registered location.
      </p>
      {state.error && <p className="text-sm text-danger-500">{state.error}</p>}
      {state.success && <p className="text-sm text-success-500">Profile updated.</p>}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
