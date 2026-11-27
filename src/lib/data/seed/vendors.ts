import { slugify } from "@/lib/utils";
import { SUBURBS } from "@/lib/constants";
import type { Vendor, VendorPlan } from "@/lib/types/domain";

export interface VendorSeed {
  name: string;
  description: string;
  citySlug: "sydney" | "melbourne" | "brisbane";
  suburb: string;
  plan: VendorPlan;
  verified: boolean;
  website: string;
}

const CITY_META: Record<string, { city: string; state: string; country: string }> = {
  sydney: { city: "Sydney", state: "NSW", country: "Australia" },
  melbourne: { city: "Melbourne", state: "VIC", country: "Australia" },
  brisbane: { city: "Brisbane", state: "QLD", country: "Australia" },
};

export const VENDOR_SEEDS: VendorSeed[] = [
  {
    name: "Sydney Science Squad",
    description:
      "Hands-on STEM holiday programs for curious kids — robotics, chemistry and coding workshops led by qualified educators.",
    citySlug: "sydney",
    suburb: "Chatswood",
    plan: "pro",
    verified: true,
    website: "https://sydneysciencesquad.example.com",
  },
  {
    name: "Little Picasso Art Studio",
    description: "A warm, mess-friendly creative studio where kids paint, sculpt and build confidence through art.",
    citySlug: "sydney",
    suburb: "Newtown",
    plan: "free",
    verified: true,
    website: "https://littlepicasso.example.com",
  },
  {
    name: "Harmony Music Academy",
    description: "Group music classes and school holiday bootcamps covering piano, guitar, drums and singing.",
    citySlug: "sydney",
    suburb: "North Sydney",
    plan: "pro",
    verified: true,
    website: "https://harmonymusic.example.com",
  },
  {
    name: "Kickstart Soccer Clinics",
    description: "Accredited coaches running fun, skills-based football clinics for all abilities.",
    citySlug: "sydney",
    suburb: "Parramatta",
    plan: "free",
    verified: false,
    website: "https://kickstartsoccer.example.com",
  },
  {
    name: "Bush Kids Nature School",
    description: "Outdoor nature education — bushcraft, wildlife spotting and creek exploring in small groups.",
    citySlug: "sydney",
    suburb: "Ryde",
    plan: "business",
    verified: true,
    website: "https://bushkids.example.com",
  },
  {
    name: "Culinary Cubs Cooking School",
    description: "Kid-sized kitchens, real knives (with training!) and recipes that make healthy food fun.",
    citySlug: "sydney",
    suburb: "Surry Hills",
    plan: "free",
    verified: false,
    website: "https://culinarycubs.example.com",
  },
  {
    name: "Rhodes Maritime Discovery Centre",
    description: "Interactive museum programs exploring marine science, local history and harbour ecology.",
    citySlug: "sydney",
    suburb: "Rhodes",
    plan: "pro",
    verified: true,
    website: "https://rhodesmaritime.example.com",
  },
  {
    name: "Eastside Library Holiday Club",
    description: "Free council-run library programs — storytelling, craft and quiet activities for every age.",
    citySlug: "sydney",
    suburb: "Bondi",
    plan: "free",
    verified: true,
    website: "https://eastsidelibrary.example.com",
  },
  {
    name: "Manly Adventure Camp",
    description: "Full-day outdoor adventure camps combining kayaking, rock climbing and beach games.",
    citySlug: "sydney",
    suburb: "Manly",
    plan: "business",
    verified: true,
    website: "https://manlyadventure.example.com",
  },
  {
    name: "Hurstville Indoor Play Zone",
    description: "Climate-controlled indoor play centre with ninja courses, trampolines and toddler zones.",
    citySlug: "sydney",
    suburb: "Hurstville",
    plan: "free",
    verified: false,
    website: "https://hurstvilleplay.example.com",
  },
  {
    name: "Yarra Valley STEM Lab",
    description: "Engineering and coding challenges designed by ex-NASA educators, run in small cohorts.",
    citySlug: "melbourne",
    suburb: "South Yarra",
    plan: "pro",
    verified: true,
    website: "https://yarravalleystem.example.com",
  },
  {
    name: "St Kilda Performing Arts Studio",
    description: "Drama, dance and musical theatre intensives finishing with a real stage performance for families.",
    citySlug: "melbourne",
    suburb: "St Kilda",
    plan: "pro",
    verified: true,
    website: "https://stkildaperforms.example.com",
  },
  {
    name: "Richmond Robotics Club",
    description: "LEGO and Arduino robotics workshops that turn screen time into build time.",
    citySlug: "melbourne",
    suburb: "Richmond",
    plan: "free",
    verified: false,
    website: "https://richmondrobotics.example.com",
  },
  {
    name: "Brunswick Community Sports",
    description: "Multi-sport holiday clinics run by the local council — basketball, netball and athletics.",
    citySlug: "melbourne",
    suburb: "Brunswick",
    plan: "free",
    verified: true,
    website: "https://brunswicksports.example.com",
  },
  {
    name: "Fortitude Valley Art Collective",
    description: "Street-art-inspired workshops for teens and tweens, from spray art to digital design.",
    citySlug: "brisbane",
    suburb: "Fortitude Valley",
    plan: "free",
    verified: false,
    website: "https://fvartcollective.example.com",
  },
  {
    name: "South Bank Science Centre",
    description: "Planetarium shows and hands-on science exhibits with dedicated school holiday programming.",
    citySlug: "brisbane",
    suburb: "South Bank",
    plan: "business",
    verified: true,
    website: "https://southbankscience.example.com",
  },
  {
    name: "Chermside Family Camps",
    description: "Multi-day school holiday camps blending sport, craft and nature play for working families.",
    citySlug: "brisbane",
    suburb: "Chermside",
    plan: "pro",
    verified: true,
    website: "https://chermsidecamps.example.com",
  },
];

export function buildVendors(ownerUserId: (index: number) => string): Vendor[] {
  return VENDOR_SEEDS.map((seed, i) => {
    const suburbMeta = SUBURBS[seed.citySlug].find((s) => s.suburb === seed.suburb)!;
    const meta = CITY_META[seed.citySlug];
    const slug = slugify(seed.name);
    return {
      id: `vendor-${slug}`,
      ownerUserId: ownerUserId(i),
      name: seed.name,
      slug,
      description: seed.description,
      logoUrl: null,
      website: seed.website,
      status: "approved",
      plan: seed.plan,
      verified: seed.verified,
      location: {
        suburb: seed.suburb,
        postcode: suburbMeta.postcode,
        city: meta.city,
        state: meta.state,
        country: meta.country,
        lat: suburbMeta.lat,
        lng: suburbMeta.lng,
      },
      createdAt: new Date(Date.now() - (i + 1) * 86400_000 * 30).toISOString(),
    };
  });
}
