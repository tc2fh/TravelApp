import type { Itinerary, TripInput } from "../schemas";

export interface SharePayload {
  tripInput: TripInput;
  itinerary: Itinerary;
}

function toBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  const b64 = typeof window === "undefined" ? Buffer.from(bin, "binary").toString("base64") : btoa(bin);
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(b64: string): Uint8Array {
  const padded = b64.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((b64.length + 3) % 4);
  const bin = typeof window === "undefined" ? Buffer.from(padded, "base64").toString("binary") : atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function isGzipped(bytes: Uint8Array): boolean {
  return bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b;
}

async function gzipCompress(input: Uint8Array): Promise<Uint8Array> {
  if (typeof CompressionStream === "undefined") return input;
  try {
    const blob = new Blob([input as BlobPart]);
    if (typeof blob.stream !== "function") return input;
    const stream = blob.stream().pipeThrough(new CompressionStream("gzip"));
    const buf = await new Response(stream).arrayBuffer();
    return new Uint8Array(buf);
  } catch {
    return input;
  }
}

async function gzipDecompress(input: Uint8Array): Promise<Uint8Array> {
  if (!isGzipped(input)) return input;
  if (typeof DecompressionStream === "undefined") return input;
  try {
    const blob = new Blob([input as BlobPart]);
    if (typeof blob.stream !== "function") return input;
    const stream = blob.stream().pipeThrough(new DecompressionStream("gzip"));
    const buf = await new Response(stream).arrayBuffer();
    return new Uint8Array(buf);
  } catch {
    return input;
  }
}

export async function encodeShare(payload: SharePayload): Promise<string> {
  const json = JSON.stringify(payload);
  const compressed = await gzipCompress(new TextEncoder().encode(json));
  return toBase64Url(compressed);
}

export async function decodeShare(token: string): Promise<SharePayload> {
  const decompressed = await gzipDecompress(fromBase64Url(token));
  const json = new TextDecoder().decode(decompressed);
  return JSON.parse(json) as SharePayload;
}
