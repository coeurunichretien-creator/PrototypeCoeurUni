export const uid = () => Math.random().toString(36).slice(2, 10);

export function ago(at: number, now = Date.now()): string {
  const s = Math.max(0, Math.round((now - at) / 1000));
  if (s < 60) return "à l'instant";
  const m = Math.round(s / 60);
  if (m < 60) return `il y a ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `il y a ${h} h`;
  const d = Math.round(h / 24);
  if (d < 7) return `il y a ${d} j`;
  return new Date(at).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

export function clock(at: number): string {
  return new Date(at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

export function chatDay(at: number, now = Date.now()): string {
  const d = new Date(at);
  const n = new Date(now);
  if (d.toDateString() === n.toDateString()) return clock(at);
  const y = new Date(now - 864e5);
  if (d.toDateString() === y.toDateString()) return "Hier";
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

export function eventDate(at: number): { day: string; month: string; weekday: string; time: string; full: string } {
  const d = new Date(at);
  return {
    day: String(d.getDate()),
    month: d.toLocaleDateString("fr-FR", { month: "short" }).replace(".", ""),
    weekday: d.toLocaleDateString("fr-FR", { weekday: "long" }),
    time: clock(at).replace(":", "h"),
    full: d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }),
  };
}

export const fcfa = (n: number) => (n === 0 ? "Gratuit" : `${n.toLocaleString("fr-FR").replace(/ | /g, " ")} FCFA`);

export function ageFrom(birth: string): number {
  const [y, mo, d] = birth.split("-").map(Number);
  const b = new Date(y, (mo || 1) - 1, d || 1);
  const n = new Date();
  let a = n.getFullYear() - b.getFullYear();
  if (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) a--;
  return a;
}

export const mmss = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;

/** Identifiant d'une vidéo YouTube, ou null si le lien ne vient pas de YouTube. */
export function youtubeId(url: string): string | null {
  let u: URL;
  try { u = new URL(/^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`); } catch { return null; }
  const host = u.hostname.replace(/^(www|m|music)\./, "");
  const id = host === "youtu.be" ? u.pathname.slice(1).split("/")[0]
    : host === "youtube.com" ? u.searchParams.get("v") ?? u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]{11})/)?.[1] ?? ""
    : "";
  return /^[\w-]{11}$/.test(id) ? id : null;
}

/** Réduit une image choisie par l'utilisateur pour tenir dans le stockage du navigateur. Avec `info`, renvoie aussi la taille d'origine. */
export function fileToDataUrl(file: File, max?: number): Promise<string>;
export function fileToDataUrl(file: File, max: number, info: true): Promise<{ src: string; width: number; height: number }>;
export function fileToDataUrl(file: File, max = 900, info?: true): Promise<string | { src: string; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const r = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * r);
      c.height = Math.round(img.height * r);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      const src = c.toDataURL("image/jpeg", 0.72);
      resolve(info ? { src, width: img.width, height: img.height } : src);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("image illisible")); };
    img.src = url;
  });
}

/** Comme fileToDataUrl, mais renvoie null si le fichier n'est pas une image lisible. */
export const readImage = (file: File, max?: number) => fileToDataUrl(file, max).catch(() => null);

/** Vrai si le texte ne contient qu'un à trois emojis : on les affiche alors en grand, sans bulle. */
const EMOJI_ONLY = new RegExp("^(?:\\p{Extended_Pictographic}(?:\\uFE0F|\\u200D\\p{Extended_Pictographic}|[\\u{1F3FB}-\\u{1F3FF}])*\\s*){1,3}$", "u");
export const emojiOnly = (t: string) => EMOJI_ONLY.test(t.trim());

export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(" ");

export const remaining = (until: number) => {
  const h = Math.max(0, (until - Date.now()) / 3600_000);
  return h >= 48 ? `${Math.round(h / 24)} jours` : h >= 1 ? `${Math.round(h)} h` : `${Math.max(1, Math.round(h * 60))} min`;
};
