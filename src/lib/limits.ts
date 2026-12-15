import { useStore } from "./store";
import { fileToDataUrl } from "./utils";

/** Longueurs maximales des textes, en caractères. */
export const TEXT = {
  message: 1000,
  post: 1000,
  temoignage: 2000,
  comment: 300,
  prayer: 500,
  prayerNote: 140,
  storyCaption: 100,
  bio: 400,
  name: 30,
  job: 50,
  church: 60,
  eventTitle: 70,
  eventPlace: 80,
  eventAbout: 800,
  tierName: 24,
  email: 120,
  password: 64,
  search: 40,
} as const;

/** Durées maximales des enregistrements, en secondes, et débit de la voix. */
export const AUDIO = { post: 120, prayer: 90, bitsPerSecond: 16000 } as const;

/** Poids maximal du fichier choisi, et plus grand côté de l'image gardée après compression, en pixels. */
export const IMAGE = {
  maxFileMb: 10,
  minSide: 320,
  side: { profile: 800, post: 1080, story: 1080, message: 960, document: 1000, cover: 1280 },
} as const;

export const duration = (sec: number) => (sec % 60 ? `${Math.floor(sec / 60)} min ${sec % 60}` : `${sec / 60} min`);

/** Lit une image choisie par le membre. En cas de refus, explique pourquoi et renvoie null. */
export async function loadImage(file: File, kind: keyof typeof IMAGE.side): Promise<string | null> {
  const say = (t: string) => { useStore.getState().say(t, "warn"); return null; };
  if (!file.type.startsWith("image/")) return say("Choisissez une image (JPEG, PNG ou WebP).");
  if (file.size > IMAGE.maxFileMb * 1024 * 1024) return say(`Cette image dépasse ${IMAGE.maxFileMb} Mo. Choisissez-en une plus légère.`);
  try {
    const { src, width, height } = await fileToDataUrl(file, IMAGE.side[kind], true);
    if (kind === "profile" && Math.min(width, height) < IMAGE.minSide) return say(`Cette photo est trop petite. Il faut au moins ${IMAGE.minSide} pixels de côté.`);
    return src;
  } catch {
    return say("Cette image n'a pas pu être lue. Essayez un fichier JPEG ou PNG.");
  }
}
