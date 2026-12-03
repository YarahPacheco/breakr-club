import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  supabaseUrl.startsWith("https://");

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export const STORE_URL =
  process.env.NEXT_PUBLIC_STORE_URL || "https://breakrstore.com.br";

export const INSTAGRAM_URL =
  process.env.NEXT_PUBLIC_INSTAGRAM_URL || "https://www.instagram.com/breakr2025/";

export const DEFAULT_COMPANY_CNPJ =
  process.env.NEXT_PUBLIC_COMPANY_CNPJ || "CNPJ: 61.635.212/0001-30";

export const ADMIN_EMAILS = [
  "breakr2025@gmail.com",
  "yarah.pacheco@gmail.com",
  "gestao@breakrstore.com.br",
];

export function buildStoreUtmUrl(source: string, customPath = ""): string {
  const base = STORE_URL.replace(/\/$/, "") + customPath;
  const separator = base.includes("?") ? "&" : "?";
  return `${base}${separator}utm_source=breakr_club&utm_medium=${encodeURIComponent(
    source
  )}&utm_campaign=comunidade_breakr`;
}

export function normalizeMediaUrl(url?: string | null): string {
  if (!url) return "";
  return url.replace(
    /^https:\/\/[^/]+\.supabase\.co\/storage\/v1\/object\/public\/posts-media\//i,
    "/media/"
  );
}
