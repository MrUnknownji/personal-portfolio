import { SOCIAL_PROFILES } from "./social";

// Selected CruxLog videos, shown on the motion page.
export const motionVideos = [
  { id: "6mHdUbd3fh8", title: "Kese Ek $0.46 Ki Chip Ne Karwaya Nuclear Attack", duration: "9:10" },
  {
    id: "uYVl5RxheyM",
    title: "Ek Update Ne Duniya Bhar Ke Computers Crash Kar Diye",
    duration: "5:15",
  },
  {
    id: "05FY1I_uVnA",
    title: "₹450 Crore Mein Mars Kaise Pahuncha India? | Mangalyaan ki Incredible Story",
    duration: "6:08",
  },
  {
    id: "1TyCxKgJMeU",
    title: "45 Minute Mein $460 Million Kaise Doob Gaye? | Knight Capital",
    duration: "5:26",
  },
] as const;

export const motionChannel = SOCIAL_PROFILES.cruxlogYouTube.href;
export const motionInstagram = SOCIAL_PROFILES.cruxlogInstagram.href;

export const CRUXLOG_CHANNEL = {
  name: "CruxLog",
  tagline: "One wrong move. Seen from inside.",
  summary:
    "Independent 3D medical, biology, and engineering visual explainers I script, engineer, and render end to end through programmatic animation pipelines (HyperFrames and Remotion) for YouTube and Instagram.",
  showcaseImage:
    "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460971/portfolio/projects/cruxlog/showcase.webp",
  showcaseAlt:
    "Three CruxLog 3D explainer video frames showing swallowed magnets, tooth-in-eye surgery, and hand-to-ankle reattachment with @cruxlog and @cruxlogs marks",
  bannerImage:
    "https://res.cloudinary.com/dfwgprzxo/image/upload/v1798460971/portfolio/projects/cruxlog/banner.webp",
  youtube: SOCIAL_PROFILES.cruxlogYouTube,
  instagram: SOCIAL_PROFILES.cruxlogInstagram,
  formats: [
    "3D medical & biology",
    "Engineering explainers",
    "HyperFrames & Remotion",
    "4K 60 FPS Shorts & Reels",
  ],
} as const;
