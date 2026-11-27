"use client";

import { useState } from "react";
import Image from "next/image";
import type { ActivityImage } from "@/lib/types/domain";

export function ImageGallery({ images, title }: { images: ActivityImage[]; title: string }) {
  const [active, setActive] = useState(0);
  if (images.length === 0) return null;

  return (
    <div>
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-card)] bg-ink-100">
        <Image src={images[active].url} alt={images[active].alt} fill priority sizes="(min-width: 1024px) 720px, 100vw" className="object-cover" />
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-2">
          {images.map((img, i) => (
            <button
              key={img.id}
              onClick={() => setActive(i)}
              aria-label={`Show photo ${i + 1} of ${title}`}
              className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg ring-2 transition-base ${
                active === i ? "ring-brand-500" : "ring-transparent"
              }`}
            >
              <Image src={img.url} alt={img.alt} fill sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
