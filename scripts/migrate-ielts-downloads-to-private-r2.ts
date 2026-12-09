import fs from "node:fs/promises";
import path from "node:path";

import {
  getCambridgeBookDownload,
  getCompleteTapescriptDownload,
  getTapescriptDownload,
} from "../lib/downloads/ielts-protected-assets";
import { createPrivateR2PresignedUrl } from "../lib/storage/r2-private";

const publicR2Base = (process.env.NEXT_PUBLIC_CLOUDFLARE_R2_PUBLIC_URL ?? "").replace(/\/+$/, "");

async function existsInPrivateR2(key: string) {
  const response = await fetch(createPrivateR2PresignedUrl({ method: "HEAD", key }));
  return response.ok;
}

async function upload(key: string, payload: Uint8Array) {
  const response = await fetch(createPrivateR2PresignedUrl({ method: "PUT", key, expiresInSeconds: 900 }), {
    method: "PUT",
    headers: { "Content-Type": "application/pdf" },
    body: Buffer.from(payload),
  });
  if (!response.ok) throw new Error(`Upload failed for ${key}: ${response.status}`);
}

async function readLocalOrPublicBook(bookNumber: number) {
  const fileName = `Cambridge-IELTS-${String(bookNumber).padStart(2, "0")}.pdf`;
  const localPath = path.join(process.cwd(), "public", "cambridge_ielts", fileName);
  try {
    return new Uint8Array(await fs.readFile(localPath));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  if (!publicR2Base) throw new Error(`Missing local file and public R2 URL for ${fileName}`);
  const response = await fetch(`${publicR2Base}/${encodeURIComponent(`ielts/cambridge_ielts/${fileName}`)}`);
  if (!response.ok) throw new Error(`Public source download failed for ${fileName}: ${response.status}`);
  return new Uint8Array(await response.arrayBuffer());
}

async function migrateEntry(key: string, load: () => Promise<Uint8Array>) {
  if (await existsInPrivateR2(key)) {
    console.log(`skip ${key}`);
    return;
  }
  console.log(`upload ${key}`);
  await upload(key, await load());
}

async function main() {
  for (let book = 4; book <= 21; book += 1) {
    const download = getCambridgeBookDownload(book);
    if (!download) continue;
    await migrateEntry(download.key, () => readLocalOrPublicBook(book));
  }

  const complete = getCompleteTapescriptDownload();
  await migrateEntry(complete.key, async () => new Uint8Array(await fs.readFile(
    path.join(process.cwd(), "public", "ielts", "listening", complete.fileName),
  )));

  for (let book = 9; book <= 21; book += 1) {
    const download = getTapescriptDownload(book);
    if (!download) continue;
    await migrateEntry(download.key, async () => new Uint8Array(await fs.readFile(
      path.join(process.cwd(), "public", "ielts", "listening", "tapescripts", download.fileName),
    )));
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
