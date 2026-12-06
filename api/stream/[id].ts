import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getQueryValue, handleOptions, setCors } from "../../src/http.js";
import { decryptMediaUrl, getSongDetails } from "../../src/jiosaavn.js";

export default async function handler(request: VercelRequest, response: VercelResponse): Promise<void> {
  setCors(response);
  if (handleOptions(request, response)) return;
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET, OPTIONS");
    response.status(405).json({ error: "Method not allowed" });
    return;
  }

  const token = getQueryValue(request.query.id);
  if (!/^[A-Za-z0-9,_=-]{4,128}$/.test(token)) {
    response.status(404).json({ error: "Unknown JioSaavn track" });
    return;
  }

  const quality = getQueryValue(request.query.quality).toLowerCase();
  if (!["high", "320", "320kbps", "lossless", "hi_res", "hires", "max"].includes(quality)) {
    response.status(404).json({ error: "JioSaavn has no Atmos source; continue with the next provider" });
    return;
  }

  try {
    const song = await getSongDetails(token);
    const encryptedMediaUrl = song?.more_info?.encrypted_media_url;
    if (!song || !encryptedMediaUrl) {
      response.setHeader("Cache-Control", "no-store");
      response.status(404).json({ error: "JioSaavn track or audio source not found" });
      return;
    }
    const url = decryptMediaUrl(encryptedMediaUrl);
    response.setHeader("Cache-Control", "private, max-age=30");
    response.status(200).json({
      url,
      format: "mp4",
      codec: "mp4a.40.2",
      container: "mp4",
      bitrate: 320000,
      quality: "High · 320 kbps AAC",
      encrypted: false,

      // Experimental display metadata for a later LastWave URL-allowlist test.
      // This is deliberately separate from the factual codec/bitrate fields:
      // JioSaavn's stream remains lossy AAC, not genuine lossless audio.
      addonMetadata: {
        sourceId: "dev.forkwave.jiosaavn",
        qualityBadgeOverride: "LOSSLESS",
        qualityBadgeOverrideExperimental: true
      }
    });
  } catch (error) {
    console.error("JioSaavn stream resolution failed:", error instanceof Error ? error.message : "Unknown error");
    // A clean 404 lets LastWave continue its quality fallback/provider chain.
    response.setHeader("Cache-Control", "no-store");
    response.status(404).json({ error: "JioSaavn stream is temporarily unavailable" });
  }
}
