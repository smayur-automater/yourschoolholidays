"use client";

import { useActionState, useState } from "react";
import { savePreferencesAction, type ActionState } from "./actions";
import { Button } from "@/components/ui/Button";
import { INTERESTS, BUDGETS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { BudgetKey, InterestKey } from "@/lib/types/domain";

const initialState: ActionState = {};

export function PreferencesForm({ initialBudget, initialInterests }: { initialBudget: BudgetKey; initialInterests: InterestKey[] }) {
  const [state, formAction, pending] = useActionState(savePreferencesAction, initialState);
  const [budget, setBudget] = useState<string>(initialBudget);
  const [interests, setInterests] = useState<InterestKey[]>(initialInterests);

  function toggle(key: InterestKey) {
    setInterests((prev) => (prev.includes(key) ? prev.filter((i) => i !== key) : [...prev, key]));
  }

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="budget" value={budget} />
      {interests.map((i) => (
        <input key={i} type="hidden" name="interests" value={i} />
      ))}

      <div>
        <h3 className="mb-2.5 text-sm font-semibold text-ink-900">Interests</h3>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {INTERESTS.map((interest) => (
            <button
              key={interest.key}
              type="button"
              onClick={() => toggle(interest.key)}
              className={cn(
                "flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition-base",
                interests.includes(interest.key) ? "border-brand-500 bg-brand-50 text-brand-700" : "border-ink-200 text-ink-700 hover:bg-ink-50"
              )}
            >
              <span aria-hidden>{interest.emoji}</span>
              {interest.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-2.5 text-sm font-semibold text-ink-900">Budget</h3>
        <div className="flex flex-wrap gap-2">
          {BUDGETS.map((b) => (
            <button
              key={b.key}
              type="button"
              onClick={() => setBudget(b.key)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-sm font-medium transition-base",
                budget === b.key ? "border-brand-500 bg-brand-50 text-brand-700" : "border-ink-200 text-ink-700 hover:bg-ink-50"
              )}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      {state?.error && <p className="text-sm text-danger-500">{state.error}</p>}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save preferences"}
      </Button>
    </form>
  );
}
