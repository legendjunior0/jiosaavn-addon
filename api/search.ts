import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getQueryValue, handleOptions, setCors } from "../src/http.js";
import { searchSongs } from "../src/jiosaavn.js";

function supportsSearchQuality(value: string): boolean {
  const quality = value.trim().toLowerCase();
  return !quality || ["high", "320", "320kbps", "lossless", "hi_res", "hires", "max"].includes(quality);
}

export default async function handler(request: VercelRequest, response: VercelResponse): Promise<void> {
  setCors(response);
  if (handleOptions(request, response)) return;
  if (request.method !== "GET") {
    response.setHeader("Allow", "GET, OPTIONS");
    response.status(405).json({ error: "Method not allowed", tracks: [] });
    return;
  }
  const query = getQueryValue(request.query.q).trim();
  if (!query || query.length > 200) {
    response.status(400).json({ error: "A search query of 1-200 characters is required", tracks: [] });
    return;
  }
  const quality = getQueryValue(request.query.quality);
  const atmos = getQueryValue(request.query.atmos).toLowerCase();
  if (!supportsSearchQuality(quality) || atmos === "auto" || atmos === "true" || quality === "atmos") {
    response.setHeader("Cache-Control", "public, max-age=20, s-maxage=60");
    response.status(200).json({ tracks: [] });
    return;
  }
  try {
    const tracks = await searchSongs(query);
    response.setHeader("Cache-Control", "public, max-age=20, s-maxage=60");
    response.status(200).json({ tracks });
  } catch (error) {
    console.error("JioSaavn search failed:", error instanceof Error ? error.message : "Unknown error");
    // A transient upstream miss should not make LastWave quarantine the addon.\n    response.setHeader("Cache-Control", "no-store");\n    response.status(200).json({ tracks: [] });
  }
}