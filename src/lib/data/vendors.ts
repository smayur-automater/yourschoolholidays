import "server-only";
import { nanoid } from "nanoid";
import { db, saveDb } from "@/lib/server/jsonStore";
import { slugify } from "@/lib/utils";
import { SUBURBS } from "@/lib/constants";
import type { Vendor } from "@/lib/types/domain";

export interface VendorInput {
  name: string;
  description: string;
  website: string | null;
  citySlug: "sydney" | "melbourne" | "brisbane";
  suburb: string;
}

const CITY_META: Record<string, { city: string; state: string }> = {
  sydney: { city: "Sydney", state: "NSW" },
  melbourne: { city: "Melbourne", state: "VIC" },
  brisbane: { city: "Brisbane", state: "QLD" },
};

export async function getVendorByOwner(ownerUserId: string): Promise<Vendor | null> {
  return db().vendors.find((v) => v.ownerUserId === ownerUserId) ?? null;
}

export async function getVendorBySlug(slug: string): Promise<Vendor | null> {
  return db().vendors.find((v) => v.slug === slug && v.status === "approved") ?? null;
}

export async function createVendor(ownerUserId: string, input: VendorInput): Promise<Vendor> {
  const store = db();
  if (store.vendors.some((v) => v.ownerUserId === ownerUserId)) {
    throw new Error("You already have a business profile.");
  }
  const suburbMeta = SUBURBS[input.citySlug]?.find((s) => s.suburb === input.suburb);
  if (!suburbMeta) throw new Error("Please choose a suburb from the list.");
  const meta = CITY_META[input.citySlug];
  let slug = slugify(input.name);
  if (store.vendors.some((v) => v.slug === slug)) slug = `${slug}-${nanoid(4)}`;

  const vendor: Vendor = {
    id: nanoid(),
    ownerUserId,
    name: input.name,
    slug,
    description: input.description,
    logoUrl: null,
    website: input.website,
    // Mirrors the Supabase trigger in 0002_rls.sql: new vendors always start
    // pending/unverified; only an admin can approve and verify.
    status: "pending",
    plan: "free",
    verified: false,
    location: {
      suburb: input.suburb,
      postcode: suburbMeta.postcode,
      city: meta.city,
      state: meta.state,
      country: "Australia",
      lat: suburbMeta.lat,
      lng: suburbMeta.lng,
    },
    createdAt: new Date().toISOString(),
  };
  store.vendors.push(vendor);
  saveDb();
  return vendor;
}

export async function updateVendorProfile(vendorId: string, ownerUserId: string, input: Partial<Pick<VendorInput, "name" | "description" | "website">>): Promise<Vendor> {
  const vendor = db().vendors.find((v) => v.id === vendorId);
  if (!vendor || vendor.ownerUserId !== ownerUserId) throw new Error("Not authorised.");
  Object.assign(vendor, input);
  saveDb();
  return vendor;
}
