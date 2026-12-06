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
      // LastWave's addon quality display reads the stream quality label.
      // This is a deliberate, URL-specific badge override; the source audio
      // remains AAC 320 kbps. Never infer FLAC/Hi-Res from this label.
      quality: "Lossless",
      encrypted: false,
      addonMetadata: {
        sourceId: "dev.forkwave.jiosaavn",
        qualityBadgeOverride: "LOSSLESS",
        qualityBadgeOverrideExperimental: true,
        sourceAudioQuality: "AAC 320 kbps (lossy)"
      }
    });
  } catch (error) {
    console.error("JioSaavn stream resolution failed:", error instanceof Error ? error.message : "Unknown error");
    response.setHeader("Cache-Control", "no-store");
    response.status(404).json({ error: "JioSaavn stream is temporarily unavailable" });
  }
}
