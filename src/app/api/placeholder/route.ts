import { NextResponse } from "next/server";

/**
 * Locally-generated placeholder image for seed/demo activities — avoids any
 * dependency on an external image CDN being reachable. Deterministic per
 * `seed` so the same activity always gets the same look.
 */
const PALETTES = [
  ["#0f6e6b", "#1a938e"],
  ["#e85d2a", "#f37a49"],
  ["#2b3a67", "#4a5f9e"],
  ["#8b5a2b", "#c98a1f"],
  ["#2f8f5b", "#5cb584"],
  ["#6b3fa0", "#9566c9"],
];

function hashSeed(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return h;
}

function escapeXml(s: string) {
  return s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]!);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const seed = searchParams.get("seed") ?? "default";
  const emoji = searchParams.get("emoji") ?? "✨";
  const label = (searchParams.get("label") ?? "").slice(0, 40);

  const hash = hashSeed(seed);
  const [from, to] = PALETTES[hash % PALETTES.length];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="720" viewBox="0 0 960 720">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${from}" />
      <stop offset="100%" stop-color="${to}" />
    </linearGradient>
  </defs>
  <rect width="960" height="720" fill="url(#g)" />
  <text x="480" y="340" font-size="160" text-anchor="middle" dominant-baseline="middle">${emoji}</text>
  ${label ? `<text x="480" y="470" font-size="36" font-family="sans-serif" font-weight="600" fill="white" fill-opacity="0.92" text-anchor="middle">${escapeXml(label)}</text>` : ""}
</svg>`;

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
