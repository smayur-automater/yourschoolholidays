import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import fs from "node:fs/promises";
import path from "node:path";
import { getCurrentUser } from "@/lib/server/auth";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_BYTES = 5 * 1024 * 1024;

/**
 * Local dev stand-in for Supabase Storage: writes the uploaded image to
 * /public/uploads and returns its public URL. Swap for a Supabase Storage
 * upload once a project is connected — callers only care about the URL.
 */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "vendor") {
    return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file provided." }, { status: 400 });
  if (!ALLOWED_TYPES.includes(file.type)) return NextResponse.json({ error: "Unsupported image type." }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "Image must be under 5MB." }, { status: 400 });

  const ext = file.type.split("/")[1] === "jpeg" ? "jpg" : file.type.split("/")[1];
  const filename = `${nanoid()}.${ext}`;
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(uploadsDir, { recursive: true });
  await fs.writeFile(path.join(uploadsDir, filename), Buffer.from(await file.arrayBuffer()));

  return NextResponse.json({ url: `/uploads/${filename}` });
}
