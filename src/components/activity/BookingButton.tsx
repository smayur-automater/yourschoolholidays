"use client";

import { useTransition } from "react";
import { recordBookingClickAction } from "@/lib/actions/booking";
import { Button } from "@/components/ui/Button";

export function BookingButton({ activityId, bookingUrl, label = "Book / Register" }: { activityId: string; bookingUrl: string; label?: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      size="lg"
      className="w-full"
      disabled={pending}
      onClick={() => {
        startTransition(async () => {
          await recordBookingClickAction(activityId);
          window.open(bookingUrl, "_blank", "noopener,noreferrer");
        });
      }}
    >
      {label} ↗
    </Button>
  );
}
