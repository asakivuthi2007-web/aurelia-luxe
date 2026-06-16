/** Hero-specific content — the cinematic reel and the intent pills. */

const img = (id, w = 1920) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;

/**
 * The signature residences scrubbed through in the hero.
 * Moving the cursor (desktop) or auto-advance (mobile) flips between them.
 * Image ids are reused from the live collection so they stay in sync.
 */
export const reelResidences = [
  {
    id: "glasshouse",
    name: "The Glasshouse Villa",
    area: "Emirates Hills",
    city: "Dubai",
    price: "$8,950,000",
    image: img("photo-1613490493576-7fde63acd811"),
    alt: "Modern glass villa in Emirates Hills illuminated at dusk with an infinity pool",
  },
  {
    id: "one-crescent",
    name: "One Crescent Penthouse",
    area: "Palm Jumeirah",
    city: "Dubai",
    price: "$12,800,000",
    image: img("photo-1600607687939-ce8a6c25118c"),
    alt: "Double-height penthouse living room with floor-to-ceiling sea views",
  },
  {
    id: "azure-cliff",
    name: "Azure Cliff Residence",
    area: "Côte d'Azur",
    city: "Monaco",
    price: "€14,500,000",
    image: img("photo-1512917774080-9991f1c4c750"),
    alt: "Contemporary cliffside villa with a wraparound infinity pool at golden hour",
  },
  {
    id: "belgravia",
    name: "Belgravia Garden House",
    area: "Belgravia",
    city: "London",
    price: "£6,400,000",
    image: img("photo-1600585154340-be6161a56a0c"),
    alt: "White stucco-fronted period townhouse in Belgravia, London",
  },
  {
    id: "hudson-sky",
    name: "Hudson Sky Residence",
    area: "Hudson Yards",
    city: "New York",
    price: "$7,250,000",
    image: img("photo-1502672260266-1c1ef2d93688"),
    alt: "Manhattan apartment interior with open-plan living space and skyline windows",
  },
  {
    id: "sculpture-house",
    name: "The Sculpture House",
    area: "Beverly Crest",
    city: "Los Angeles",
    price: "$11,200,000",
    image: img("photo-1564013799919-ab600027ffc6"),
    alt: "Sculptural contemporary residence lit warmly against a twilight sky",
  },
];

/**
 * Intent pills — multi-select. Each maps to a real listing `type` so the
 * "Let's Go" action genuinely filters the collection below.
 */
export const preferencePills = [
  { label: "Penthouse", type: "Penthouse" },
  { label: "Villa", type: "Villa" },
  { label: "Townhouse", type: "House" },
  { label: "Apartment", type: "Apartment" },
  { label: "Investment", type: "Commercial" },
];

/** The dream-residence phrases the headline types through, in order. */
export const typedPhrases = [
  "waterfront villa.",
  "private sky penthouse.",
  "legacy country estate.",
  "city pied-à-terre.",
  "architectural icon.",
];
