"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  AUTO_REPLIES, FRIEND_REPLIES, CEvent, COMMUNITY_ONLY, Comment, FREE_EVENTS_PER_MONTH, FREE_LIKES_PER_DAY, Gender, MEMBERS, MotivationId, PRAYER_QUOTA, PRAYER_QUOTA_PREMIUM, PREMIUM_PLANS, PRO_PLANS, Post, PostKind, Prayer,
  PROMOTIONS, REFERRAL_BOOST_DAYS, Story, VOICE_LIMITS, byId, seedEvents, seedPosts, seedPrayers, seedStories,
} from "./data";
import { hasEnded, serviceFee, tierPrice } from "./events";
import { seatCode } from "./ticket";
import { uid } from "./utils";

export type Me = {
  firstName: string; lastName: string; gender: Gender; birth: string; country: string; city: string; bio: string;
  photo?: string; avatar?: number; confession: string; practice: string; church: string; intent: string; timeline: string;
  /** Diocèse, dénomination, assemblée, fédération ou juridiction, selon la confession (facultatif). */
  network?: string;
  expectations: string[]; interests: string[]; job: string;
  /** Raisons de rejoindre CoeurUni. Sans « mariage », le membre n'apparaît pas dans les rencontres. */
  motivations: MotivationId[];
  /** Photo de couverture du profil (facultative). */
  cover?: string;
};
/** Vrai si le membre a rejoint CoeurUni (aussi) pour rencontrer quelqu'un. */
/** Délai entre deux rappels de profil : assez long pour ne pas lasser. */
export const NUDGE_EVERY = 3 * 24 * 3600_000;
export const wantsDating = (me: Pick<Me, "motivations"> | null | undefined) => !!me?.motivations?.includes("mariage");

export type NotifType = "like" | "match" | "message" | "comment" | "ami" | "recompense" | "priere" | "evenement" | "compte";
export type Notif = { id: string; type: NotifType; title: string; text: string; at: number; read: boolean; href: string; actorId?: string };
/** `story` : le message répond à une story de l'autre membre. */
export type MessageMedia = { image?: string; audio?: string; audioSec?: number; story?: boolean };
/** Accusé de lecture de mes messages : envoyé, remis à l'appareil du destinataire, puis lu. */
export type MessageStatus = "sent" | "delivered" | "read";
export type Message = { id: string; from: "me" | "them"; text: string; at: number; status?: MessageStatus } & MessageMedia;
/** Un ancien message sans statut est considéré comme lu. */
export const statusOf = (m: Message): MessageStatus => m.status ?? "read";
export type Match = { memberId: string; at: number };
export type Filters = {
  /** Genre recherché. Vide : le genre opposé au sien, comme avant ce filtre. */
  gender: Gender | "";
  country: string; city: string; ageMin: number; ageMax: number; confession: string;
  /** Communauté chrétienne, précisée une fois la confession choisie : lieu de culte et rattachement. */
  church: string; network: string;
  intent: string; certifiedOnly: boolean; onlineOnly: boolean; practice: string;
  /** Filtres avancés ajoutés ensuite : absents des réglages enregistrés avant eux. */
  timeline?: string; interests?: string[];
};
type QueueItem = { id: string; kind: "likeback" | "delivered" | "typing" | "reply" | "friendAccept" | "certified" | "firstMessage" | "eventOk" | "sale"; at: number; memberId?: string };
export type Ticket = { eventId: string; code: string; at: number; tierId?: string; tierName?: string; qty: number; paid: number; fee?: number };
/** Un billet vendu sur un événement de l'utilisateur. `entered` liste les places déjà validées à l'entrée. */
export type Sale = { id: string; memberId: string; tierId?: string; tierName?: string; qty: number; price: number; at: number; code: string; entered: string[] };
export type Report = { id: string; kind: string; targetId: string; reason: string; at: number };

export const DEFAULT_FILTERS: Filters = { gender: "", country: "", city: "", ageMin: 22, ageMax: 45, confession: "", church: "", network: "", intent: "", certifiedOnly: false, onlineOnly: false, practice: "", timeline: "", interests: [] };

export const NOTIF_LABELS: Record<NotifType, string> = {
  like: "Likes reçus", match: "Nouveaux Matchs", message: "Messages", comment: "Commentaires et réactions", ami: "Demandes d'ami",
  recompense: "Récompenses de parrainage", priere: "Soutiens à mes prières", evenement: "Rappels d'événements", compte: "Compte et certification",
};

type Data = {
  seededAt: number;
  account: { email: string; provider: "email" | "google" | "apple"; verified: boolean; pass?: string } | null;
  loggedIn: boolean;
  me: Me | null;
  certification: "none" | "pending" | "certified";
  /** Prochain moment où un rappel « complétez votre profil » peut s'afficher sur l'accueil. */
  profileNudgeAt: number;
  premiumUntil: number;
  premiumPlan: string;
  autoRenew: boolean;
  boostUntil: number;
  /** CoeurUni Pro, l'offre des organisateurs. */
  proUntil: number; proPlan: string; proAutoRenew: boolean;
  /** Ventes des événements proposés par l'utilisateur, par événement. */
  sales: Record<string, Sale[]>;
  liked: string[]; passed: string[]; likedMe: string[]; matches: Match[];
  /** Matchs retirés : ces membres ne reviennent plus dans les rencontres. */
  unmatched: string[];
  /** Likes reçus déjà vus, pour ne compter que les nouveaux dans la barre d'onglets. */
  seenLikes: string[];
  likeDay: string; likeCount: number;
  chats: Record<string, Message[]>; unread: Record<string, number>;
  friends: Record<string, "friend" | "sent" | "received">;
  blocked: string[]; reports: Report[]; hidden: string[];
  posts: Post[]; stories: Story[]; prayers: Prayer[];
  events: CEvent[]; tickets: Ticket[]; interested: string[];
  quiz: Record<string, { best: number; total: number; plays: number }>;
  notifs: Notif[];
  notifPrefs: Record<NotifType, boolean>;
  privacy: { showOnline: boolean; showCity: boolean; discoverable: boolean; friendRequests: boolean };
  lang: "fr" | "en";
  filters: Filters;
  referral: { code: string; filleuls: { name: string; at: number }[]; claimed: string };
  /** Compte créé avec le code d'un proche : le Boost de bienvenue démarre à la création du profil. */
  referred: boolean;
  queue: QueueItem[];
  ambientAt: number; ambientIdx: number;
};

type Transient = {
  typing: Record<string, boolean>;
  banner: Notif | null;
  toast: { id: string; text: string; tone: "ok" | "info" | "warn" } | null;
  matchReveal: string | null;
};

type Actions = {
  signUp: (email: string, provider: "email" | "google" | "apple", password?: string, referralCode?: string) => boolean;
  verifyEmail: () => void;
  /** Sans mot de passe : connexion Google ou Apple. "social" : le compte existe mais a été créé avec Google ou Apple. */
  signIn: (email: string, password?: string) => "ok" | "none" | "wrong" | "social";
  resetPassword: (email: string, password: string) => boolean;
  signOut: () => void;
  deleteAccount: () => void;
  resetAll: () => void;
  startDemo: (gender: Gender) => void;
  completeProfile: (me: Me) => void;
  updateMe: (patch: Partial<Me>) => void;
  setFilters: (f: Filters) => void;
  /** Reporte le rappel de profil de quelques jours. */
  snoozeProfileNudge: () => void;
  like: (id: string) => "ok" | "match" | "quota";
  pass: (id: string) => void;
  rewind: (id?: string) => void;
  seeLikes: () => void;
  closeMatchReveal: () => void;
  sendMessage: (memberId: string, text: string, media?: MessageMedia) => string;
  openChat: (memberId: string) => void;
  unmatch: (memberId: string) => void;
  sendFriend: (id: string) => void;
  answerFriend: (id: string, accept: boolean) => void;
  removeFriend: (id: string) => void;
  block: (id: string) => void;
  unblock: (id: string) => void;
  report: (kind: string, targetId: string, reason: string) => void;
  addPost: (p: { kind: PostKind; text: string; image?: string; audioSec?: number; audio?: string; videoId?: string }) => void;
  deletePost: (id: string) => void;
  react: (postId: string, key: string) => void;
  sharePost: (postId: string) => void;
  comment: (scope: "post" | "prayer", targetId: string, text: string, parentId?: string) => void;
  addStory: (image: string, caption: string) => void;
  seeStory: (id: string) => void;
  prayerLeft: () => { ecrit: number; audio: number };
  /** Quota du mois selon l'offre du membre. */
  prayerQuota: () => { ecrit: number; audio: number };
  addPrayer: (kind: "ecrit" | "audio", text: string, audioSec?: number, audio?: string) => boolean;
  support: (id: string) => void;
  /** L'auteur remercie ceux qui ont prié pour son intention. */
  thankPrayer: (id: string, text: string) => void;
  /** Met une intention de l'utilisateur en avant, ou prolonge la mise en avant. */
  featurePrayer: (id: string, days: number) => void;
  /** Messages vocaux encore possibles aujourd'hui, et durée maximale d'un message, selon l'offre. */
  voiceLeft: () => { left: number; maxSec: number; perDay: number };
  rsvp: (eventId: string, tierId?: string, qty?: number) => void;
  /** Met l'événement de l'organisateur à la une, ou prolonge la mise à la une. */
  featureEvent: (eventId: string, days: number) => void;
  cancelRsvp: (eventId: string) => void;
  toggleInterested: (eventId: string) => void;
  proposeEvent: (e: Omit<CEvent, "id" | "taken" | "goingIds" | "mine" | "pending">) => string;
  withdrawEvent: (id: string) => void;
  saveQuiz: (id: string, score: number, total: number) => void;
  subscribe: (planId: string) => void;
  subscribePro: (planId: string) => void;
  cancelPro: () => void;
  /** Événements que l'utilisateur peut encore proposer ce mois-ci. */
  eventsLeft: () => number;
  /** Valide une place à l'entrée à partir de la référence du billet. */
  checkIn: (eventId: string, code: string) => "ok" | "deja" | "inconnu";
  cancelPremium: () => void;
  buyBoost: (days: number) => void;
  submitCertification: () => void;
  addReferral: () => void;
  readNotif: (id: string) => void;
  readAllNotifs: () => void;
  setNotifPref: (t: NotifType, v: boolean) => void;
  setPrivacy: (k: keyof Data["privacy"], v: boolean) => void;
  setLang: (l: "fr" | "en") => void;
  say: (text: string, tone?: "ok" | "info" | "warn") => void;
  clearToast: () => void;
  clearBanner: () => void;
  tick: (activeChat: string | null) => void;
  demoIncomingLike: () => void;
  refreshTime: () => void;
};

export type Store = Data & Transient & Actions;

const allPrefs = (): Record<NotifType, boolean> => ({ like: true, match: true, message: true, comment: true, ami: true, recompense: true, priere: true, evenement: true, compte: true });

function blank(): Data {
  const now = Date.now();
  return {
    seededAt: now, account: null, loggedIn: false, me: null, certification: "none", profileNudgeAt: 0, premiumUntil: 0, premiumPlan: "", autoRenew: false, boostUntil: 0, proUntil: 0, proPlan: "", proAutoRenew: false, sales: {},
    liked: [], passed: [], likedMe: [], matches: [], unmatched: [], seenLikes: [], likeDay: "", likeCount: 0, chats: {}, unread: {}, friends: {}, blocked: [], reports: [], hidden: [],
    posts: seedPosts(now), stories: seedStories(now), prayers: seedPrayers(now), events: seedEvents(now), tickets: [], interested: [], quiz: {},
    notifs: [], notifPrefs: allPrefs(), privacy: { showOnline: true, showCity: true, discoverable: true, friendRequests: true }, lang: "fr",
    filters: DEFAULT_FILTERS, referral: { code: "", filleuls: [], claimed: "" }, referred: false, queue: [], ambientAt: now + 35_000, ambientIdx: 0,
  };
}

export const DEMO_PASSWORD = "demo1234";

/** Empreinte du mot de passe : il n'est jamais gardé en clair, même dans le prototype. L'application le hachera côté serveur. */
function digest(password: string): string {
  let a = 0x811c9dc5, b = 0x01000193;
  for (const ch of `coeuruni:${password}`) {
    a = Math.imul(a ^ ch.charCodeAt(0), 0x01000193) >>> 0;
    b = Math.imul(b + ch.charCodeAt(0), 0x85ebca6b) >>> 0;
  }
  return a.toString(16).padStart(8, "0") + b.toString(16).padStart(8, "0");
}

export const otherGender = (gender: Gender): Gender => (gender === "homme" ? "femme" : "homme");
/** Membres proposés en rencontre. Sans genre recherché, ceux du genre opposé. */
export const pool = (gender: Gender, wanted: Gender | "" = "") => MEMBERS.filter((m) => m.gender === (wanted || otherGender(gender)) && !COMMUNITY_ONLY.includes(m.id));

/** État de départ une fois le profil créé : quelques likes reçus, un Match, des amis. */
function seedRelations(me: Me, now: number): Partial<Data> {
  const p = pool(me.gender);
  const first = p[0];
  const likedMe = p.filter((m) => m.likesMe && m.id !== first.id).map((m) => m.id);
  const H = 3600_000;
  const code = (me.firstName.slice(0, 5).toUpperCase().normalize("NFD").replace(/[^A-Z]/g, "") || "COEUR") + "-" + Math.floor(1000 + Math.random() * 9000);
  const base = {
    friends: { jeanne: "friend", marthe: "friend", pasteur: "friend", aimee: "received" } as Data["friends"],
    referral: { code, filleuls: [{ name: "Kossi A.", at: now - 48 * H }], claimed: "" },
    ambientAt: now + 30_000,
  };
  const social: Notif[] = [
    { id: uid(), type: "ami", title: "Demande d'ami", text: "Aimée Lukusa souhaite rejoindre vos amis.", at: now - 3 * H, read: false, href: "/communaute", actorId: "aimee" },
    { id: uid(), type: "compte", title: "Bienvenue sur CoeurUni", text: "Certifiez votre compte pour inspirer confiance aux autres membres.", at: now - 60_000, read: true, href: "/certification" },
  ];
  // Venu pour la communauté, la prière ou la foi : pas de likes, pas de Match, profil absent des rencontres.
  if (!wantsDating(me)) return { ...base, notifs: social };
  return {
    ...base,
    likedMe,
    matches: [{ memberId: first.id, at: now - 20 * H }],
    chats: {
      [first.id]: [
        { id: uid(), from: "them", text: `Bonjour ${me.firstName} 😊 Ton profil m'a ${first.gender === "femme" ? "touchée" : "touché"}, surtout ce que tu dis sur la foi au quotidien.`, at: now - 19 * H },
        { id: uid(), from: "them", text: "Tu es de quelle paroisse ou assemblée ?", at: now - 19 * H + 60_000 },
      ],
    },
    unread: { [first.id]: 2 },
    notifs: [
      { id: uid(), type: "match", title: "Nouveau Match", text: `${first.firstName} et vous avez un intérêt réciproque.`, at: now - 20 * H, read: false, href: `/messages/${first.id}`, actorId: first.id },
      { id: uid(), type: "like", title: "Votre profil plaît", text: `${likedMe.length} membres ont liké votre profil.`, at: now - 6 * H, read: false, href: "/rencontres/likes" },
      ...social,
    ],
  };
}

const today = () => new Date().toDateString();

export const useStore = create<Store>()(
  persist(
    (set, get) => {
      const notify = (n: Omit<Notif, "id" | "at" | "read">, silent = false) => {
        const s = get();
        if (!s.notifPrefs[n.type]) return;
        const notif: Notif = { ...n, id: uid(), at: Date.now(), read: false };
        set({ notifs: [notif, ...s.notifs].slice(0, 60), banner: silent ? s.banner : notif });
      };
      const makeMatch = (id: string, reveal: boolean) => {
        const s = get();
        if (s.matches.some((m) => m.memberId === id)) return;
        const m = byId(id)!;
        set({ matches: [{ memberId: id, at: Date.now() }, ...s.matches], likedMe: s.likedMe.filter((x) => x !== id), matchReveal: reveal ? id : s.matchReveal });
        notify({ type: "match", title: "Nouveau Match", text: `${m.firstName} et vous avez un intérêt réciproque.`, href: `/messages/${id}`, actorId: id }, reveal);
        set((st) => ({ queue: [...st.queue, { id: uid(), kind: "firstMessage", at: Date.now() + 22_000, memberId: id }] }));
      };
      /** À l'échéance, l'abonnement est prolongé de sa durée si le renouvellement est actif ; sinon le compte repasse en gratuit. */
      const renewPremium = () => {
        const s = get();
        const now = Date.now();
        if (!s.premiumUntil || s.premiumUntil > now) return;
        const plan = PREMIUM_PLANS.find((p) => p.id === s.premiumPlan);
        if (s.autoRenew && plan) {
          let until = s.premiumUntil;
          while (until <= now) until += plan.months * 30 * 864e5;
          set({ premiumUntil: until });
          notify({ type: "compte", title: "Premium renouvelé", text: `Votre abonnement ${plan.label} a été renouvelé : ${plan.price.toLocaleString("fr-FR")} FCFA débités. Prochaine échéance le ${new Date(until).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}.`, href: "/premium" });
        } else {
          set({ premiumUntil: 0, premiumPlan: "", autoRenew: false, filters: { ...s.filters, church: "", network: "", certifiedOnly: false, onlineOnly: false, practice: DEFAULT_FILTERS.practice, timeline: "", interests: [] } });
          notify({ type: "compte", title: "Votre Premium est terminé", text: "Vous êtes de nouveau en offre gratuite. Vos Matchs et vos conversations sont conservés.", href: "/premium" });
        }
      };
      const renewPro = () => {
        const s = get();
        const now = Date.now();
        if (!s.proUntil || s.proUntil > now) return;
        const plan = PRO_PLANS.find((p) => p.id === s.proPlan);
        if (s.proAutoRenew && plan) {
          let until = s.proUntil;
          while (until <= now) until += plan.months * 30 * 864e5;
          set({ proUntil: until });
          notify({ type: "compte", title: "CoeurUni Pro renouvelé", text: `Votre abonnement Pro ${plan.label} a été renouvelé : ${plan.price.toLocaleString("fr-FR")} FCFA débités.`, href: "/pro" });
        } else {
          set({ proUntil: 0, proPlan: "", proAutoRenew: false });
          notify({ type: "compte", title: "Votre offre Pro est terminée", text: "Vos événements restent publiés et vos ventes continuent. Le tableau de bord détaillé et le contrôle des entrées ne sont plus disponibles.", href: "/pro" });
        }
      };
      /** Un membre achète un billet (ou s'inscrit) sur un événement de l'utilisateur ; la vente suivante est programmée. */
      const sellOne = (eventId: string) => {
        const s = get();
        const e = s.events.find((x) => x.id === eventId && x.mine && !x.pending);
        if (!e || e.open || hasEnded(e) || e.taken >= e.seats) return;
        const sold = s.sales[eventId] ?? [];
        const buyers = MEMBERS.filter((m) => !e.goingIds.includes(m.id) && !s.blocked.includes(m.id));
        const buyer = buyers.length ? buyers[Math.floor(Math.random() * buyers.length)] : MEMBERS[Math.floor(Math.random() * MEMBERS.length)];
        const open = e.tiers.filter((t) => t.taken < t.seats);
        const tier = open.length ? open[Math.random() < 0.65 ? 0 : Math.floor(Math.random() * open.length)] : undefined;
        if (e.tiers.length && !tier) return;
        const left = tier ? tier.seats - tier.taken : e.seats - e.taken;
        const qty = Math.min(left, Math.random() < 0.3 ? 2 : 1);
        const sale: Sale = { id: uid(), memberId: buyer.id, tierId: tier?.id, tierName: tier?.name, qty, price: tier ? tierPrice(e, tier) : 0, at: Date.now(), code: "CU-" + uid().slice(0, 6).toUpperCase(), entered: [] };
        set((st) => ({
          sales: { ...st.sales, [eventId]: [sale, ...(st.sales[eventId] ?? [])] },
          events: st.events.map((x) => (x.id === eventId ? { ...x, taken: x.taken + qty, views: (x.views ?? 0) + 6 + Math.floor(Math.random() * 18), goingIds: x.goingIds.includes(buyer.id) ? x.goingIds : [...x.goingIds, buyer.id], tiers: x.tiers.map((t) => (t.id === tier?.id ? { ...t, taken: t.taken + qty } : t)) } : x)),
          queue: sold.length + 1 < 14 ? [...st.queue, { id: uid(), kind: "sale", at: Date.now() + 18_000 + Math.floor(Math.random() * 17_000), memberId: eventId }] : st.queue,
        }));
        const what = tier ? `a acheté ${qty} billet${qty > 1 ? "s" : ""} ${tier.name}` : `s'est ${buyer.gender === "femme" ? "inscrite" : "inscrit"}${qty > 1 ? " avec une autre personne" : ""}`;
        // Seule la première vente s'affiche en bannière ; les suivantes vont dans les notifications.
        notify({ type: "evenement", title: tier ? "Billet vendu" : "Nouvelle inscription", text: `${buyer.firstName} ${what} pour « ${e.title} ».`, href: `/evenements/${eventId}/gestion`, actorId: buyer.id }, sold.length > 0);
      };
      /** Compte de démonstration : un événement déjà proposé et validé, avec ses premières ventes, pour montrer le côté organisateur. */
      const seedMyEvent = (me: Me, now: number) => {
        const D = 864e5;
        const at = new Date(now + 9 * D);
        at.setHours(15, 0, 0, 0);
        const presaleEnd = new Date(at.getTime() - D);
        presaleEnd.setHours(0, 0, 0, 0);
        const tiers = [
          { id: "t0", name: "Standard", presale: 1000, door: 1500, seats: 120, taken: 0 },
          { id: "t1", name: "Soutien", perks: "Place réservée, soutient l'organisation", presale: 5000, door: 5000, seats: 20, taken: 0 },
        ];
        const buyers = ["esther", "josue", "naomi", "elie", "grace", "emmanuel", "ruth"].filter((id) => byId(id));
        const sales: Sale[] = buyers.map((memberId, i) => {
          const tier = tiers[i % 3 === 2 ? 1 : 0];
          const qty = i % 4 === 1 ? 2 : 1;
          tier.taken += qty;
          return { id: uid(), memberId, tierId: tier.id, tierName: tier.name, qty, price: tier.presale, at: now - (i + 1) * 5 * 3600_000, code: "CU-" + uid().slice(0, 6).toUpperCase(), entered: [] };
        });
        const event: CEvent = {
          id: "mon-evenement", title: "Après-midi de louange des jeunes", category: "Rencontres et rassemblements chrétiens", image: "/img/e/e20.jpg", at: at.getTime(), durationH: 3,
          city: me.city, country: me.country, place: me.church || "Salle paroissiale", tiers, presaleEnd: presaleEnd.getTime(),
          seats: tiers.reduce((n, t) => n + t.seats, 0), taken: tiers.reduce((n, t) => n + t.taken, 0), organizer: me.firstName,
          description: "Un après-midi de chants, de témoignages et de prière, préparé par les jeunes de la paroisse. Ouvert à tous, venez avec vos amis.",
          program: ["15h00 — Accueil", "15h30 — Louange", "16h30 — Témoignages", "17h30 — Prière et envoi"], goingIds: buyers,
          mine: true, createdAt: now - 3 * D, views: 412,
        };
        set((s) => ({ events: [event, ...s.events], sales: { [event.id]: sales }, queue: [...s.queue, { id: uid(), kind: "sale", at: now + 25_000, memberId: event.id }] }));
      };
      const receive = (memberId: string, text: string, activeChat: string | null) => {
        const s = get();
        if (!canChat(s, memberId)) return;
        const msg: Message = { id: uid(), from: "them", text, at: Date.now() };
        const open = activeChat === memberId;
        set({
          chats: { ...s.chats, [memberId]: [...mark(s.chats[memberId] ?? [], "read"), msg] },
          unread: { ...s.unread, [memberId]: open ? 0 : (s.unread[memberId] ?? 0) + 1 },
          typing: { ...s.typing, [memberId]: false },
        });
        if (!open) notify({ type: "message", title: byId(memberId)!.firstName, text, href: `/messages/${memberId}`, actorId: memberId });
      };

      /** Fait avancer l'accusé de lecture de mes messages (jamais en arrière). */
      const mark = (thread: Message[], status: MessageStatus) => thread.map((m) => (m.from !== "me" || m.status === "read" || m.status === status || !m.status ? m : { ...m, status }));
      const markChat = (id: string, status: MessageStatus) => set((s) => (s.chats[id] ? { chats: { ...s.chats, [id]: mark(s.chats[id], status) } } : {}));

      /** Efface toute trace de conversation avec un membre (Match retiré ou blocage). */
      const forget = (s: Store, id: string) => {
        const chats = { ...s.chats }, unread = { ...s.unread }, typing = { ...s.typing };
        delete chats[id]; delete unread[id]; delete typing[id];
        return { chats, unread, typing, queue: s.queue.filter((q) => q.memberId !== id), matches: s.matches.filter((m) => m.memberId !== id) };
      };

      return {
        ...blank(),
        typing: {}, banner: null, toast: null, matchReveal: null,

        say: (text, tone = "ok") => set({ toast: { id: uid(), text, tone } }),
        clearToast: () => set({ toast: null }),
        clearBanner: () => set({ banner: null }),

        signUp: (email, provider, password, referralCode) => {
          // Un compte existe déjà avec cette adresse : on ne l'écrase pas.
          if (get().account?.email.toLowerCase() === email.trim().toLowerCase()) return false;
          set({ ...blank(), account: { email: email.trim(), provider, verified: provider !== "email", pass: password ? digest(password) : undefined }, loggedIn: true, referred: !!referralCode?.trim() });
          return true;
        },
        verifyEmail: () => set((s) => ({ account: s.account && { ...s.account, verified: true } })),
        signIn: (email, password) => {
          const a = get().account;
          if (!a || a.email.toLowerCase() !== email.trim().toLowerCase()) return "none";
          if (password === undefined) { if (a.provider === "email") return "none"; }
          else if (a.provider !== "email") return "social";
          else if (a.pass && a.pass !== digest(password)) return "wrong";
          // Compte créé avant la vérification du mot de passe : le premier mot de passe saisi devient le sien.
          set({ loggedIn: true, ...(password !== undefined && !a.pass ? { account: { ...a, pass: digest(password) } } : {}) });
          return "ok";
        },
        resetPassword: (email, password) => {
          const a = get().account;
          if (!a || a.provider !== "email" || a.email.toLowerCase() !== email.trim().toLowerCase()) return false;
          set({ account: { ...a, pass: digest(password) } });
          return true;
        },
        signOut: () => set({ loggedIn: false, banner: null, matchReveal: null }),
        deleteAccount: () => set({ ...blank(), typing: {}, banner: null, matchReveal: null }),
        resetAll: () => set({ ...blank(), typing: {}, banner: null, toast: null, matchReveal: null }),

        startDemo: (gender) => {
          const now = Date.now();
          const me: Me = gender === "homme"
            ? { firstName: "David", lastName: "Sarr", gender, birth: "1994-03-18", country: "Sénégal", city: "Dakar", job: "Ingénieur", bio: "Dakarois, choriste à mes heures. Je cherche une femme de foi avec qui avancer, simplement et sérieusement.", photo: "/img/p/m5.jpg", confession: "Catholique", practice: "Chaque semaine à l'église", church: "Paroisse Saint-Joseph de Médina", intent: "Mariage", timeline: "D'ici 2 ans", expectations: ["Prier ensemble", "Fonder une famille", "Dialogue et écoute"], interests: ["Chorale", "Sport", "Voyages", "Lecture biblique"], motivations: ["mariage", "amis", "priere"], cover: "/img/s/image_de_fond_communaute.jpg" }
            : { firstName: "Marie", lastName: "Gomis", gender, birth: "1996-07-02", country: "Sénégal", city: "Dakar", job: "Enseignante", bio: "Enseignante, grande sœur de quatre. Je cherche un homme droit, qui prie et qui sait rire.", photo: "/img/p/f6.jpg", confession: "Catholique", practice: "Chaque semaine à l'église", church: "Paroisse Saint-Joseph de Médina", intent: "Mariage", timeline: "D'ici 2 ans", expectations: ["Prier ensemble", "Fonder une famille", "Fidélité"], interests: ["Chorale", "Cuisine", "Voyages", "Lecture biblique"], motivations: ["mariage", "amis", "priere"], cover: "/img/s/image_de_fond_communaute.jpg" };
          set({ ...blank(), account: { email: "demo@coeuruni.app", provider: "email", verified: true, pass: digest(DEMO_PASSWORD) }, loggedIn: true, me, ...seedRelations(me, now) });
          seedMyEvent(me, now);
        },

        completeProfile: (me) => {
          const referred = get().referred;
          set((s) => ({ me, ...seedRelations(me, Date.now()), privacy: { ...s.privacy, discoverable: wantsDating(me) }, referred: false, ...(referred ? { boostUntil: Date.now() + REFERRAL_BOOST_DAYS * 864e5 } : {}) }));
          // Inscrit avec le code d'un proche : le Boost de bienvenue démarre à la création du profil.
          if (referred) notify({ type: "recompense", title: `${REFERRAL_BOOST_DAYS} jours de Boost offerts`, text: "Grâce à votre parrainage, votre profil est mis en avant dans les rencontres.", href: "/parrainage" });
        },
        updateMe: (patch) => set((s) => {
          if (!s.me) return {};
          const me = { ...s.me, ...patch };
          // Ajouter ou retirer le projet de rencontre rend le profil visible ou non dans les rencontres.
          const turned = wantsDating(me) !== wantsDating(s.me);
          return { me, ...(turned ? { privacy: { ...s.privacy, discoverable: wantsDating(me) } } : {}) };
        }),
        setFilters: (filters) => set({ filters }),
        snoozeProfileNudge: () => set({ profileNudgeAt: Date.now() + NUDGE_EVERY }),

        like: (id) => {
          const s = get();
          if (s.liked.includes(id) || s.unmatched.includes(id) || s.blocked.includes(id)) return "ok";
          const premium = s.premiumUntil > Date.now();
          const count = s.likeDay === today() ? s.likeCount : 0;
          if (!premium && count >= FREE_LIKES_PER_DAY) return "quota";
          set({ liked: [...s.liked, id], likeDay: today(), likeCount: count + 1 });
          const m = byId(id)!;
          if (s.likedMe.includes(id) || m.likesMe) {
            makeMatch(id, true);
            return "match";
          }
          if (m.warm) set((st) => ({ queue: [...st.queue, { id: uid(), kind: "likeback", at: Date.now() + 14_000 + Math.random() * 10_000, memberId: id }] }));
          return "ok";
        },
        pass: (id) => set((s) => ({ passed: [...s.passed, id] })),
        rewind: (id) => set((s) => ({ passed: id ? s.passed.filter((x) => x !== id) : s.passed.slice(0, -1) })),
        seeLikes: () => set((s) => ({ seenLikes: s.likedMe })),
        closeMatchReveal: () => set({ matchReveal: null }),

        sendMessage: (memberId, text, media) => {
          const s = get();
          if (!canChat(s, memberId)) return "";
          const msg: Message = { id: uid(), from: "me", text, at: Date.now(), status: "sent", ...media };
          const n = (s.chats[memberId] ?? []).filter((m) => m.from === "me").length;
          set({
            chats: { ...s.chats, [memberId]: [...(s.chats[memberId] ?? []), msg] },
            queue: [
              ...s.queue.filter((q) => !(q.memberId === memberId && (q.kind === "delivered" || q.kind === "typing" || q.kind === "reply" || q.kind === "firstMessage"))),
              { id: uid(), kind: "delivered", at: Date.now() + 600, memberId },
              { id: uid(), kind: "typing", at: Date.now() + 1300, memberId },
              { id: uid(), kind: "reply", at: Date.now() + 3600 + (n % 3) * 900, memberId },
            ],
          });
          return msg.id;
        },
        openChat: (memberId) => set((s) => {
          const stale = s.notifs.some((n) => !n.read && n.type === "message" && n.actorId === memberId);
          if (!s.unread[memberId] && !stale) return {};
          return { unread: { ...s.unread, [memberId]: 0 }, notifs: s.notifs.map((n) => (n.type === "message" && n.actorId === memberId ? { ...n, read: true } : n)) };
        }),
        // Entre amis, la conversation survit au retrait du Match : elle ne se ferme que si plus aucun lien ne reste.
        unmatch: (memberId) => set((s) => ({
          ...(s.friends[memberId] === "friend" ? { matches: s.matches.filter((m) => m.memberId !== memberId) } : forget(s, memberId)),
          unmatched: [...new Set([...s.unmatched, memberId])],
        })),

        sendFriend: (id) => set((s) => ({ friends: { ...s.friends, [id]: "sent" }, queue: [...s.queue, { id: uid(), kind: "friendAccept", at: Date.now() + 12_000, memberId: id }] })),
        answerFriend: (id, accept) => set((s) => {
          const friends = { ...s.friends };
          if (accept) friends[id] = "friend"; else delete friends[id];
          return { friends };
        }),
        removeFriend: (id) => set((s) => {
          const friends = { ...s.friends };
          const wasFriend = friends[id] === "friend";
          delete friends[id];
          // Retirer un ami ferme la conversation, sauf si un Match relie encore les deux membres.
          return wasFriend && !s.matches.some((m) => m.memberId === id) ? { ...forget(s, id), friends } : { friends };
        }),

        block: (id) => set((s) => {
          const friends = { ...s.friends };
          delete friends[id];
          return { ...forget(s, id), blocked: [...new Set([...s.blocked, id])], friends, likedMe: s.likedMe.filter((x) => x !== id) };
        }),
        unblock: (id) => set((s) => ({ blocked: s.blocked.filter((x) => x !== id) })),
        report: (kind, targetId, reason) => set((s) => ({ reports: [...s.reports, { id: uid(), kind, targetId, reason, at: Date.now() }], hidden: kind === "membre" ? s.hidden : [...s.hidden, targetId] })),

        addPost: (p) => set((s) => ({ posts: [{ id: uid(), authorId: "me", at: Date.now(), reactions: {}, comments: [], shares: 0, ...p }, ...s.posts] })),
        deletePost: (id) => set((s) => ({ posts: s.posts.filter((p) => p.id !== id) })),
        react: (postId, key) => set((s) => ({
          posts: s.posts.map((p) => {
            if (p.id !== postId) return p;
            const r = { ...p.reactions };
            if (p.myReaction) r[p.myReaction] = Math.max(0, (r[p.myReaction] ?? 1) - 1);
            if (p.myReaction === key) return { ...p, reactions: r, myReaction: undefined };
            r[key] = (r[key] ?? 0) + 1;
            return { ...p, reactions: r, myReaction: key };
          }),
        })),
        sharePost: (postId) => set((s) => ({ posts: s.posts.map((p) => (p.id === postId ? { ...p, shares: p.shares + 1 } : p)) })),
        comment: (scope, targetId, text, parentId) => {
          const c: Comment = { id: uid(), authorId: "me", text, at: Date.now() };
          const add = (list: Comment[]) => (parentId ? list.map((x) => (x.id === parentId ? { ...x, replies: [...(x.replies ?? []), c] } : x)) : [...list, c]);
          if (scope === "post") set((s) => ({ posts: s.posts.map((p) => (p.id === targetId ? { ...p, comments: add(p.comments) } : p)) }));
          else set((s) => ({ prayers: s.prayers.map((p) => (p.id === targetId ? { ...p, comments: add(p.comments) } : p)) }));
        },

        addStory: (image, caption) => set((s) => ({ stories: [{ id: uid(), authorId: "me", image, caption, at: Date.now() }, ...s.stories] })),
        seeStory: (id) => set((s) => ({ stories: s.stories.map((x) => (x.id === id && !x.seen ? { ...x, seen: true } : x)) })),

        prayerQuota: () => (isPremium(get()) ? PRAYER_QUOTA_PREMIUM : PRAYER_QUOTA),
        prayerLeft: () => {
          const s = get();
          const q = get().prayerQuota();
          const n = new Date();
          const mine = s.prayers.filter((p) => p.authorId === "me" && new Date(p.at).getMonth() === n.getMonth() && new Date(p.at).getFullYear() === n.getFullYear());
          return { ecrit: q.ecrit - mine.filter((p) => p.kind === "ecrit").length, audio: q.audio - mine.filter((p) => p.kind === "audio").length };
        },
        addPrayer: (kind, text, audioSec, audio) => {
          if (get().prayerLeft()[kind] <= 0) return false;
          set((s) => ({ prayers: [{ id: uid(), authorId: "me", kind, text, audioSec, audio, at: Date.now(), supports: 0, comments: [] }, ...s.prayers] }));
          return true;
        },
        support: (id) => set((s) => ({ prayers: s.prayers.map((p) => (p.id === id ? { ...p, supported: !p.supported, supports: p.supports + (p.supported ? -1 : 1) } : p)) })),
        thankPrayer: (id, text) => set((s) => ({ prayers: s.prayers.map((p) => (p.id === id && p.authorId === "me" ? { ...p, thanks: { text, at: Date.now() } } : p)) })),
        featurePrayer: (id, days) => {
          if (!PROMOTIONS.priere.plans.some((p) => p.days === days)) return;
          set((s) => ({ prayers: s.prayers.map((p) => (p.id === id && p.authorId === "me" ? { ...p, featuredUntil: Math.max(Date.now(), p.featuredUntil ?? 0) + days * 864e5 } : p)) }));
        },
        voiceLeft: () => {
          const s = get();
          const limit = isPremium(s) ? VOICE_LIMITS.premium : VOICE_LIMITS.free;
          const day = new Date().toDateString();
          const sent = Object.values(s.chats).flat().filter((m) => m.from === "me" && m.audio && new Date(m.at).toDateString() === day).length;
          return { left: Math.max(0, limit.perDay - sent), maxSec: limit.maxSec, perDay: limit.perDay };
        },

        rsvp: (eventId, tierId, qty = 1) => {
          const s = get();
          const e = s.events.find((x) => x.id === eventId);
          if (!e || s.tickets.some((t) => t.eventId === eventId)) return;
          const tier = e.tiers.find((t) => t.id === tierId);
          set({
            tickets: [...s.tickets, (() => {
              const price = tier ? tierPrice(e, tier) : 0;
              const fee = serviceFee(price) * qty;
              return { eventId, code: "CU-" + uid().slice(0, 6).toUpperCase(), at: Date.now(), tierId: tier?.id, tierName: tier?.name, qty, paid: price * qty + fee, fee };
            })()],
            events: s.events.map((x) => (x.id === eventId ? { ...x, taken: x.taken + qty, tiers: x.tiers.map((t) => (t.id === tier?.id ? { ...t, taken: t.taken + qty } : t)) } : x)),
            interested: s.interested.filter((x) => x !== eventId),
          });
          notify({ type: "evenement", title: "Place réservée", text: `${e.title} : nous vous enverrons un rappel la veille.`, href: `/evenements/${eventId}` }, true);
        },
        cancelRsvp: (eventId) => set((s) => {
          const tk = s.tickets.find((t) => t.eventId === eventId);
          if (!tk) return {};
          return {
            tickets: s.tickets.filter((t) => t.eventId !== eventId),
            events: s.events.map((e) => (e.id === eventId ? { ...e, taken: Math.max(0, e.taken - tk.qty), tiers: e.tiers.map((t) => (t.id === tk.tierId ? { ...t, taken: Math.max(0, t.taken - tk.qty) } : t)) } : e)),
          };
        }),
        featureEvent: (eventId, days) => {
          const e = get().events.find((x) => x.id === eventId && x.mine);
          if (!e) return;
          const until = Math.min(e.at, Math.max(Date.now(), e.featuredUntil ?? 0) + days * 864e5);
          set((s) => ({ events: s.events.map((x) => (x.id === eventId ? { ...x, featuredUntil: until } : x)) }));
          notify({ type: "evenement", title: "Événement à la une", text: `« ${e.title} » est mis en avant jusqu'au ${new Date(until).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}.`, href: `/evenements/${eventId}` }, true);
        },
        toggleInterested: (eventId) => set((s) => ({ interested: s.interested.includes(eventId) ? s.interested.filter((x) => x !== eventId) : [...s.interested, eventId] })),
        proposeEvent: (e) => {
          if (get().eventsLeft() <= 0) return "";
          const id = uid();
          // Pro : relecture prioritaire (moins de 2 h en vrai, quelques secondes dans la démo).
          const delay = isPro(get()) ? 6_000 : 20_000;
          set((s) => ({ events: [{ ...e, id, taken: 0, goingIds: [], mine: true, pending: true, createdAt: Date.now(), views: 0 }, ...s.events], queue: [...s.queue, { id: uid(), kind: "eventOk", at: Date.now() + delay, memberId: id }] }));
          return id;
        },
        withdrawEvent: (id) => set((s) => {
          const sales = { ...s.sales };
          delete sales[id];
          return { events: s.events.filter((e) => !(e.id === id && e.mine)), sales, tickets: s.tickets.filter((t) => t.eventId !== id), interested: s.interested.filter((x) => x !== id), queue: s.queue.filter((q) => q.memberId !== id) };
        }),
        eventsLeft: () => {
          const s = get();
          if (isPro(s)) return Infinity;
          const now = new Date();
          const thisMonth = s.events.filter((e) => e.mine && e.createdAt && new Date(e.createdAt).getMonth() === now.getMonth() && new Date(e.createdAt).getFullYear() === now.getFullYear()).length;
          return Math.max(0, FREE_EVENTS_PER_MONTH - thisMonth);
        },
        checkIn: (eventId, code) => {
          const c = code.trim().toUpperCase();
          const sale = (get().sales[eventId] ?? []).find((x) => Array.from({ length: x.qty }, (_, i) => seatCode(x.code, i, x.qty)).includes(c));
          if (!sale) return "inconnu";
          if (sale.entered.includes(c)) return "deja";
          set((s) => ({ sales: { ...s.sales, [eventId]: s.sales[eventId].map((x) => (x.id === sale.id ? { ...x, entered: [...x.entered, c] } : x)) } }));
          return "ok";
        },

        saveQuiz: (id, score, total) => set((s) => {
          const prev = s.quiz[id];
          return { quiz: { ...s.quiz, [id]: { best: Math.max(prev?.best ?? 0, score), total, plays: (prev?.plays ?? 0) + 1 } } };
        }),

        subscribe: (planId) => {
          const plan = PREMIUM_PLANS.find((p) => p.id === planId)!;
          const base = Math.max(Date.now(), get().premiumUntil);
          set({ premiumUntil: base + plan.months * 30 * 864e5, premiumPlan: planId, autoRenew: true });
        },
        cancelPremium: () => set({ autoRenew: false }),
        subscribePro: (planId) => {
          const plan = PRO_PLANS.find((p) => p.id === planId)!;
          const base = Math.max(Date.now(), get().proUntil);
          set({ proUntil: base + plan.months * 30 * 864e5, proPlan: planId, proAutoRenew: true });
        },
        cancelPro: () => set({ proAutoRenew: false }),
        buyBoost: (days) => {
          if (!PROMOTIONS.profil.plans.some((b) => b.days === days)) return;
          set((s) => ({ boostUntil: Math.max(Date.now(), s.boostUntil) + days * 864e5, ambientAt: Date.now() + 9000, ambientIdx: 0 }));
        },
        submitCertification: () => set((s) => ({ certification: "pending", queue: [...s.queue, { id: uid(), kind: "certified", at: Date.now() + 16_000 }] })),

        addReferral: () => {
          const names = ["Awa D.", "Christian M.", "Fatou S.", "Jean-Paul K.", "Rebecca N."];
          const s = get();
          const filleuls = [...s.referral.filleuls, { name: names[s.referral.filleuls.length % names.length], at: Date.now() }];
          set({ referral: { ...s.referral, filleuls } });
          notify({ type: "recompense", title: "Un filleul vous a rejoint", text: "Merci de faire grandir la communauté. Votre filleul a reçu son Boost de bienvenue.", href: "/parrainage" });
        },

        readNotif: (id) => set((s) => ({ notifs: s.notifs.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
        readAllNotifs: () => set((s) => ({ notifs: s.notifs.map((n) => ({ ...n, read: true })) })),
        setNotifPref: (t, v) => set((s) => ({ notifPrefs: { ...s.notifPrefs, [t]: v } })),
        // Statut en ligne réciproque : qui masque le sien ne voit plus celui des autres, donc plus de filtre « en ligne ».
        setPrivacy: (k, v) => set((s) => ({ privacy: { ...s.privacy, [k]: v }, ...(k === "showOnline" && !v ? { filters: { ...s.filters, onlineOnly: false } } : {}) })),
        setLang: (lang) => set({ lang }),

        demoIncomingLike: () => {
          const s = get();
          if (!s.me) return;
          const c = pool(s.me.gender).find((m) => !s.liked.includes(m.id) && !s.likedMe.includes(m.id) && !s.passed.includes(m.id) && !s.blocked.includes(m.id) && !s.matches.some((x) => x.memberId === m.id));
          if (!s.privacy.discoverable) return get().say("Votre profil est masqué des rencontres : aucun like possible", "info");
          if (!c) return;
          const premium = s.premiumUntil > Date.now();
          set({ likedMe: [c.id, ...s.likedMe] });
          notify({ type: "like", title: "Nouveau like", text: premium ? `${c.firstName} a liké votre profil.` : "Quelqu'un a liké votre profil. Passez Premium pour voir qui.", href: "/rencontres/likes", actorId: premium ? c.id : undefined });
        },

        /** Horloge du « serveur » simulé : traite les actions différées et l'activité ambiante. */
        tick: (activeChat) => {
          const s = get();
          if (!s.loggedIn || !s.me) return;
          const now = Date.now();
          if (s.premiumUntil && s.premiumUntil <= now) renewPremium();
          if (s.proUntil && s.proUntil <= now) renewPro();
          const due = s.queue.filter((q) => q.at <= now);
          if (due.length) {
            set({ queue: s.queue.filter((q) => q.at > now) });
            for (const q of due) {
              const id = q.memberId!;
              if (q.kind === "likeback" && !get().blocked.includes(id)) makeMatch(id, false);
              if (q.kind === "delivered") markChat(id, "delivered");
              // Le destinataire ouvre la conversation avant de répondre : mes messages passent à « lu ».
              if (q.kind === "typing") { markChat(id, "read"); set((st) => ({ typing: { ...st.typing, [id]: true } })); }
              if (q.kind === "reply") {
                const thread = get().chats[id] ?? [];
                const n = thread.filter((m) => m.from === "them").length;
                const last = thread.at(-1);
                const media = last?.from !== "me" || last.text ? null : last.audio ? "Merci pour ton message vocal, ça fait plaisir d'entendre ta voix 😊" : last.image ? "Merci pour la photo, elle me fait sourire 😊 Elle a été prise où ?" : null;
                const pool = get().matches.some((m) => m.memberId === id) ? AUTO_REPLIES : FRIEND_REPLIES;
                receive(id, media ?? pool[n % pool.length], activeChat);
              }
              if (q.kind === "firstMessage" && get().matches.some((m) => m.memberId === id) && !(get().chats[id]?.length)) {
                receive(id, `Bonjour ${get().me!.firstName} ! Quelle joie ce Match 🙏 Comment se passe ta semaine ?`, activeChat);
              }
              if (q.kind === "friendAccept" && get().friends[id] === "sent") {
                set((st) => ({ friends: { ...st.friends, [id]: "friend" } }));
                notify({ type: "ami", title: "Demande acceptée", text: `${byId(id)!.firstName} fait maintenant partie de vos amis.`, href: `/membre/${id}`, actorId: id });
              }
              if (q.kind === "eventOk") {
                const ev = get().events.find((e) => e.id === id);
                if (ev?.pending) {
                  set((st) => ({ events: st.events.map((e) => (e.id === id ? { ...e, pending: false } : e)) }));
                  notify({ type: "evenement", title: "Événement validé", text: `« ${ev.title} » est publié. Les membres peuvent s'inscrire.`, href: `/evenements/${id}` });
                  set((st) => ({ queue: [...st.queue, { id: uid(), kind: "sale", at: Date.now() + 10_000, memberId: id }] }));
                }
              }
              if (q.kind === "sale") sellOne(id);
              if (q.kind === "certified") {
                set({ certification: "certified" });
                notify({ type: "compte", title: "Compte certifié", text: "Votre identité est vérifiée. Le badge apparaît sur votre profil.", href: "/moi" });
              }
            }
          }
          if (now >= get().ambientAt) {
            const st = get();
            const boosted = st.boostUntil > now;
            set({ ambientAt: now + (boosted ? 25_000 : 55_000) + Math.random() * 15_000, ambientIdx: st.ambientIdx + 1 });
            const step = boosted ? 0 : st.ambientIdx % 4;
            const myPost = st.posts.find((p) => p.authorId === "me");
            const myPrayer = st.prayers.find((p) => p.authorId === "me");
            if (step === 0) { if (st.privacy.discoverable) get().demoIncomingLike(); }
            else if (step === 1 && myPost) {
              const who = ["jeanne", "marthe", "pasteur", "aimee"].map((x) => byId(x)!).find((m) => !st.blocked.includes(m.id) && !myPost.comments.some((c) => c.authorId === m.id));
              if (who && myPost.comments.length < 3) {
                set((x) => ({ posts: x.posts.map((p) => (p.id === myPost.id ? { ...p, reactions: { ...p.reactions, amen: (p.reactions.amen ?? 0) + 1 }, comments: [...p.comments, { id: uid(), authorId: who.id, text: "Amen ! Merci pour ce partage.", at: now }] } : p)) }));
                notify({ type: "comment", title: `${who.firstName} a commenté`, text: "« Amen ! Merci pour ce partage. »", href: `/publication/${myPost.id}`, actorId: who.id });
              } else {
                set((x) => ({ posts: x.posts.map((p) => (p.id === myPost.id ? { ...p, reactions: { ...p.reactions, amen: (p.reactions.amen ?? 0) + 2 } } : p)) }));
                notify({ type: "comment", title: "Votre publication touche", text: "2 nouveaux « Amen » sur votre publication.", href: `/publication/${myPost.id}` });
              }
            } else if (step === 2 && myPrayer) {
              set((x) => ({ prayers: x.prayers.map((p) => (p.id === myPrayer.id ? { ...p, supports: p.supports + 3 } : p)) }));
              notify({ type: "priere", title: "On prie avec vous", text: "3 membres soutiennent votre intention.", href: "/accueil?vue=prieres" });
            } else if (step === 3) {
              const same = MEMBERS.find((m) => m.gender === st.me!.gender && !st.friends[m.id] && !st.blocked.includes(m.id) && !COMMUNITY_ONLY.includes(m.id));
              if (same && st.privacy.friendRequests) {
                set((x) => ({ friends: { ...x.friends, [same.id]: "received" } }));
                notify({ type: "ami", title: "Demande d'ami", text: `${same.firstName} ${same.lastName} souhaite rejoindre vos amis.`, href: "/communaute", actorId: same.id });
              }
            }
          }
        },

        /** Garde la démo vivante après plusieurs jours : stories et dates d'événements sont recalées. */
        refreshTime: () => {
          renewPremium();
          renewPro();
          const s = get();
          const now = Date.now();
          const D = 864e5;
          // Un événement terminé est reporté de quelques jours pour rester à venir.
          const events = s.events.map((e) => {
            if (e.mine || e.at + e.durationH * 3600_000 > now) return e;
            const k = Math.ceil((now - e.at) / D);
            return { ...e, at: e.at + k * D, presaleEnd: e.alwaysDoor ? now - 3600_000 : e.presaleEnd + k * D };
          // La démo garde toujours un événement à la une payé par son organisateur.
          }).map((e) => (e.id === "e2" && (e.featuredUntil ?? 0) < now ? { ...e, featuredUntil: e.at } : e));
          if (now - s.seededAt < 18 * 3600_000) return set({ events });
          const mineStories = s.stories.filter((x) => x.authorId === "me" && now - x.at < D);
          set({ events, seededAt: now, stories: [...mineStories, ...seedStories(now)] });
        },
      };
    },
    {
      name: "coeuruni-prototype-v1",
      version: 7,
      // Un quota de stockage dépassé (photos importées) ne doit pas bloquer l'action en cours.
      storage: createJSONStorage(() => {
        if (typeof window === "undefined") throw new Error("pas de stockage côté serveur");
        return {
          getItem: (k) => window.localStorage.getItem(k),
          setItem: (k, v) => { try { window.localStorage.setItem(k, v); } catch { /* quota dépassé : l'état reste en mémoire */ } },
          removeItem: (k) => window.localStorage.removeItem(k),
        };
      }),
      partialize: (s) => {
        const { typing, banner, toast, matchReveal, ...rest } = s;
        void typing; void banner; void toast; void matchReveal;
        return Object.fromEntries(Object.entries(rest).filter(([, v]) => typeof v !== "function")) as unknown as Store;
      },
      migrate: () => ({ ...blank() }) as unknown as Store,
    },
  ),
);

/** On peut s'écrire dès qu'un lien existe : un Match, ou une amitié acceptée. */
export const canChat = (s: Pick<Data, "matches" | "friends" | "blocked">, id: string) =>
  !s.blocked.includes(id) && (s.friends[id] === "friend" || s.matches.some((m) => m.memberId === id));
export const isPremium = (s: { premiumUntil: number }) => s.premiumUntil > Date.now();
export const isPro = (s: { proUntil: number }) => s.proUntil > Date.now();
export const isBoosted = (s: { boostUntil: number }) => s.boostUntil > Date.now();
export const likesLeft = (s: Pick<Data, "likeDay" | "likeCount" | "premiumUntil">) =>
  isPremium(s) ? Infinity : FREE_LIKES_PER_DAY - (s.likeDay === new Date().toDateString() ? s.likeCount : 0);
export const liveStories = (stories: Story[], now = Date.now()) => stories.filter((s) => now - s.at < 864e5);
export type { Post, Prayer, Story, Comment, CEvent };
