"use client";

import type { ImageLoaderProps } from "next/image";

const CLOUDINARY_UPLOAD = "/image/upload/";

/**
 * Serves Cloudinary images directly from Cloudinary's edge CDN with automatic modern format
 * negotiation (AVIF/WebP), perceptual quality, and width-capped resizing (`c_limit`), avoiding
 * Next.js `/_next/image` proxy hops and server-side re-encoding latency.
 */
export default function imageLoader({ src, width, quality }: ImageLoaderProps): string {
  if (src.startsWith("https://res.cloudinary.com/")) {
    const idx = src.indexOf(CLOUDINARY_UPLOAD);
    if (idx !== -1) {
      const prefix = src.slice(0, idx + CLOUDINARY_UPLOAD.length);
      const rest = src.slice(idx + CLOUDINARY_UPLOAD.length);
      // Avoid duplicating transforms if a URL already embeds them.
      if (rest.startsWith("f_auto,") || rest.startsWith("c_")) {
        return src;
      }
      const q = quality ? `q_${quality}` : "q_auto:eco";
      return `${prefix}f_auto,${q},c_limit,w_${width}/${rest}`;
    }
  }
  // External posters (such as i.ytimg.com) and small local assets serve directly.
  return src;
}
