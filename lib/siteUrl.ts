/** A preview, local build or generated Vercel deployment must never advertise its own host. */
const productionUrl = "https://sandeep-portfolio-nu.vercel.app";
export const SITE_URL =
  process.env.VERCEL_ENV === "preview"
    ? productionUrl
    : (process.env.NEXT_PUBLIC_SITE_URL || productionUrl).replace(/\/$/, "");

export const absolute = (path: string) => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
