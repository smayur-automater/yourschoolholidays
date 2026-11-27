"use client";

import { useActionState, useMemo, useState } from "react";
import { completeOnboardingAction, type ActionState } from "./actions";
import { Label, Input, Select } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { CITIES, SUBURBS, INTERESTS, BUDGETS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { InterestKey } from "@/lib/types/domain";

const initialState: ActionState = {};
const STEPS = ["Location", "Family", "Interests", "Budget", "Done"];
const CURRENT_YEAR = new Date().getFullYear();

interface ChildDraft {
  name: string;
  birthYear: number | "";
}

export function OnboardingWizard() {
  const [state, formAction, pending] = useActionState(completeOnboardingAction, initialState);
  const [step, setStep] = useState(0);

  const [citySlug, setCitySlug] = useState<(typeof CITIES)[number]["slug"]>(CITIES[0].slug);
  const [suburb, setSuburb] = useState("");
  const [children, setChildren] = useState<ChildDraft[]>([{ name: "", birthYear: "" }]);
  const [interests, setInterests] = useState<InterestKey[]>([]);
  const [budget, setBudget] = useState<string>("any");

  const city = CITIES.find((c) => c.slug === citySlug)!;
  const suburbMeta = SUBURBS[citySlug]?.find((s) => s.suburb === suburb);

  const childrenJson = useMemo(
    () => JSON.stringify(children.filter((c) => c.name).map((c) => ({ name: c.name, birthYear: Number(c.birthYear) || CURRENT_YEAR - 6 }))),
    [children]
  );

  function toggleInterest(key: InterestKey) {
    setInterests((prev) => (prev.includes(key) ? prev.filter((i) => i !== key) : [...prev, key]));
  }

  return (
    <form action={formAction}>
      <input type="hidden" name="suburb" value={suburb} />
      <input type="hidden" name="postcode" value={suburbMeta?.postcode ?? ""} />
      <input type="hidden" name="city" value={city.label} />
      <input type="hidden" name="state" value={city.state} />
      <input type="hidden" name="budget" value={budget} />
      <input type="hidden" name="childrenJson" value={childrenJson} />
      {interests.map((i) => (
        <input key={i} type="hidden" name="interests" value={i} />
      ))}

      <div className="mb-6 flex items-center gap-2">
        {STEPS.map((label, i) => (
          <div key={label} className={cn("h-1.5 flex-1 rounded-full", i <= step ? "bg-brand-500" : "bg-ink-100")} />
        ))}
      </div>

      {step === 0 && (
        <StepCard title="Where do you live?" description="We'll show activities near you first.">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>City</Label>
              <Select
                value={citySlug}
                onChange={(e) => {
                  setCitySlug(e.target.value as (typeof CITIES)[number]["slug"]);
                  setSuburb("");
                }}
              >
                {CITIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Suburb</Label>
              <Select value={suburb} onChange={(e) => setSuburb(e.target.value)}>
                <option value="">Choose a suburb</option>
                {SUBURBS[citySlug]?.map((s) => (
                  <option key={s.suburb} value={s.suburb}>
                    {s.suburb}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </StepCard>
      )}

      {step === 1 && (
        <StepCard title="Who are you planning for?" description="Add each child — you can edit this anytime in My Family.">
          <div className="space-y-3">
            {children.map((child, i) => (
              <div key={i} className="flex gap-2">
                <Input
                  placeholder="Child's name"
                  value={child.name}
                  onChange={(e) => setChildren((cs) => cs.map((c, idx) => (idx === i ? { ...c, name: e.target.value } : c)))}
                />
                <Select
                  value={child.birthYear}
                  onChange={(e) => setChildren((cs) => cs.map((c, idx) => (idx === i ? { ...c, birthYear: Number(e.target.value) } : c)))}
                  className="w-32"
                >
                  <option value="">Age</option>
                  {Array.from({ length: 17 }, (_, age) => (
                    <option key={age} value={CURRENT_YEAR - age}>
                      {age} yrs
                    </option>
                  ))}
                </Select>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={() => setChildren((cs) => [...cs, { name: "", birthYear: "" }])}>
              + Add another child
            </Button>
          </div>
        </StepCard>
      )}

      {step === 2 && (
        <StepCard title="What do they like?" description="Pick as many as apply — this personalises your recommendations.">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {INTERESTS.map((interest) => (
              <button
                key={interest.key}
                type="button"
                onClick={() => toggleInterest(interest.key)}
                className={cn(
                  "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-base",
                  interests.includes(interest.key) ? "border-brand-500 bg-brand-50 text-brand-700" : "border-ink-200 text-ink-700 hover:bg-ink-50"
                )}
              >
                <span aria-hidden>{interest.emoji}</span>
                {interest.label}
              </button>
            ))}
          </div>
        </StepCard>
      )}

      {step === 3 && (
        <StepCard title="What's your budget?" description="You can always change this later.">
          <div className="space-y-2">
            {BUDGETS.map((b) => (
              <button
                key={b.key}
                type="button"
                onClick={() => setBudget(b.key)}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium transition-base",
                  budget === b.key ? "border-brand-500 bg-brand-50 text-brand-700" : "border-ink-200 text-ink-700 hover:bg-ink-50"
                )}
              >
                {b.label}
                {budget === b.key && <span aria-hidden>✓</span>}
              </button>
            ))}
          </div>
        </StepCard>
      )}

      {step === 4 && (
        <StepCard title="You're all set!" description="We'll use this to personalise what you see on Explore.">
          <div className="rounded-xl bg-brand-50 p-4 text-sm text-brand-800">
            📍 {suburb || "Anywhere"}, {city.label} · 👧 {children.filter((c) => c.name).length || "No"} child(ren) · 💰{" "}
            {BUDGETS.find((b) => b.key === budget)?.label}
          </div>
        </StepCard>
      )}

      {state?.error && <p className="mt-3 text-sm text-danger-500">{state.error}</p>}

      <div className="mt-6 flex justify-between">
        <Button type="button" variant="ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
          Back
        </Button>
        {step < STEPS.length - 1 ? (
          <Button type="button" onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}>
            Continue
          </Button>
        ) : (
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : "Show my activities"}
          </Button>
        )}
      </div>
    </form>
  );
}

function StepCard({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="font-display text-xl font-semibold text-ink-900">{title}</h2>
      <p className="mt-1 text-sm text-ink-500">{description}</p>
      <div className="mt-5">{children}</div>
    </div>
  );
}
