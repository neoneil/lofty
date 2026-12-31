import "server-only";

import type { ServerUserContext } from "@/lib/auth/server-auth";

const FALLBACK_ADMIN_EMAILS = new Set(["adelaideneocs@gmail.com"]);

export function isCardGalleryOwner(email: string | null | undefined) {
  const ownerEmail = process.env.LOFTY_CARD_GALLERY_OWNER_EMAIL?.trim().toLowerCase();
  const contactEmail = email?.trim().toLowerCase();
  if (!contactEmail) return false;
  return ownerEmail ? contactEmail === ownerEmail : FALLBACK_ADMIN_EMAILS.has(contactEmail);
}

export function canAccessAdmin(role: string | null | undefined, email: string | null | undefined) {
  return role === "admin" || role === "editor" || Boolean(email && FALLBACK_ADMIN_EMAILS.has(email));
}

export async function getAdminAccess(context: ServerUserContext) {
  const { data: profile } = await context.supabase.from("profiles").select("role").eq("id", context.user.id).maybeSingle();
  return canAccessAdmin(profile?.role, context.user.email);
}
