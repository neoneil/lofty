import { NextResponse } from "next/server";

import { getStudentAccess } from "@/lib/access/student-access";
import { requireApiUser } from "@/lib/auth/require-api-auth";
import type { ServerUserContext } from "@/lib/auth/server-auth";
import { getIeltsProtectedDownload } from "@/lib/downloads/ielts-protected-assets";
import { createPrivateR2PlaybackUrl } from "@/lib/storage/r2-private";
import { normalizePublicStorageUrl } from "@/lib/storage/public-url";

export const dynamic = "force-dynamic";

const PRIVATE_RESPONSE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
};

function forbidden(message: string, status = 403) {
  return NextResponse.json(
    { ok: false, message },
    { status, headers: PRIVATE_RESPONSE_HEADERS },
  );
}

function safeFileName(value: string) {
  return value.replace(/[^A-Za-z0-9._-]+/g, "-");
}

async function proxyProtectedAudio({
  assetId,
  mode,
  supabase,
}: {
  assetId: string;
  mode: "inline" | "download";
  supabase: ServerUserContext["supabase"];
}) {
  if (!/^[0-9a-f-]{36}$/i.test(assetId)) {
    return forbidden("Invalid IELTS audio asset", 400);
  }

  const { data: asset, error } = await supabase
    .schema("ielts")
    .from("assets")
    .select("id, asset_type, bucket, storage_path, public_url, mime_type, metadata")
    .eq("id", assetId)
    .maybeSingle();

  if (error || !asset) {
    return forbidden("IELTS audio asset was not found", 404);
  }

  if (asset.asset_type !== "audio" || !asset.storage_path.includes("/listening/audio/")) {
    return forbidden("Invalid IELTS audio asset", 400);
  }

  const sourceUrl = normalizePublicStorageUrl(
    asset.public_url || asset.storage_path,
    asset.bucket || "ielts",
  );
  const upstream = await fetch(sourceUrl, { cache: "no-store" });

  if (!upstream.ok || !upstream.body) {
    return forbidden("IELTS audio is temporarily unavailable", 502);
  }

  const metadata = asset.metadata && typeof asset.metadata === "object"
    ? asset.metadata as Record<string, unknown>
    : null;
  const metadataFileName = typeof metadata?.file_name === "string" ? metadata.file_name : null;
  const pathFileName = asset.storage_path.split("/").pop() || `ielts-listening-${asset.id}.mp3`;
  const fileName = safeFileName(metadataFileName || pathFileName);
  const disposition = mode === "download" ? "attachment" : "inline";

  return new NextResponse(upstream.body, {
    headers: {
      ...PRIVATE_RESPONSE_HEADERS,
      "Content-Disposition": `${disposition}; filename="${fileName}"`,
      "Content-Type": asset.mime_type || upstream.headers.get("content-type") || "audio/mpeg",
    },
  });
}

export async function GET(request: Request) {
  const auth = await requireApiUser();
  if (!auth.ok) return auth.response;

  const access = await getStudentAccess(auth.user.id, auth.user.email ?? null);
  if (access.accountType === "ordinary") {
    return forbidden("Downloads require an active membership or VIP access");
  }
  if (!access.isAdmin && access.examType !== "ielts") {
    return forbidden("This download is available to IELTS students only");
  }

  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("mode") === "inline" ? "inline" : "download";

  if (searchParams.get("kind") === "audio") {
    return proxyProtectedAudio({
      assetId: searchParams.get("asset") ?? "",
      mode,
      supabase: auth.supabase,
    });
  }

  const download = getIeltsProtectedDownload(searchParams);
  if (!download) {
    return forbidden("Invalid IELTS download", 400);
  }

  const disposition = `${mode === "inline" ? "inline" : "attachment"}; filename="${safeFileName(download.fileName)}"`;
  const url = createPrivateR2PlaybackUrl(download.key, {
    responseContentDisposition: disposition,
    responseContentType: download.contentType,
  });
  const response = NextResponse.redirect(url, 307);
  Object.entries(PRIVATE_RESPONSE_HEADERS).forEach(([name, value]) => response.headers.set(name, value));
  return response;
}
