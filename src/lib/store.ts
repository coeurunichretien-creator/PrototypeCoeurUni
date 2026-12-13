"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  AUTO_REPLIES, BOOSTS, CEvent, COMMUNITY_ONLY, Comment, FREE_LIKES_PER_DAY, Gender, MEMBERS, PRAYER_QUOTA, PREMIUM_PLANS, Post, PostKind, Prayer,
  REFERRAL_GOAL, Story, byId, seedEvents, seedPosts, seedPrayers, seedStories,
} from "./data";
import { tierPrice } from "./events";
import { uid } from "./utils";

export type Me = {
  firstName: string; lastName: string; gender: Gender; birth: string; country: string; city: string; bio: string;
  photo?: string; avatar?: number; confession: string; practice: string; church: string; intent: string; timeline: string;
  expectations: string[]; interests: string[]; job: string;
};

export type NotifType = "like" | "match" | "message" | "comment" | "ami" | "recompense" | "priere" | "evenement" | "compte";
export type Notif = { id: string; type: NotifType; title: string; text: string; at: number; read: boolean; href: string; actorId?: string };
export type Message = { id: string; from: "me" | "them"; text: string; at: number };
export type Match = { memberId: string; at: number };
export type Filters = { country: string; city: string; ageMin: number; ageMax: number; confession: string; intent: string; certifiedOnly: boolean; onlineOnly: boolean; practice: string };
type QueueItem = { id: string; kind: "likeback" | "typing" | "reply" | "friendAccept" | "certified" | "firstMessage"; at: number; memberId?: string };
export type Ticket = { eventId: string; code: string; at: number; tierId?: string; tierName?: string; qty: number; paid: number };
export type Report = { id: string; kind: string; targetId: string; reason: string; at: number };

export const DEFAULT_FILTERS: Filters = { country: "", city: "", ageMin: 22, ageMax: 45, confession: "", intent: "", certifiedOnly: false, onlineOnly: false, practice: "" };

export const NOTIF_LABELS: Record<NotifType, string> = {
  like: "Likes reçus", match: "Nouveaux Matchs", message: "Messages", comment: "Commentaires et réactions", ami: "Demandes d'ami",
  recompense: "Récompenses de parrainage", priere: "Soutiens à mes prières", evenement: "Rappels d'événements", compte: "Compte et certification",
};

type Data = {
  seededAt: number;
  account: { email: string; provider: "email" | "google" | "apple"; verified: boolean } | null;
  loggedIn: boolean;
  me: Me | null;
  certification: "none" | "pending" | "certified";
  premiumUntil: number;
  premiumPlan: string;
  autoRenew: boolean;
  boostUntil: number;
  liked: string[]; passed: string[]; likedMe: string[]; matches: Match[];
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
  signUp: (email: string, provider: "email" | "google" | "apple") => void;
  verifyEmail: () => void;
  signIn: (email: string) => boolean;
  signOut: () => void;
  deleteAccount: () => void;
  resetAll: () => void;
  startDemo: (gender: Gender) => void;
  completeProfile: (me: Me) => void;
  updateMe: (patch: Partial<Me>) => void;
  setFilters: (f: Filters) => void;
  like: (id: string) => "ok" | "match" | "quota";
  pass: (id: string) => void;
  rewind: () => void;
  closeMatchReveal: () => void;
  sendMessage: (memberId: string, text: string) => void;
  openChat: (memberId: string) => void;
  unmatch: (memberId: string) => void;
  sendFriend: (id: string) => void;
  answerFriend: (id: string, accept: boolean) => void;
  removeFriend: (id: string) => void;
  block: (id: string) => void;
  unblock: (id: string) => void;
  report: (kind: string, targetId: string, reason: string) => void;
  addPost: (p: { kind: PostKind; text: string; image?: string; audioSec?: number; videoId?: string }) => void;
  deletePost: (id: string) => void;
  react: (postId: string, key: string) => void;
  sharePost: (postId: string) => void;
  comment: (scope: "post" | "prayer", targetId: string, text: string, parentId?: string) => void;
  addStory: (image: string, caption: string) => void;
  seeStory: (id: string) => void;
  prayerLeft: () => { ecrit: number; audio: number };
  addPrayer: (kind: "ecrit" | "audio", text: string, audioSec?: number) => boolean;
  support: (id: string) => void;
  rsvp: (eventId: string, tierId?: string, qty?: number) => void;
  cancelRsvp: (eventId: string) => void;
  toggleInterested: (eventId: string) => void;
  proposeEvent: (e: Omit<CEvent, "id" | "taken" | "goingIds" | "mine" | "pending">) => void;
  saveQuiz: (id: string, score: number, total: number) => void;
  subscribe: (planId: string) => void;
  cancelPremium: () => void;
  buyBoost: (days: number) => void;
  submitCertification: () => void;
  addReferral: () => void;
  claimReward: (kind: "premium" | "boost") => void;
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
    seededAt: now, account: null, loggedIn: false, me: null, certification: "none", premiumUntil: 0, premiumPlan: "", autoRenew: false, boostUntil: 0,
    liked: [], passed: [], likedMe: [], matches: [], likeDay: "", likeCount: 0, chats: {}, unread: {}, friends: {}, blocked: [], reports: [], hidden: [],
    posts: seedPosts(now), stories: seedStories(now), prayers: seedPrayers(now), events: seedEvents(now), tickets: [], interested: [], quiz: {},
    notifs: [], notifPrefs: allPrefs(), privacy: { showOnline: true, showCity: true, discoverable: true, friendRequests: true }, lang: "fr",
    filters: DEFAULT_FILTERS, referral: { code: "", filleuls: [], claimed: "" }, queue: [], ambientAt: now + 35_000, ambientIdx: 0,
  };
}

export const pool = (gender: Gender) => MEMBERS.filter((m) => m.gender !== gender && !COMMUNITY_ONLY.includes(m.id));

/** État de départ une fois le profil créé : quelques likes reçus, un Match, des amis. */
function seedRelations(me: Me, now: number): Partial<Data> {
  const p = pool(me.gender);
  const first = p[0];
  const likedMe = p.filter((m) => m.likesMe && m.id !== first.id).map((m) => m.id);
  const H = 3600_000;
  const code = (me.firstName.slice(0, 5).toUpperCase().normalize("NFD").replace(/[^A-Z]/g, "") || "COEUR") + "-" + Math.floor(1000 + Math.random() * 9000);
  return {
    likedMe,
    matches: [{ memberId: first.id, at: now - 20 * H }],
    chats: {
      [first.id]: [
        { id: uid(), from: "them", text: `Bonjour ${me.firstName} 😊 Ton profil m'a ${first.gender === "femme" ? "touchée" : "touché"}, surtout ce que tu dis sur la foi au quotidien.`, at: now - 19 * H },
        { id: uid(), from: "them", text: "Tu es de quelle paroisse ou assemblée ?", at: now - 19 * H + 60_000 },
      ],
    },
    unread: { [first.id]: 2 },
    friends: { jeanne: "friend", marthe: "friend", pasteur: "friend", aimee: "received" },
    referral: { code, filleuls: [{ name: "Kossi A.", at: now - 48 * H }], claimed: "" },
    notifs: [
      { id: uid(), type: "match", title: "Nouveau Match", text: `${first.firstName} et vous avez un intérêt réciproque.`, at: now - 20 * H, read: false, href: `/messages/${first.id}`, actorId: first.id },
      { id: uid(), type: "like", title: "Votre profil plaît", text: `${likedMe.length} membres ont liké votre profil.`, at: now - 6 * H, read: false, href: "/rencontres/likes" },
      { id: uid(), type: "ami", title: "Demande d'ami", text: "Aimée Lukusa souhaite rejoindre vos amis.", at: now - 3 * H, read: false, href: "/communaute", actorId: "aimee" },
      { id: uid(), type: "compte", title: "Bienvenue sur CoeurUni", text: "Certifiez votre compte pour inspirer confiance aux autres membres.", at: now - 60_000, read: true, href: "/certification" },
    ],
    ambientAt: now + 30_000,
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
      const receive = (memberId: string, text: string, activeChat: string | null) => {
        const s = get();
        if (s.blocked.includes(memberId)) return;
        const msg: Message = { id: uid(), from: "them", text, at: Date.now() };
        const open = activeChat === memberId;
        set({
          chats: { ...s.chats, [memberId]: [...(s.chats[memberId] ?? []), msg] },
          unread: { ...s.unread, [memberId]: open ? 0 : (s.unread[memberId] ?? 0) + 1 },
          typing: { ...s.typing, [memberId]: false },
        });
        if (!open) notify({ type: "message", title: byId(memberId)!.firstName, text, href: `/messages/${memberId}`, actorId: memberId });
      };

      return {
        ...blank(),
        typing: {}, banner: null, toast: null, matchReveal: null,

        say: (text, tone = "ok") => set({ toast: { id: uid(), text, tone } }),
        clearToast: () => set({ toast: null }),
        clearBanner: () => set({ banner: null }),

        signUp: (email, provider) => set({ ...blank(), account: { email, provider, verified: provider !== "email" }, loggedIn: true }),
        verifyEmail: () => set((s) => ({ account: s.account && { ...s.account, verified: true } })),
        signIn: (email) => {
          const a = get().account;
          if (!a || a.email.toLowerCase() !== email.trim().toLowerCase()) return false;
          set({ loggedIn: true });
          return true;
        },
        signOut: () => set({ loggedIn: false, banner: null, matchReveal: null }),
        deleteAccount: () => set({ ...blank(), typing: {}, banner: null, matchReveal: null }),
        resetAll: () => set({ ...blank(), typing: {}, banner: null, toast: null, matchReveal: null }),

        startDemo: (gender) => {
          const now = Date.now();
          const me: Me = gender === "homme"
            ? { firstName: "David", lastName: "Sarr", gender, birth: "1994-03-18", country: "Sénégal", city: "Dakar", job: "Ingénieur", bio: "Dakarois, choriste à mes heures. Je cherche une femme de foi avec qui avancer, simplement et sérieusement.", photo: "/img/p/m5.jpg", confession: "Catholique", practice: "Chaque semaine à l'église", church: "Paroisse Saint-Joseph de Médina", intent: "Mariage", timeline: "D'ici 2 ans", expectations: ["Prier ensemble", "Fonder une famille", "Dialogue et écoute"], interests: ["Chorale", "Sport", "Voyages", "Lecture biblique"] }
            : { firstName: "Marie", lastName: "Gomis", gender, birth: "1996-07-02", country: "Sénégal", city: "Dakar", job: "Enseignante", bio: "Enseignante, grande sœur de quatre. Je cherche un homme droit, qui prie et qui sait rire.", photo: "/img/p/f6.jpg", confession: "Catholique", practice: "Chaque semaine à l'église", church: "Paroisse Saint-Joseph de Médina", intent: "Mariage", timeline: "D'ici 2 ans", expectations: ["Prier ensemble", "Fonder une famille", "Fidélité"], interests: ["Chorale", "Cuisine", "Voyages", "Lecture biblique"] };
          set({ ...blank(), account: { email: "demo@coeuruni.app", provider: "email", verified: true }, loggedIn: true, me, ...seedRelations(me, now) });
        },

        completeProfile: (me) => set({ me, ...seedRelations(me, Date.now()) }),
        updateMe: (patch) => set((s) => ({ me: s.me && { ...s.me, ...patch } })),
        setFilters: (filters) => set({ filters }),

        like: (id) => {
          const s = get();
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
        rewind: () => set((s) => ({ passed: s.passed.slice(0, -1) })),
        closeMatchReveal: () => set({ matchReveal: null }),

        sendMessage: (memberId, text) => {
          const s = get();
          const msg: Message = { id: uid(), from: "me", text, at: Date.now() };
          const n = (s.chats[memberId] ?? []).filter((m) => m.from === "me").length;
          set({
            chats: { ...s.chats, [memberId]: [...(s.chats[memberId] ?? []), msg] },
            queue: [
              ...s.queue.filter((q) => !(q.memberId === memberId && (q.kind === "typing" || q.kind === "reply" || q.kind === "firstMessage"))),
              { id: uid(), kind: "typing", at: Date.now() + 1300, memberId },
              { id: uid(), kind: "reply", at: Date.now() + 3600 + (n % 3) * 900, memberId },
            ],
          });
        },
        openChat: (memberId) => set((s) => (s.unread[memberId] ? { unread: { ...s.unread, [memberId]: 0 } } : {})),
        unmatch: (memberId) => set((s) => ({ matches: s.matches.filter((m) => m.memberId !== memberId), passed: [...s.passed, memberId] })),

        sendFriend: (id) => set((s) => ({ friends: { ...s.friends, [id]: "sent" }, queue: [...s.queue, { id: uid(), kind: "friendAccept", at: Date.now() + 12_000, memberId: id }] })),
        answerFriend: (id, accept) => set((s) => {
          const friends = { ...s.friends };
          if (accept) friends[id] = "friend"; else delete friends[id];
          return { friends };
        }),
        removeFriend: (id) => set((s) => {
          const friends = { ...s.friends };
          delete friends[id];
          return { friends };
        }),

        block: (id) => set((s) => {
          const friends = { ...s.friends };
          delete friends[id];
          return { blocked: [...new Set([...s.blocked, id])], friends, matches: s.matches.filter((m) => m.memberId !== id), likedMe: s.likedMe.filter((x) => x !== id) };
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

        prayerLeft: () => {
          const s = get();
          const n = new Date();
          const mine = s.prayers.filter((p) => p.authorId === "me" && new Date(p.at).getMonth() === n.getMonth() && new Date(p.at).getFullYear() === n.getFullYear());
          return { ecrit: PRAYER_QUOTA.ecrit - mine.filter((p) => p.kind === "ecrit").length, audio: PRAYER_QUOTA.audio - mine.filter((p) => p.kind === "audio").length };
        },
        addPrayer: (kind, text, audioSec) => {
          if (get().prayerLeft()[kind] <= 0) return false;
          set((s) => ({ prayers: [{ id: uid(), authorId: "me", kind, text, audioSec, at: Date.now(), supports: 0, comments: [] }, ...s.prayers] }));
          return true;
        },
        support: (id) => set((s) => ({ prayers: s.prayers.map((p) => (p.id === id ? { ...p, supported: !p.supported, supports: p.supports + (p.supported ? -1 : 1) } : p)) })),

        rsvp: (eventId, tierId, qty = 1) => set((s) => {
          const e = s.events.find((x) => x.id === eventId);
          if (!e || s.tickets.some((t) => t.eventId === eventId)) return {};
          const tier = e.tiers.find((t) => t.id === tierId);
          return {
            tickets: [...s.tickets, { eventId, code: "CU-" + uid().slice(0, 6).toUpperCase(), at: Date.now(), tierId: tier?.id, tierName: tier?.name, qty, paid: tier ? tierPrice(e, tier) * qty : 0 }],
            events: s.events.map((x) => (x.id === eventId ? { ...x, taken: x.taken + qty, tiers: x.tiers.map((t) => (t.id === tier?.id ? { ...t, taken: t.taken + qty } : t)) } : x)),
            interested: s.interested.filter((x) => x !== eventId),
          };
        }),
        cancelRsvp: (eventId) => set((s) => {
          const tk = s.tickets.find((t) => t.eventId === eventId);
          if (!tk) return {};
          return {
            tickets: s.tickets.filter((t) => t.eventId !== eventId),
            events: s.events.map((e) => (e.id === eventId ? { ...e, taken: Math.max(0, e.taken - tk.qty), tiers: e.tiers.map((t) => (t.id === tk.tierId ? { ...t, taken: Math.max(0, t.taken - tk.qty) } : t)) } : e)),
          };
        }),
        toggleInterested: (eventId) => set((s) => ({ interested: s.interested.includes(eventId) ? s.interested.filter((x) => x !== eventId) : [...s.interested, eventId] })),
        proposeEvent: (e) => set((s) => ({ events: [{ ...e, id: uid(), taken: 0, goingIds: [], mine: true, pending: true }, ...s.events] })),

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
        buyBoost: (days) => {
          if (!BOOSTS.some((b) => b.days === days)) return;
          set((s) => ({ boostUntil: Math.max(Date.now(), s.boostUntil) + days * 864e5, ambientAt: Date.now() + 9000, ambientIdx: 0 }));
        },
        submitCertification: () => set((s) => ({ certification: "pending", queue: [...s.queue, { id: uid(), kind: "certified", at: Date.now() + 16_000 }] })),

        addReferral: () => {
          const names = ["Awa D.", "Christian M.", "Fatou S.", "Jean-Paul K.", "Rebecca N."];
          const s = get();
          const filleuls = [...s.referral.filleuls, { name: names[s.referral.filleuls.length % names.length], at: Date.now() }];
          set({ referral: { ...s.referral, filleuls } });
          if (filleuls.length === REFERRAL_GOAL) notify({ type: "recompense", title: "Récompense débloquée", text: "3 filleuls validés. Choisissez votre récompense.", href: "/parrainage" });
        },
        claimReward: (kind) => set((s) => kind === "premium"
          ? { referral: { ...s.referral, claimed: kind }, premiumUntil: Math.max(Date.now(), s.premiumUntil) + 30 * 864e5, premiumPlan: s.premiumPlan || "offert" }
          : { referral: { ...s.referral, claimed: kind }, boostUntil: Math.max(Date.now(), s.boostUntil) + 3 * 864e5 }),

        readNotif: (id) => set((s) => ({ notifs: s.notifs.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
        readAllNotifs: () => set((s) => ({ notifs: s.notifs.map((n) => ({ ...n, read: true })) })),
        setNotifPref: (t, v) => set((s) => ({ notifPrefs: { ...s.notifPrefs, [t]: v } })),
        setPrivacy: (k, v) => set((s) => ({ privacy: { ...s.privacy, [k]: v } })),
        setLang: (lang) => set({ lang }),

        demoIncomingLike: () => {
          const s = get();
          if (!s.me) return;
          const c = pool(s.me.gender).find((m) => !s.liked.includes(m.id) && !s.likedMe.includes(m.id) && !s.passed.includes(m.id) && !s.blocked.includes(m.id) && !s.matches.some((x) => x.memberId === m.id));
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
          const due = s.queue.filter((q) => q.at <= now);
          if (due.length) {
            set({ queue: s.queue.filter((q) => q.at > now) });
            for (const q of due) {
              const id = q.memberId!;
              if (q.kind === "likeback" && !get().blocked.includes(id)) makeMatch(id, false);
              if (q.kind === "typing") set((st) => ({ typing: { ...st.typing, [id]: true } }));
              if (q.kind === "reply") {
                const n = (get().chats[id] ?? []).filter((m) => m.from === "them").length;
                receive(id, AUTO_REPLIES[n % AUTO_REPLIES.length], activeChat);
              }
              if (q.kind === "firstMessage" && get().matches.some((m) => m.memberId === id) && !(get().chats[id]?.length)) {
                receive(id, `Bonjour ${get().me!.firstName} ! Quelle joie ce Match 🙏 Comment se passe ta semaine ?`, activeChat);
              }
              if (q.kind === "friendAccept" && get().friends[id] === "sent") {
                set((st) => ({ friends: { ...st.friends, [id]: "friend" } }));
                notify({ type: "ami", title: "Demande acceptée", text: `${byId(id)!.firstName} fait maintenant partie de vos amis.`, href: `/membre/${id}`, actorId: id });
              }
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
            if (step === 0) get().demoIncomingLike();
            else if (step === 1 && myPost) {
              set((x) => ({ posts: x.posts.map((p) => (p.id === myPost.id ? { ...p, reactions: { ...p.reactions, amen: (p.reactions.amen ?? 0) + 1 }, comments: p.comments.length < 3 ? [...p.comments, { id: uid(), authorId: "jeanne", text: "Amen ! Merci pour ce partage.", at: now }] : p.comments } : p)) }));
              notify({ type: "comment", title: "Jeanne a commenté", text: "« Amen ! Merci pour ce partage. »", href: `/publication/${myPost.id}`, actorId: "jeanne" });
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
          const s = get();
          const now = Date.now();
          if (now - s.seededAt < 18 * 3600_000) return;
          const days = Math.floor((now - s.seededAt) / 864e5) || 1;
          const mineStories = s.stories.filter((x) => x.authorId === "me" && now - x.at < 864e5);
          set({
            seededAt: now,
            stories: [...mineStories, ...seedStories(now)],
            events: s.events.map((e) => (e.at < now + 864e5 ? { ...e, at: e.at + days * 864e5, presaleEnd: e.presaleEnd + days * 864e5 } : e)),
          });
        },
      };
    },
    {
      name: "coeuruni-prototype-v1",
      version: 4,
      partialize: (s) => {
        const { typing, banner, toast, matchReveal, ...rest } = s;
        void typing; void banner; void toast; void matchReveal;
        return Object.fromEntries(Object.entries(rest).filter(([, v]) => typeof v !== "function")) as unknown as Store;
      },
      migrate: () => ({ ...blank() }) as unknown as Store,
    },
  ),
);

export const isPremium = (s: { premiumUntil: number }) => s.premiumUntil > Date.now();
export const isBoosted = (s: { boostUntil: number }) => s.boostUntil > Date.now();
export const likesLeft = (s: Pick<Data, "likeDay" | "likeCount" | "premiumUntil">) =>
  isPremium(s) ? Infinity : FREE_LIKES_PER_DAY - (s.likeDay === new Date().toDateString() ? s.likeCount : 0);
export const liveStories = (stories: Story[], now = Date.now()) => stories.filter((s) => now - s.at < 864e5);
export type { Post, Prayer, Story, Comment, CEvent };
