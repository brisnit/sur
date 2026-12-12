import type { VideoSource } from "./types";

export type ResolvedSource = { src: string; type: string }[];

/**
 * Provider-agnostic playback sources. Local demo files today; adaptive HLS from Mux or
 * Cloudflare Stream once NEXT_PUBLIC_VIDEO_PROVIDER and playback ids are configured.
 * Safari plays HLS natively; Chromium/Firefox need hls.js (see docs/integrations.md).
 */
export function resolveSources(source: VideoSource): ResolvedSource {
  switch (source.provider) {
    case "mux":
      return source.playbackId ? [{ src: `https://stream.mux.com/${source.playbackId}.m3u8`, type: "application/x-mpegURL" }] : [];
    case "cloudflare": {
      const sub = process.env.NEXT_PUBLIC_CLOUDFLARE_STREAM_SUBDOMAIN;
      return source.playbackId && sub ? [{ src: `https://${sub}/${source.playbackId}/manifest/video.m3u8`, type: "application/x-mpegURL" }] : [];
    }
    case "local":
      return [source.webm && { src: source.webm, type: "video/webm" }, source.mp4 && { src: source.mp4, type: "video/mp4" }].filter(Boolean) as ResolvedSource;
    default:
      return [];
  }
}

export const posterFor = (source: VideoSource, fallback: string) =>
  source.provider === "mux" && source.playbackId ? `https://image.mux.com/${source.playbackId}/thumbnail.jpg?width=1600` : fallback;

export type Cue = { start: number; end: number; text: string };

/** Minimal WebVTT parser (timestamps + text) for custom-styled caption overlays. */
export function parseVtt(vtt: string): Cue[] {
  const toSec = (t: string) => {
    const p = t.trim().split(":").map(Number);
    return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1];
  };
  return vtt
    .replace(/\r/g, "")
    .split(/\n\n+/)
    .map((block) => {
      const lines = block.split("\n");
      const i = lines.findIndex((l) => l.includes("-->"));
      if (i < 0) return null;
      const [a, b] = lines[i].split("-->");
      return { start: toSec(a), end: toSec(b.split(" ")[1] ? b.trim().split(" ")[0] : b), text: lines.slice(i + 1).join("\n").trim() };
    })
    .filter((c): c is Cue => Boolean(c && c.text));
}
