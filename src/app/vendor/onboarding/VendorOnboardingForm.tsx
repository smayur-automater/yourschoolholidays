"use client";

import { useActionState, useState } from "react";
import { createVendorAction, type ActionState } from "./actions";
import { Label, Input, Select, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { CITIES, SUBURBS } from "@/lib/constants";

const initialState: ActionState = {};

export function VendorOnboardingForm() {
  const [state, formAction, pending] = useActionState(createVendorAction, initialState);
  const [citySlug, setCitySlug] = useState<string>(CITIES[0].slug);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <Label htmlFor="name">Business name</Label>
        <Input id="name" name="name" required placeholder="e.g. Little Explorers Holiday Camp" />
      </div>
      <div>
        <Label htmlFor="description">Short description</Label>
        <Textarea id="description" name="description" required rows={3} placeholder="What do you run, and who is it for?" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="citySlug">City</Label>
          <Select id="citySlug" name="citySlug" value={citySlug} onChange={(e) => setCitySlug(e.target.value)}>
            {CITIES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.label}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="suburb">Suburb</Label>
          <Select id="suburb" name="suburb" required defaultValue="">
            <option value="" disabled>
              Choose a suburb
            </option>
            {SUBURBS[citySlug]?.map((s) => (
              <option key={s.suburb} value={s.suburb}>
                {s.suburb}
              </option>
            ))}
          </Select>
        </div>
      </div>
      <div>
        <Label htmlFor="website">Website (optional)</Label>
        <Input id="website" name="website" type="url" placeholder="https://" />
      </div>
      {state?.error && <p className="text-sm text-danger-500">{state.error}</p>}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Creating profile…" : "Create business profile"}
      </Button>
    </form>
  );
}
