"use client";

import { upload as uploadToBlob } from "@vercel/blob/client";
import { createMediaPathname, mediaPublicUrl } from "@/lib/blob-media";
import { compressImage } from "@/lib/image-compress";

/**
 * Upload one admin image and return a URL that works in local dev and on
 * Vercel. In production the browser talks directly to the private Blob store;
 * in dev the file is written to public/uploads and served locally.
 */
export async function uploadAdminImage(
  original: File,
  options?: { maxWidth?: number; quality?: number },
): Promise<string> {
  const file = await compressImage(
    original,
    options?.maxWidth ?? 1600,
    options?.quality ?? 0.82,
  );

  let mode: "blob" | "local" = "local";
  try {
    const modeResponse = await fetch("/api/admin/upload", {
      credentials: "include",
      cache: "no-store",
    });
    if (modeResponse.ok) {
      const info = (await modeResponse.json()) as { mode?: string };
      if (info.mode === "blob") mode = "blob";
    }
  } catch {
    // Keep the local fallback if the mode check fails.
  }

  if (mode === "blob") {
    const pathname = createMediaPathname(file);
    if (!pathname) throw new Error("Unsupported file type.");

    const blob = await uploadToBlob(pathname, file, {
      access: "private",
      handleUploadUrl: "/api/admin/upload",
      ...(file.type ? { contentType: file.type } : {}),
    });

    return mediaPublicUrl(blob.pathname);
  }

  const formData = new FormData();
  formData.append("file", file);
  const response = await fetch("/api/admin/upload", {
    method: "POST",
    body: formData,
    credentials: "include",
  });

  if (!response.ok) {
    const data = (await response.json().catch(() => ({}))) as {
      error?: { message?: string };
    };
    throw new Error(data?.error?.message ?? "Upload failed");
  }

  const data = (await response.json()) as { url: string };
  return data.url;
}
