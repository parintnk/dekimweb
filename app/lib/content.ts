import type { Article, Block } from "../blog/articles";
import { articles as staticArticles } from "../blog/articles";
import type { ServiceDetail } from "../services/details";
import { serviceDetails as staticDetails } from "../services/details";
import type { MounjaroRate, RateRow } from "../services/rates";
import {
  galleryPhotos as staticGallery,
  promotions as staticPromotions,
  serviceCards as staticCards,
  team as staticTeam,
  type GalleryPhoto,
  type Promotion,
  type ServiceCard,
  type TeamMember,
} from "./static-content";
import { unstable_cache } from "next/cache";
import type { Frame } from "./frame";
import { supabase } from "./supabase";

// ponytail: every getter follows the same rule — rows in the table win, an empty table (or a
// Supabase hiccup) falls back to the original hard-coded content, so the site can never go blank.

type ServiceRow = {
  slug: string;
  title: string;
  subtitle: string;
  card_detail: string;
  brands: string[];
  price_from: string;
  unit: string;
  image_url: string;
  detail_image_url: string;
  tagline: string;
  excerpt: string;
  blocks: Block[];
  body_html: string;
  related_label: string | null;
  related_href: string | null;
  fit: string;
  rates: RateRow[];
  mounjaro_rates: MounjaroRate[];
  updated_at?: string;
  created_at?: string;
};

// ponytail: one shared cache keyed by table name — dedupes repeat queries within a request
// (generateMetadata + page) and across requests on the dynamic /blog route. Admin saves call
// refreshSite (admin/refresh.ts), which clears it; the 1h expiry only catches direct DB edits.
// A shorter revalidate here drags every static page down to it (and burns Vercel ISR writes).
const cachedRows = unstable_cache(
  async (table: string): Promise<unknown[]> => {
    try {
      const { data, error } = await supabase
        .from(table)
        .select("*")
        .eq("hidden", false)
        .order("sort_order", { ascending: true });
      if (error || !data?.length) return [];
      return data;
    } catch {
      return [];
    }
  },
  ["content-rows"],
  { revalidate: 3600 },
);

async function rows<T>(table: string): Promise<T[]> {
  return (await cachedRows(table)) as T[];
}

export async function getServiceCards(): Promise<ServiceCard[]> {
  const data = await rows<ServiceRow>("services");
  const cards = data.filter((r) => r.price_from !== "");
  if (!cards.length) return staticCards;
  return cards.map((r) => ({
    image: r.image_url,
    slug: r.slug,
    title: r.title,
    subtitle: r.subtitle,
    detail: r.card_detail,
    brands: r.brands,
    from: r.price_from,
    unit: r.unit,
  }));
}

export async function getServiceDetails(): Promise<ServiceDetail[]> {
  // ponytail: no slug = half-filled admin record — it would render a blank card and a dead
  // /services/ URL in the sitemap
  const data = (await rows<ServiceRow>("services")).filter((r) => r.slug);
  if (!data.length) return staticDetails;
  return data.map((r) => ({
    slug: r.slug,
    title: r.title,
    subtitle: r.subtitle,
    tagline: r.tagline,
    image: r.detail_image_url || r.image_url || undefined,
    excerpt: r.excerpt,
    blocks: r.blocks,
    html: r.body_html || undefined,
    related:
      r.related_label && r.related_href
        ? { label: r.related_label, href: r.related_href }
        : undefined,
    fit: r.fit || undefined,
    rates: r.rates?.length ? r.rates : undefined,
    mounjaroRates: r.mounjaro_rates?.length ? r.mounjaro_rates : undefined,
    updatedAt: r.updated_at ?? r.created_at,
  }));
}

export type ServicePricing = {
  slug: string;
  title: string;
  subtitle: string;
  blurb: string;
  image?: string;
  fit: string;
  rates: RateRow[];
  mounjaroRates: MounjaroRate[];
};

// ponytail: the /services listing (zigzag cards + Mounjaro band) — same 60s-cached rows as the
// getters above, so no extra query. Reuses the card image_url (4:3) and card_detail as the blurb.
export async function getServicePricing(): Promise<ServicePricing[]> {
  const data = (await rows<ServiceRow>("services")).filter((r) => r.slug);
  if (data.length)
    return data.map((r) => ({
      slug: r.slug,
      title: r.title,
      subtitle: r.subtitle,
      blurb: r.card_detail,
      image: r.image_url || undefined,
      fit: r.fit,
      rates: r.rates ?? [],
      mounjaroRates: r.mounjaro_rates ?? [],
    }));
  return staticDetails.map((d) => ({
    slug: d.slug,
    title: d.title,
    subtitle: d.subtitle,
    blurb: "",
    image: d.image,
    fit: d.fit ?? "",
    rates: d.rates ?? [],
    mounjaroRates: d.mounjaroRates ?? [],
  }));
}

export async function getResults(): Promise<{ src: string; alt: string }[]> {
  const data = await rows<{ image_url: string; alt: string }>("results");
  return data.map((r) => ({ src: r.image_url, alt: r.alt }));
}

export async function getPromotions(): Promise<Promotion[]> {
  const data = await rows<{
    image_url: string;
    alt: string;
    width: number;
    height: number;
  }>("promotions");
  if (!data.length) return staticPromotions;
  return data.map((r) => ({
    src: r.image_url,
    alt: r.alt,
    width: r.width,
    height: r.height,
  }));
}

export async function getArticles(): Promise<Article[]> {
  const data = await rows<{
    slug: string;
    title: string;
    category: string;
    excerpt: string;
    image_url: string;
    image_pos: string;
    blocks: Block[];
    body_html: string;
    updated_at?: string;
    created_at?: string;
  }>("articles");
  if (!data.length) return staticArticles;
  return data.map((r) => ({
    slug: r.slug,
    title: r.title,
    category: r.category,
    excerpt: r.excerpt,
    image: r.image_url || undefined,
    imagePos: r.image_pos || undefined,
    blocks: r.blocks,
    html: r.body_html || undefined,
    updatedAt: r.updated_at ?? r.created_at,
  }));
}

export async function getTeam(): Promise<TeamMember[]> {
  const data = await rows<{
    image_url: string;
    name: string;
    role: string;
    quote: string;
  }>("team");
  if (!data.length) return staticTeam;
  return data.map((r) => ({
    image: r.image_url,
    name: r.name,
    role: r.role,
    quote: r.quote,
  }));
}

export async function getGallery(): Promise<GalleryPhoto[]> {
  const data = await rows<{
    image_url: string;
    alt: string;
    width: number;
    height: number;
  }>("gallery");
  if (!data.length) return staticGallery;
  return data.map((r) => ({
    src: r.image_url,
    alt: r.alt,
    w: r.width,
    h: r.height,
  }));
}

export type Hero = {
  desktop: string;
  mobile: string;
  desktopFrame: Frame;
  mobileFrame: Frame;
  alt: string;
};

// every visible row with an image, in sort order. Empty = no admin hero yet → the page keeps
// its original hard-coded /hero1.png framing.
export async function getHeroes(): Promise<Hero[]> {
  const data = await rows<{
    image_url: string;
    mobile_image_url: string;
    desktop_frame: Frame;
    mobile_frame: Frame;
    alt: string;
  }>("hero");
  return data
    .filter((r) => r.image_url)
    .map((r) => ({
      desktop: r.image_url,
      // no mobile upload → mobile reuses the desktop photo with its own (mobile) framing
      mobile: r.mobile_image_url || r.image_url,
      desktopFrame: r.desktop_frame,
      mobileFrame: r.mobile_frame,
      alt: r.alt,
    }));
}
