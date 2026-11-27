"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleSavedAction } from "@/lib/actions/favourites";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

export function SaveButton({ activityId, initialSaved, compact = false }: { activityId: string; initialSaved: boolean; compact?: boolean }) {
  const [saved, setSaved] = useState(initialSaved);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const { push } = useToast();

  function onClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    startTransition(async () => {
      const result = await toggleSavedAction(activityId);
      if (result.error === "login_required") {
        push("Log in to save activities", "info");
        router.push("/login");
        return;
      }
      if (result.error === "forbidden") {
        push("Only parent accounts can save activities", "error");
        return;
      }
      setSaved(Boolean(result.saved));
      push(result.saved ? "Saved to your list" : "Removed from saved", "success");
    });
  }

  return (
    <button
      onClick={onClick}
      disabled={pending}
      aria-pressed={saved}
      aria-label={saved ? "Remove from saved" : "Save activity"}
      className={cn(
        "flex items-center justify-center rounded-full bg-surface/90 text-ink-700 shadow-sm transition-base hover:bg-surface disabled:opacity-60",
        compact ? "h-9 w-9" : "h-10 w-10"
      )}
    >
      <span aria-hidden className={saved ? "text-accent-500" : ""}>
        {saved ? "♥" : "♡"}
      </span>
    </button>
  );
}
