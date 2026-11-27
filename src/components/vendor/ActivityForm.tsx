"use client";

import { useActionState, useMemo, useState } from "react";
import { Label, Input, Select, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { ImageUploadField, type UploadedImage } from "@/components/vendor/ImageUploadField";
import { CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Activity, ActivityDateRange, CategoryKey, Environment, PriceType } from "@/lib/types/domain";
import type { ActivityFormState } from "@/app/vendor/(dashboard)/activities/actions";

const STEPS = ["Basics", "Dates & Age", "Pricing", "Photos & Booking", "Review"];

type ActionFn = (prev: ActivityFormState, formData: FormData) => Promise<ActivityFormState>;

export function ActivityForm({ mode, activity, action }: { mode: "create" | "edit"; activity?: Activity; action: ActionFn }) {
  const initialState: ActivityFormState = {};
  const [state, formAction, pending] = useActionState(action, initialState);
  const [step, setStep] = useState(0);

  const [title, setTitle] = useState(activity?.title ?? "");
  const [summary, setSummary] = useState(activity?.summary ?? "");
  const [description, setDescription] = useState(activity?.description ?? "");
  const [whatToExpect, setWhatToExpect] = useState((activity?.whatToExpect ?? []).join("\n"));
  const [parentNotes, setParentNotes] = useState((activity?.parentNotes ?? []).join("\n"));
  const [categories, setCategories] = useState<CategoryKey[]>(activity?.categories ?? []);

  const [startDate, setStartDate] = useState(activity?.dateRanges[0]?.startDate ?? new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(activity?.dateRanges[0]?.endDate ?? new Date().toISOString().slice(0, 10));
  const [startTime, setStartTime] = useState(activity?.dateRanges[0]?.startTime ?? "");
  const [endTime, setEndTime] = useState(activity?.dateRanges[0]?.endTime ?? "");
  const [ageMin, setAgeMin] = useState(activity?.ageMin ?? 3);
  const [ageMax, setAgeMax] = useState(activity?.ageMax ?? 12);
  const [environment, setEnvironment] = useState<Environment>(activity?.environment ?? "indoor");

  const [priceType, setPriceType] = useState<PriceType>(activity?.priceType ?? "free");
  const [priceFrom, setPriceFrom] = useState(activity?.priceFrom?.toString() ?? "");
  const [priceTo, setPriceTo] = useState(activity?.priceTo?.toString() ?? "");
  const [durationMinutes, setDurationMinutes] = useState(activity?.durationMinutes?.toString() ?? "90");

  const [images, setImages] = useState<UploadedImage[]>(activity?.images.map((i) => ({ url: i.url, alt: i.alt })) ?? []);
  const [bookingUrl, setBookingUrl] = useState(activity?.bookingUrl ?? "");
  const [accessibilityInfo, setAccessibilityInfo] = useState(activity?.accessibilityInfo ?? "");
  const [cancellationInfo, setCancellationInfo] = useState(activity?.cancellationInfo ?? "");

  const dateRangesJson = useMemo(() => {
    const range: ActivityDateRange = { startDate, endDate };
    if (startTime) range.startTime = startTime;
    if (endTime) range.endTime = endTime;
    return JSON.stringify([range]);
  }, [startDate, endDate, startTime, endTime]);

  function toggleCategory(key: CategoryKey) {
    setCategories((prev) => (prev.includes(key) ? prev.filter((c) => c !== key) : [...prev, key]));
  }

  return (
    <form action={formAction}>
      {/*
        Only the current step's fields are mounted in the DOM — every field
        must therefore be mirrored here as a hidden input synced from state,
        or its value is lost the moment the wizard moves to another step.
      */}
      {activity && <input type="hidden" name="activityId" value={activity.id} />}
      <input type="hidden" name="title" value={title} />
      <input type="hidden" name="summary" value={summary} />
      <input type="hidden" name="description" value={description} />
      <input type="hidden" name="whatToExpect" value={whatToExpect} />
      <input type="hidden" name="parentNotes" value={parentNotes} />
      <input type="hidden" name="ageMin" value={ageMin} />
      <input type="hidden" name="ageMax" value={ageMax} />
      <input type="hidden" name="environment" value={environment} />
      <input type="hidden" name="priceFrom" value={priceFrom} />
      <input type="hidden" name="priceTo" value={priceTo} />
      <input type="hidden" name="durationMinutes" value={durationMinutes} />
      <input type="hidden" name="bookingUrl" value={bookingUrl} />
      <input type="hidden" name="accessibilityInfo" value={accessibilityInfo} />
      <input type="hidden" name="cancellationInfo" value={cancellationInfo} />
      <input type="hidden" name="imagesJson" value={JSON.stringify(images)} />
      <input type="hidden" name="dateRangesJson" value={dateRangesJson} />
      {categories.map((c) => (
        <input key={c} type="hidden" name="categories" value={c} />
      ))}

      <div className="mb-6 flex items-center gap-2">
        {STEPS.map((label, i) => (
          <button
            key={label}
            type="button"
            onClick={() => setStep(i)}
            className={cn("h-1.5 flex-1 rounded-full transition-base", i <= step ? "bg-brand-500" : "bg-ink-100")}
            aria-label={label}
          />
        ))}
      </div>
      <p className="mb-5 text-xs font-semibold uppercase tracking-wide text-ink-400">
        Step {step + 1} of {STEPS.length} · {STEPS[step]}
      </p>

      {step === 0 && (
        <div className="space-y-4">
          <div>
            <Label htmlFor="title">Activity title</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="e.g. Robotics Builders Workshop" />
          </div>
          <div>
            <Label htmlFor="summary">Short summary</Label>
            <Input id="summary" value={summary} onChange={(e) => setSummary(e.target.value)} required maxLength={120} placeholder="One sentence that sells it" />
          </div>
          <div>
            <Label htmlFor="description">Full description</Label>
            <Textarea id="description" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="whatToExpect">What children will do (one per line)</Label>
            <Textarea id="whatToExpect" rows={3} value={whatToExpect} onChange={(e) => setWhatToExpect(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="parentNotes">What parents should know (one per line)</Label>
            <Textarea id="parentNotes" rows={3} value={parentNotes} onChange={(e) => setParentNotes(e.target.value)} />
          </div>
          <div>
            <Label>Categories</Label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  type="button"
                  key={c.key}
                  onClick={() => toggleCategory(c.key)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-sm font-medium transition-base",
                    categories.includes(c.key) ? "border-brand-500 bg-brand-50 text-brand-700" : "border-ink-200 text-ink-600"
                  )}
                >
                  {c.emoji} {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="startDate">Start date</Label>
              <Input id="startDate" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="endDate">End date</Label>
              <Input id="endDate" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="startTime">Start time (optional)</Label>
              <Input id="startTime" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="endTime">End time (optional)</Label>
              <Input id="endTime" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="ageMin">Minimum age</Label>
              <Select id="ageMin" value={ageMin} onChange={(e) => setAgeMin(Number(e.target.value))}>
                {Array.from({ length: 18 }, (_, a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="ageMax">Maximum age</Label>
              <Select id="ageMax" value={ageMax} onChange={(e) => setAgeMax(Number(e.target.value))}>
                {Array.from({ length: 18 }, (_, a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="environment">Environment</Label>
            <Select id="environment" value={environment} onChange={(e) => setEnvironment(e.target.value as Environment)}>
              <option value="indoor">Indoor</option>
              <option value="outdoor">Outdoor</option>
              <option value="both">Both</option>
            </Select>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5">
          <div className="flex gap-2">
            {(["free", "paid"] as PriceType[]).map((pt) => (
              <button
                type="button"
                key={pt}
                onClick={() => setPriceType(pt)}
                className={cn(
                  "flex-1 rounded-xl border px-4 py-3 text-sm font-semibold capitalize transition-base",
                  priceType === pt ? "border-brand-500 bg-brand-50 text-brand-700" : "border-ink-200 text-ink-600"
                )}
              >
                {pt}
              </button>
            ))}
          </div>
          <input type="hidden" name="priceType" value={priceType} />
          {priceType === "paid" && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="priceFrom">Price from ($)</Label>
                <Input id="priceFrom" type="number" min={0} step="0.01" value={priceFrom} onChange={(e) => setPriceFrom(e.target.value)} required />
              </div>
              <div>
                <Label htmlFor="priceTo">Price to ($, optional)</Label>
                <Input id="priceTo" type="number" min={0} step="0.01" value={priceTo} onChange={(e) => setPriceTo(e.target.value)} />
              </div>
            </div>
          )}
          <div>
            <Label htmlFor="durationMinutes">Duration (minutes)</Label>
            <Input id="durationMinutes" type="number" min={0} value={durationMinutes} onChange={(e) => setDurationMinutes(e.target.value)} />
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-5">
          <div>
            <Label>Photos</Label>
            <ImageUploadField images={images} onChange={setImages} />
          </div>
          <div>
            <Label htmlFor="bookingUrl">Booking link</Label>
            <Input id="bookingUrl" type="url" required value={bookingUrl} onChange={(e) => setBookingUrl(e.target.value)} placeholder="https://yourbusiness.com/book" />
          </div>
          <div>
            <Label htmlFor="accessibilityInfo">Accessibility information (optional)</Label>
            <Textarea id="accessibilityInfo" rows={2} value={accessibilityInfo ?? ""} onChange={(e) => setAccessibilityInfo(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="cancellationInfo">Cancellation policy (optional)</Label>
            <Textarea id="cancellationInfo" rows={2} value={cancellationInfo ?? ""} onChange={(e) => setCancellationInfo(e.target.value)} />
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-3 rounded-xl bg-ink-50 p-5 text-sm">
          <p className="font-display text-lg font-semibold text-ink-900">{title || "Untitled activity"}</p>
          <p className="text-ink-600">{summary}</p>
          <p>
            Ages {ageMin}–{ageMax} · {environment} · {priceType === "free" ? "Free" : `$${priceFrom || "0"}${priceTo ? `–$${priceTo}` : ""}`}
          </p>
          <p>
            {startDate} → {endDate} {startTime && `· ${startTime}–${endTime || startTime}`}
          </p>
          <p>{images.length} photo(s) attached</p>
          <p className="text-ink-500">
            Your activity will be reviewed by our team before it goes live, or you can save it as a draft and submit later.
          </p>
        </div>
      )}

      {state?.error && <p className="mt-4 text-sm text-danger-500">{state.error}</p>}

      <div className="mt-6 flex justify-between gap-2">
        <Button type="button" variant="ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
          Back
        </Button>
        {step < STEPS.length - 1 ? (
          <Button type="button" onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}>
            Continue
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button type="submit" name="intent" value="draft" variant="outline" disabled={pending}>
              Save as draft
            </Button>
            <Button type="submit" name="intent" value="submit" disabled={pending}>
              {pending ? "Submitting…" : mode === "create" ? "Submit for review" : "Save & resubmit"}
            </Button>
          </div>
        )}
      </div>
    </form>
  );
}
