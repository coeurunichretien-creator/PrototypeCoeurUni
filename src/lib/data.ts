// Données fictives du prototype. Aucun appel serveur : tout est local.

export type Gender = "femme" | "homme";

export type Member = {
  id: string;
  firstName: string;
  lastName: string;
  gender: Gender;
  age: number;
  country: string;
  city: string;
  photo?: string;
  avatar?: number;
  /** Photo de couverture du profil (facultative). */
  cover?: string;
  certified: boolean;
  confession: string;
  practice: string;
  /** Lieu de culte : paroisse ou église, selon la confession. */
  church: string;
  /** Rattachement : diocèse, dénomination, assemblée, fédération ou juridiction, selon la confession. */
  network?: string;
  intent: string;
  timeline: string;
  bio: string;
  verse: string;
  interests: string[];
  job: string;
  online?: boolean;
  /** vrai si ce membre nous a déjà liké (Match immédiat) */
  likesMe?: boolean;
  /** vrai si ce membre répond à notre like après quelques secondes */
  warm?: boolean;
};

export const CONFESSIONS = ["Catholique", "Évangélique", "Protestante", "Pentecôtiste", "Orthodoxe", "Adventiste", "Autre confession chrétienne"];
/** Communauté chrétienne : les deux champs (facultatifs) changent de nom selon la confession. Ajouter une confession = ajouter une ligne. */
export type CommunityFields = { church: string; churchHint: string; network: string; networkHint: string };
const CHURCH_BODY: CommunityFields = { church: "Église", churchHint: "Église Vie Nouvelle de Yopougon", network: "Dénomination ou fédération", networkHint: "Fédération évangélique de Côte d'Ivoire" };
export const COMMUNITY_FIELDS: Record<string, CommunityFields> = {
  "Catholique": { church: "Paroisse", churchHint: "Paroisse Saint-Joseph de Médina", network: "Diocèse", networkHint: "Archidiocèse de Dakar" },
  "Évangélique": CHURCH_BODY,
  "Protestante": { ...CHURCH_BODY, churchHint: "Temple du Change", networkHint: "Église protestante unie de France" },
  "Pentecôtiste": { church: "Église", churchHint: "Centre Évangélique La Borne", network: "Assemblée", networkHint: "Assemblée de Lemba" },
  "Adventiste": { church: "Église locale", churchHint: "Église Adventiste de Saint-Léonard", network: "Fédération", networkHint: "Fédération du Québec" },
  "Orthodoxe": { church: "Paroisse", churchHint: "Paroisse Saint-Nicolas", network: "Juridiction", networkHint: "Patriarcat d'Alexandrie" },
};
const COMMUNITY_DEFAULT: CommunityFields = { church: "Église ou communauté", churchHint: "Le lieu où vous priez", network: "Dénomination ou mouvement", networkHint: "Facultatif" };
export const communityFields = (confession: string) => COMMUNITY_FIELDS[confession] ?? COMMUNITY_DEFAULT;
export const PRACTICES = ["Chaque semaine à l'église", "Plusieurs fois par mois", "Surtout aux grandes fêtes", "Je reviens vers la foi"];
/** Raisons de rejoindre CoeurUni, choisies à l'inscription (plusieurs possibles). Seule la première ouvre l'espace Rencontres. */
export const MOTIVATIONS = [
  { id: "mariage", label: "Rencontrer quelqu'un en vue du mariage" },
  { id: "amis", label: "Me faire des amis au sein de la communauté chrétienne" },
  { id: "priere", label: "Partager mes intentions et recevoir du soutien dans la prière" },
  { id: "foi", label: "Grandir dans ma foi et approfondir ma vie chrétienne" },
  { id: "oeuvres", label: "M'engager dans des activités et des œuvres chrétiennes" },
] as const;
export type MotivationId = (typeof MOTIVATIONS)[number]["id"];
export const INTENTS = ["Mariage", "Relation sérieuse menant au mariage", "Apprendre à se connaître d'abord"];
export const TIMELINES = ["Dans l'année", "D'ici 2 ans", "Quand Dieu ouvrira la porte"];
export const EXPECTATIONS = ["Prier ensemble", "Fonder une famille", "Servir dans l'église", "Fidélité", "Dialogue et écoute", "Projet de vie commun", "Respect des familles", "Chasteté avant le mariage"];
export const INTERESTS = ["Louange", "Lecture biblique", "Chorale", "Cuisine", "Voyages", "Sport", "Bénévolat", "Entrepreneuriat", "Cinéma", "Randonnée", "Musique gospel", "Lecture", "Photographie", "Danse", "Jeunesse"];

export const COUNTRIES: Record<string, string[]> = {
  "Sénégal": ["Dakar", "Thiès", "Ziguinchor", "Saint-Louis", "Mbour"],
  "Côte d'Ivoire": ["Abidjan", "Yamoussoukro", "Bouaké", "San-Pédro"],
  "Cameroun": ["Douala", "Yaoundé", "Bafoussam", "Garoua"],
  "RD Congo": ["Kinshasa", "Lubumbashi", "Goma", "Kisangani"],
  "Togo": ["Lomé", "Kara", "Sokodé"],
  "Bénin": ["Cotonou", "Porto-Novo", "Parakou"],
  "Gabon": ["Libreville", "Port-Gentil"],
  "Burkina Faso": ["Ouagadougou", "Bobo-Dioulasso"],
  "Mali": ["Bamako", "Sikasso"],
  "France": ["Paris", "Lyon", "Marseille", "Toulouse", "Lille"],
  "Belgique": ["Bruxelles", "Liège", "Anvers"],
  "Canada": ["Montréal", "Québec", "Ottawa", "Toronto"],
  "Suisse": ["Genève", "Lausanne"],
};

export const MEMBERS: Member[] = [
  { id: "grace", firstName: "Grâce", lastName: "Mensah", gender: "femme", age: 27, country: "Togo", city: "Lomé", photo: "/img/p/f1.jpg", certified: true, confession: "Évangélique", practice: "Chaque semaine à l'église", church: "Assemblée Béthel de Lomé", network: "Assemblées de Dieu du Togo", intent: "Mariage", timeline: "D'ici 2 ans", job: "Infirmière", bio: "Je ris fort, je chante faux à la maison et juste à la chorale. Je cherche un homme qui prie avant de décider, et qui sait aussi danser à un mariage.", verse: "Proverbes 3, 5-6", interests: ["Chorale", "Cuisine", "Bénévolat", "Voyages"], online: true, likesMe: true },
  { id: "esther", cover: "/img/e/e9.jpg", firstName: "Esther", lastName: "Diatta", gender: "femme", age: 29, country: "Sénégal", city: "Dakar", photo: "/img/p/f2.jpg", certified: true, confession: "Catholique", practice: "Chaque semaine à l'église", church: "Paroisse Saint-Joseph de Médina", network: "Archidiocèse de Dakar", intent: "Mariage", timeline: "Dans l'année", job: "Architecte", bio: "Casamançaise installée à Dakar. Messe du dimanche, thiéboudienne chez maman ensuite. Je veux construire un foyer où l'on se parle vrai.", verse: "1 Corinthiens 13, 4-7", interests: ["Lecture biblique", "Randonnée", "Photographie", "Lecture"], likesMe: true },
  { id: "naomi", firstName: "Naomi", lastName: "Kouassi", gender: "femme", age: 31, country: "Côte d'Ivoire", city: "Abidjan", photo: "/img/p/f4.jpg", certified: false, confession: "Protestante", practice: "Plusieurs fois par mois", church: "Église Méthodiste Unie de Cocody", network: "Église Méthodiste Unie Côte d'Ivoire", intent: "Relation sérieuse menant au mariage", timeline: "D'ici 2 ans", job: "Cheffe de projet", bio: "J'aime les matins calmes, le café et les Psaumes. Après quelques années tournées vers ma carrière, je suis prête à faire de la place à quelqu'un.", verse: "Psaume 37, 4", interests: ["Entrepreneuriat", "Voyages", "Louange", "Sport"], online: true, warm: true },
  { id: "ruth", firstName: "Ruth", lastName: "Ilunga", gender: "femme", age: 26, country: "RD Congo", city: "Kinshasa", photo: "/img/p/f7.jpg", certified: true, confession: "Pentecôtiste", practice: "Chaque semaine à l'église", church: "Centre Évangélique La Borne", network: "Assemblée de Lemba", intent: "Mariage", timeline: "Quand Dieu ouvrira la porte", job: "Étudiante en droit", bio: "Monitrice à l'école du dimanche. Je crois aux petites attentions et aux longues conversations. Pas pressée, mais sérieuse.", verse: "Ruth 1, 16", interests: ["Jeunesse", "Musique gospel", "Lecture", "Danse"], likesMe: true },
  { id: "priscille", firstName: "Priscille", lastName: "Ngo Bayiha", gender: "femme", age: 28, country: "France", city: "Paris", photo: "/img/p/f8.jpg", certified: true, confession: "Catholique", practice: "Plusieurs fois par mois", church: "Aumônerie africaine de Paris", network: "Diocèse de Paris", intent: "Mariage", timeline: "D'ici 2 ans", job: "Pharmacienne", bio: "Née à Douala, grandie entre deux continents. Je cherche quelqu'un pour qui la foi n'est pas un décor, et qui n'a pas peur de la distance au début.", verse: "Jérémie 29, 11", interests: ["Voyages", "Cinéma", "Cuisine", "Chorale"], warm: true },
  { id: "deborah", firstName: "Déborah", lastName: "Faye", gender: "femme", age: 30, country: "France", city: "Lyon", photo: "/img/p/f12.jpg", certified: false, confession: "Évangélique", practice: "Chaque semaine à l'église", church: "Église Évangélique de Lyon-Centre", network: "Conseil national des évangéliques de France", intent: "Relation sérieuse menant au mariage", timeline: "Dans l'année", job: "Juriste", bio: "Responsable du groupe de louange. J'aime recevoir, débattre et finir par prier. Je veux un mariage d'équipe.", verse: "Ecclésiaste 4, 9-10", interests: ["Louange", "Lecture biblique", "Randonnée", "Bénévolat"], online: true },
  { id: "sarah", firstName: "Sarah", lastName: "Okafor", gender: "femme", age: 25, country: "Belgique", city: "Bruxelles", photo: "/img/p/f11.jpg", certified: false, confession: "Pentecôtiste", practice: "Chaque semaine à l'église", church: "La Nouvelle Jérusalem", network: "Assemblée de Bruxelles-Midi", intent: "Apprendre à se connaître d'abord", timeline: "Quand Dieu ouvrira la porte", job: "Designer", bio: "Créative, curieuse, attachée à ma famille. Je préfère une amitié solide qui grandit à un coup de foudre qui s'éteint.", verse: "Philippiens 4, 6-7", interests: ["Photographie", "Danse", "Musique gospel", "Voyages"], warm: true },
  { id: "elisabeth", firstName: "Élisabeth", lastName: "Mbaye", gender: "femme", age: 33, country: "Canada", city: "Montréal", avatar: 1, certified: true, confession: "Catholique", practice: "Chaque semaine à l'église", church: "Mission catholique africaine de Montréal", network: "Archidiocèse de Montréal", intent: "Mariage", timeline: "Dans l'année", job: "Ingénieure", bio: "Je garde un avatar par discrétion, mon compte est certifié. Si nos valeurs se rejoignent, les photos viendront en discussion.", verse: "Psaume 127, 1", interests: ["Lecture", "Bénévolat", "Cuisine", "Sport"], likesMe: true },

  { id: "emmanuel", firstName: "Emmanuel", lastName: "Koffi", gender: "homme", age: 30, country: "Côte d'Ivoire", city: "Abidjan", photo: "/img/p/m1.jpg", certified: true, confession: "Évangélique", practice: "Chaque semaine à l'église", church: "Église Vie Nouvelle de Yopougon", network: "Fédération évangélique de Côte d'Ivoire", intent: "Mariage", timeline: "D'ici 2 ans", job: "Développeur", bio: "Bassiste le dimanche, développeur la semaine. Je veux bâtir avec une femme qui a ses propres rêves et qui les confie à Dieu.", verse: "Josué 24, 15", interests: ["Louange", "Entrepreneuriat", "Sport", "Cinéma"], online: true, likesMe: true },
  { id: "josue", firstName: "Josué", lastName: "Ndiaye", gender: "homme", age: 34, country: "Sénégal", city: "Dakar", photo: "/img/p/m2.jpg", certified: true, confession: "Catholique", practice: "Chaque semaine à l'église", church: "Cathédrale du Souvenir Africain", network: "Archidiocèse de Dakar", intent: "Mariage", timeline: "Dans l'année", job: "Médecin", bio: "Calme, fidèle en amitié, bon cuisinier paraît-il. Je cherche une épouse et une amie, dans cet ordre ou dans l'autre.", verse: "Éphésiens 5, 25", interests: ["Lecture biblique", "Cuisine", "Bénévolat", "Randonnée"], likesMe: true },
  { id: "daniel", firstName: "Daniel", lastName: "Mukendi", gender: "homme", age: 29, country: "Belgique", city: "Bruxelles", photo: "/img/p/m8.jpg", certified: false, confession: "Pentecôtiste", practice: "Plusieurs fois par mois", church: "Assemblée Chrétienne de Bruxelles", network: "Assemblée de Bruxelles-Nord", intent: "Relation sérieuse menant au mariage", timeline: "D'ici 2 ans", job: "Analyste financier", bio: "Kinois de cœur, Bruxellois d'adoption. J'aime marcher, écouter et poser des questions. La famille compte énormément pour moi.", verse: "Michée 6, 8", interests: ["Voyages", "Sport", "Musique gospel", "Lecture"], warm: true },
  { id: "elie", firstName: "Élie", lastName: "Bassène", gender: "homme", age: 32, country: "Sénégal", city: "Ziguinchor", photo: "/img/p/m10.jpg", certified: true, confession: "Catholique", practice: "Chaque semaine à l'église", church: "Paroisse Saint-Antoine de Padoue", network: "Diocèse de Ziguinchor", intent: "Mariage", timeline: "Dans l'année", job: "Agronome", bio: "Je fais pousser des mangues et j'anime la chorale des jeunes. Je crois à la joie simple et aux engagements tenus.", verse: "Psaume 126, 5", interests: ["Chorale", "Randonnée", "Danse", "Jeunesse"], online: true, likesMe: true },
  { id: "mathieu", firstName: "Mathieu", lastName: "Laurent", gender: "homme", age: 28, country: "France", city: "Lyon", photo: "/img/p/m9.jpg", certified: false, confession: "Protestante", practice: "Plusieurs fois par mois", church: "Temple du Change", network: "Église protestante unie de France", intent: "Apprendre à se connaître d'abord", timeline: "Quand Dieu ouvrira la porte", job: "Enseignant", bio: "Prof d'histoire, lecteur lent, marcheur rapide. Revenu d'une année de volontariat à Lomé, j'y ai laissé une part de moi.", verse: "Romains 12, 12", interests: ["Lecture", "Voyages", "Photographie", "Bénévolat"], warm: true },
  { id: "samuel", firstName: "Samuel", lastName: "Etoundi", gender: "homme", age: 27, country: "Cameroun", city: "Yaoundé", photo: "/img/p/m3.jpg", certified: true, confession: "Évangélique", practice: "Chaque semaine à l'église", church: "Mission du Plein Évangile", network: "Conseil des Églises protestantes du Cameroun", intent: "Mariage", timeline: "D'ici 2 ans", job: "Entrepreneur", bio: "J'ai lancé une petite entreprise de livraison. Je cherche une partenaire de vie avec qui prier, rire et faire les comptes.", verse: "Matthieu 6, 33", interests: ["Entrepreneuriat", "Sport", "Louange", "Cuisine"], warm: true },
  { id: "caleb", firstName: "Caleb", lastName: "Tshibangu", gender: "homme", age: 31, country: "Canada", city: "Montréal", avatar: 3, certified: false, confession: "Adventiste", practice: "Chaque semaine à l'église", church: "Église Adventiste de Saint-Léonard", network: "Fédération du Québec", intent: "Relation sérieuse menant au mariage", timeline: "D'ici 2 ans", job: "Kinésithérapeute", bio: "Discret au premier abord. J'aime le sabbat en famille, la cuisine congolaise et les gens qui tiennent parole.", verse: "Ésaïe 40, 31", interests: ["Sport", "Cuisine", "Lecture biblique", "Musique gospel"] },
  { id: "pierre", firstName: "Pierre", lastName: "Sagna", gender: "homme", age: 35, country: "Sénégal", city: "Thiès", avatar: 4, certified: true, confession: "Catholique", practice: "Chaque semaine à l'église", church: "Paroisse Sainte-Anne", network: "Diocèse de Thiès", intent: "Mariage", timeline: "Dans l'année", job: "Comptable", bio: "Compte certifié, avatar par pudeur. Je suis posé, attentionné, et je sais ce que je cherche : un foyer chrétien.", verse: "Genèse 2, 24", interests: ["Lecture", "Bénévolat", "Chorale", "Randonnée"], likesMe: true },

  // Membres de la communauté (amis, auteurs de publications)
  { id: "marthe", firstName: "Marthe", lastName: "Agbodjan", gender: "femme", age: 41, country: "Bénin", city: "Cotonou", photo: "/img/p/f13.jpg", certified: true, confession: "Évangélique", practice: "Chaque semaine à l'église", church: "Église Biblique de la Vie Profonde", network: "Fédération des Églises évangéliques du Bénin", intent: "", timeline: "", job: "Commerçante", bio: "Mariée depuis 12 ans. Ici pour encourager les plus jeunes et prier avec vous.", verse: "Psaume 23", interests: ["Bénévolat", "Cuisine", "Louange"] },
  { id: "jeanne", cover: "/img/e/e21.jpg", firstName: "Jeanne", lastName: "Sambou", gender: "femme", age: 36, country: "Sénégal", city: "Dakar", photo: "/img/p/f14.jpg", certified: false, confession: "Catholique", practice: "Chaque semaine à l'église", church: "Paroisse des Martyrs de l'Ouganda", network: "Archidiocèse de Dakar", intent: "", timeline: "", job: "Animatrice pastorale", bio: "Responsable de la pastorale des jeunes. Toujours partante pour une veillée.", verse: "Luc 1, 46-47", interests: ["Jeunesse", "Chorale", "Voyages"], online: true },
  { id: "aimee", firstName: "Aimée", lastName: "Lukusa", gender: "femme", age: 24, country: "RD Congo", city: "Lubumbashi", avatar: 2, certified: false, confession: "Pentecôtiste", practice: "Chaque semaine à l'église", church: "Cité Béthel", network: "Assemblée de Lubumbashi", intent: "", timeline: "", job: "Styliste", bio: "Je couds, je chante, je témoigne.", verse: "Psaume 139, 14", interests: ["Danse", "Musique gospel", "Photographie"] },
  { id: "pasteur", cover: "/img/s/bible_ouverte.jpg", firstName: "Pasteur Jean", lastName: "Adjovi", gender: "homme", age: 52, country: "Togo", city: "Lomé", avatar: 6, certified: true, confession: "Évangélique", practice: "Chaque semaine à l'église", church: "Assemblée Béthel de Lomé", network: "Assemblées de Dieu du Togo", intent: "", timeline: "", job: "Pasteur", bio: "Trente ans de ministère, dont vingt à accompagner des couples vers le mariage.", verse: "2 Timothée 4, 7", interests: ["Lecture biblique", "Jeunesse"] },
];

/** Libellé de confession accordé au genre (« Protestant » pour un homme). */
export const confessionOf = (m: { confession: string; gender: Gender }) => (m.gender === "homme" && m.confession === "Protestante" ? "Protestant" : m.confession);
/** Terminaison féminine pour accorder un participe au genre d'un membre. */
export const fem = (m: { gender: Gender } | null | undefined) => (m?.gender === "femme" ? "e" : "");

export const byId = (id: string) => MEMBERS.find((m) => m.id === id);
export const COMMUNITY_ONLY = ["marthe", "jeanne", "aimee", "pasteur"];

// ---------- Publications, stories, prières (modèles avant horodatage) ----------

export type Comment = { id: string; authorId: string; text: string; at: number; replies?: Comment[] };
export type PostKind = "texte" | "photo" | "temoignage" | "audio" | "video";
export type Post = {
  id: string; authorId: string; kind: PostKind; text: string; image?: string; audioSec?: number; audio?: string; videoId?: string;
  at: number; reactions: Record<string, number>; myReaction?: string; comments: Comment[]; shares: number;
};
export type Story = { id: string; authorId: string; image: string; caption: string; at: number; seen?: boolean };
export type Prayer = { id: string; authorId: string; kind: "ecrit" | "audio"; text: string; audioSec?: number; audio?: string; at: number; supports: number; supported?: boolean; comments: Comment[];
  /** Mot de remerciement de l'auteur à ceux qui ont prié. */
  thanks?: { text: string; at: number };
  /** Mise en avant payée par l'auteur, jusqu'à cette date. */
  featuredUntil?: number;
};

export const REACTIONS = [
  { key: "amen", label: "Amen", emoji: "🙏" },
  { key: "coeur", label: "J'aime", emoji: "💜" },
  { key: "gloire", label: "Gloire à Dieu", emoji: "🙌" },
  { key: "feu", label: "Ça me porte", emoji: "🔥" },
];

const H = 3600_000;

export function seedPosts(now: number): Post[] {
  return [
    { id: "p1", authorId: "marthe", kind: "temoignage", at: now - 1.2 * H, shares: 12, reactions: { amen: 84, coeur: 31, gloire: 46 },
      text: "Douze ans de mariage aujourd'hui. On s'est rencontrés à une veillée de Pentecôte, il m'a prêté sa Bible parce que j'avais oublié la mienne. Aux célibataires qui lisent ceci : ne méprisez pas les petits commencements.",
      image: "/img/e/e11.jpg",
      comments: [
        { id: "c1", authorId: "grace", text: "Quel témoignage ! Ça redonne du courage. Joyeux anniversaire à vous deux 💜", at: now - 1 * H, replies: [{ id: "c1r", authorId: "marthe", text: "Merci ma fille, ton tour viendra.", at: now - 0.8 * H }] },
        { id: "c2", authorId: "josue", text: "Amen. Les petits commencements, j'en prends note.", at: now - 0.5 * H },
      ] },
    { id: "p2", authorId: "jeanne", kind: "photo", at: now - 3 * H, shares: 4, reactions: { amen: 22, coeur: 57, feu: 9 },
      text: "Répétition de la chorale des jeunes avant la messe de minuit. Ils sont prêts, et moi je n'ai plus de voix.",
      image: "/img/e/e8.jpg",
      comments: [{ id: "c3", authorId: "elie", text: "Force à la chorale ! On viendra de Ziguinchor vous écouter.", at: now - 2.4 * H }] },
    { id: "p3", authorId: "pasteur", kind: "audio", at: now - 6 * H, shares: 21, reactions: { amen: 132, gloire: 40 }, audioSec: 56,
      text: "Une minute pour celles et ceux qui attendent : l'attente n'est pas une salle vide, c'est un atelier.",
      comments: [{ id: "c4", authorId: "naomi", text: "« Un atelier ». Je garde cette image, merci pasteur.", at: now - 5 * H }] },
    { id: "p4", authorId: "emmanuel", kind: "texte", at: now - 9 * H, shares: 2, reactions: { coeur: 18, amen: 11 },
      text: "Question sérieuse pour la communauté : vous priez comment à deux quand on vient de traditions différentes ? Elle est catholique, je suis évangélique, et on veut bien faire.",
      comments: [
        { id: "c5", authorId: "priscille", text: "On a commencé par le Notre Père et un psaume chacun. Simple, et personne ne se sent étranger.", at: now - 8 * H },
        { id: "c6", authorId: "pasteur", text: "Commencez par ce qui vous unit. Le reste se discute avec douceur, et avec vos responsables.", at: now - 7.5 * H },
      ] },
    { id: "p5", authorId: "aimee", kind: "video", at: now - 14 * H, shares: 7, reactions: { feu: 28, gloire: 19, coeur: 12 }, videoId: "oX4saY2CfWs",
      text: "Cet enseignement sur la louange m'a relevée cette semaine. Prenez le temps de l'écouter.", comments: [] },
    { id: "p6", authorId: "ruth", kind: "photo", at: now - 22 * H, shares: 1, reactions: { coeur: 44, amen: 15 },
      text: "Sortie d'étude biblique avec le groupe des jeunes. On a plus ri que lu, mais on a lu quand même.",
      image: "/img/e/e6.jpg", comments: [] },
  ];
}

export function seedStories(now: number): Story[] {
  return [
    { id: "s1", authorId: "jeanne", image: "/img/e/e9.jpg", caption: "Veillée de louange ce soir à la paroisse 🙌", at: now - 2 * H },
    { id: "s2", authorId: "grace", image: "/img/e/e21.jpg", caption: "Cantique du matin. Bon dimanche à tous.", at: now - 4 * H },
    { id: "s3", authorId: "emmanuel", image: "/img/e/e22.jpg", caption: "On répète pour dimanche.", at: now - 7 * H },
    { id: "s4", authorId: "marthe", image: "/img/e/e19.jpg", caption: "La relève est assurée.", at: now - 11 * H },
    { id: "s5", authorId: "elie", image: "/img/e/e18.jpg", caption: "Sortie des jeunes de la paroisse, quelle joie.", at: now - 16 * H },
  ];
}

export function seedPrayers(now: number): Prayer[] {
  return [
    { id: "pr1", authorId: "naomi", kind: "ecrit", at: now - 2 * H, supports: 38, text: "Ma mère entre à l'hôpital jeudi pour une opération du cœur. Priez pour l'équipe médicale et pour sa paix.",
      comments: [{ id: "pc1", authorId: "josue", text: "Je prie pour elle et pour les mains des chirurgiens. Courage Naomi.", at: now - 1.5 * H }] },
    { id: "pr2", authorId: "samuel", kind: "audio", at: now - 8 * H, supports: 21, audioSec: 30, text: "Pour mon entreprise, et pour les six familles qui en dépendent.", comments: [] },
    { id: "pr3", authorId: "ruth", kind: "ecrit", at: now - 20 * H, supports: 64, text: "Examens du barreau dans deux semaines. Que le Seigneur me donne la mémoire, le calme et le sommeil.",
      comments: [{ id: "pc2", authorId: "marthe", text: "Tu réussiras. Dors, Il veille.", at: now - 18 * H }] },
    { id: "pr4", authorId: "daniel", kind: "ecrit", at: now - 30 * H, supports: 17, text: "Mon titre de séjour arrive à échéance et mon dossier n'avance pas depuis huit mois. Priez pour que la porte s'ouvre.", comments: [],
      thanks: { text: "Mon titre de séjour a été renouvelé ce matin. Merci à chacun de vous d'avoir porté cette intention, Dieu est fidèle.", at: now - 3 * H } },
  ];
}

// ---------- Événements ----------

/**
 * Catégories d'événements. La catégorie classe l'événement ; le titre et la description restent libres.
 * Ajouter une catégorie = ajouter une ligne ici (réglable depuis l'admin en production), sans toucher aux écrans.
 */
export const EVENT_CATEGORIES = [
  "Pèlerinages", "Retraites spirituelles", "Conférences et enseignements", "Messes et célébrations",
  "Concerts et chants religieux", "Rencontres et rassemblements chrétiens", "Actions caritatives et bénévolat", "Autres événements",
] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];
/** Libellé court pour les filtres et les étiquettes. */
export const CATEGORY_SHORT: Record<EventCategory, string> = {
  "Pèlerinages": "Pèlerinages", "Retraites spirituelles": "Retraites", "Conférences et enseignements": "Conférences", "Messes et célébrations": "Célébrations",
  "Concerts et chants religieux": "Concerts", "Rencontres et rassemblements chrétiens": "Rencontres", "Actions caritatives et bénévolat": "Solidarité", "Autres événements": "Autres",
};

/** Un type de billet : prix en prévente et prix le jour J (identiques s'il n'y a pas de prévente). */
export type TicketTier = { id: string; name: string; perks?: string; presale: number; door: number; seats: number; taken: number };

export type CEvent = {
  id: string; title: string; category: EventCategory; image: string; at: number; durationH: number;
  city: string; country: string; place: string; online?: boolean; seats: number; taken: number;
  /** Vide pour un événement gratuit. */
  tiers: TicketTier[];
  /** Fin de la prévente : après cette date, le tarif jour J s'applique. */
  presaleEnd: number;
  /** Mise à la une payée par l'organisateur, jusqu'à cette date. */
  featuredUntil?: number;
  /** Organisateur abonné à CoeurUni Pro. */
  pro?: boolean;
  /** Date de proposition, pour la limite d'événements par mois de l'offre gratuite. */
  createdAt?: number;
  /** Visites de la fiche, pour le tableau de bord de l'organisateur. */
  views?: number;
  /** Entrée libre : ni billet ni inscription, on vient simplement. */
  open?: boolean;
  /** Lien YouTube facultatif ajouté par l'organisateur (présentation, diffusion en direct). */
  video?: string;
  /** Événement de démonstration toujours au tarif jour J. */
  alwaysDoor?: boolean;
  organizer: string; organizerId?: string; description: string; program: string[]; goingIds: string[];
  mine?: boolean; pending?: boolean;
};

export function seedEvents(now: number): CEvent[] {
  const day = (d: number, h: number) => {
    const t = new Date(now + d * 24 * H);
    t.setHours(h, 0, 0, 0);
    return t.getTime();
  };
  const tk = (name: string, presale: number, door: number, seats: number, taken: number, perks?: string): TicketTier => ({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name, perks, presale, door, seats, taken });
  // Le concert a lieu ce soir : sa prévente est terminée, il montre le tarif jour J.
  const tonight = Math.max(day(0, 20), Math.ceil((now + 2 * H) / H) * H);
  type Raw = Omit<CEvent, "seats" | "taken" | "presaleEnd"> & { seats?: number; taken?: number; presaleEnd?: number };
  const raw: Raw[] = [
    { id: "e1", title: "Nuit de louange « Un seul cœur »", category: "Concerts et chants religieux", image: "/img/e/e1.jpg", at: day(2, 20), durationH: 4, city: "Dakar", country: "Sénégal", place: "Grand Théâtre National", tiers: [tk("Standard", 2000, 3000, 600, 444, "Placement libre"), tk("VIP", 5000, 7000, 150, 118, "Places assises devant la scène, entrée réservée"), tk("Étudiant", 1000, 1500, 50, 50, "Carte d'étudiant demandée à l'entrée")], organizer: "Collectif Louange Dakar", organizerId: "jeanne", pro: true,
      description: "Quatre heures de louange avec les chorales de dix paroisses et assemblées de Dakar. Toutes confessions bienvenues, on vient comme on est.",
      program: ["20h00 — Accueil et prière d'ouverture", "20h30 — Chorales réunies", "22h00 — Temps d'adoration", "23h30 — Bénédiction et envoi"], goingIds: ["esther", "josue", "jeanne", "elie"] },
    { id: "e2", title: "Soirée célibataires : se préparer au mariage", category: "Rencontres et rassemblements chrétiens", image: "/img/e/e16.jpg", at: day(4, 18), durationH: 3, city: "Abidjan", country: "Côte d'Ivoire", place: "Espace Latrille, Cocody", tiers: [tk("Standard", 3000, 4000, 90, 77, "Enseignement, tables de discussion et buffet"), tk("VIP", 6000, 8000, 30, 20, "Table réservée et échange avec l'orateur")], organizer: "CoeurUni Abidjan", organizerId: "pasteur", pro: true,
      description: "Une soirée pour se rencontrer en vrai, dans un cadre sain. Enseignement court, tables de discussion par thème, puis temps libre autour d'un buffet.",
      program: ["18h00 — Accueil", "18h30 — « Choisir et être choisi », Pasteur Jean Adjovi", "19h15 — Tables de discussion", "20h15 — Buffet et échanges"], goingIds: ["naomi", "emmanuel", "pasteur"] },
    { id: "e3", title: "Veillée de prière pour les familles", category: "Messes et célébrations", image: "/img/e/e9.jpg", at: day(1, 21), durationH: 3, city: "En ligne", country: "", place: "Diffusion sur YouTube", online: true, video: "https://www.youtube.com/watch?v=aqz-KE-bpKQ", tiers: [], seats: 5000, taken: 1840, organizer: "Paroisse Saint-Joseph de Médina",
      description: "Trois heures de prière confiées aux familles, aux couples et à ceux qui espèrent en fonder une. Vous pouvez déposer vos intentions avant la veillée.",
      program: ["21h00 — Chapelet et louange", "22h00 — Intentions des membres", "23h00 — Parole et bénédiction"], goingIds: ["esther", "marthe", "ruth", "grace"] },
    { id: "e4", title: "Conférence « Foi et vie professionnelle »", category: "Conférences et enseignements", image: "/img/e/e4.jpg", at: day(6, 9), durationH: 8, city: "Paris", country: "France", place: "Espace Charenton, Paris 12e", tiers: [tk("Standard", 10000, 13000, 300, 190, "Accès à toute la journée"), tk("Avec déjeuner", 15000, 18000, 80, 35, "Journée et déjeuner sur place"), tk("VIP", 25000, 30000, 20, 8, "Premier rang et déjeuner avec les intervenants")], organizer: "Diaspora Chrétienne de France",
      description: "Une journée avec des entrepreneurs, médecins et enseignants chrétiens de la diaspora. Comment tenir sa foi au travail sans s'en cacher ni l'imposer.",
      program: ["09h00 — Louange d'ouverture", "10h00 — Table ronde : intégrité et carrière", "14h00 — Ateliers par métier", "16h30 — Prière d'envoi"], goingIds: ["priscille", "deborah", "mathieu"] },
    { id: "e5", title: "Retraite des fiancés", category: "Retraites spirituelles", image: "/img/e/e11.jpg", at: day(12, 8), durationH: 48, city: "Saly", country: "Sénégal", place: "Centre spirituel Keur Moussa", tiers: [tk("Chambre partagée", 25000, 25000, 28, 24, "Deux nuits et repas compris"), tk("Chambre individuelle", 40000, 40000, 12, 7, "Deux nuits et repas compris")], organizer: "Pastorale familiale de Dakar",
      description: "Deux jours pour les couples qui se préparent au mariage : dialogue, gestion du budget, belle-famille, prière à deux. Hébergement et repas compris.",
      program: ["Samedi — Se connaître, se parler", "Samedi soir — Veillée des fiancés", "Dimanche — Construire un projet de vie", "Dimanche 15h — Messe d'envoi"], goingIds: ["josue"] },
    { id: "e6", title: "Concert gospel de fin d'année", category: "Concerts et chants religieux", image: "/img/e/e8.jpg", at: tonight, presaleEnd: now - H, alwaysDoor: true, durationH: 3, city: "Kinshasa", country: "RD Congo", place: "Salle Showbuzz, Gombe", tiers: [tk("Standard", 5000, 7000, 1100, 830, "Placement libre"), tk("VIP", 12000, 15000, 300, 230, "Places assises numérotées"), tk("Carré Or", 20000, 25000, 100, 40, "Premiers rangs et rencontre avec les artistes")], organizer: "Gospel Kin",
      description: "Les grandes voix du gospel kinois réunies pour une soirée. Une partie des recettes finance la scolarité d'enfants de Kimbanseke.",
      program: ["Ouverture des portes une heure avant", "Première partie : chorales des jeunes", "Concert", "Final commun"], goingIds: ["ruth", "aimee"] },
    { id: "e7", title: "Camp des jeunes : « Lève-toi »", category: "Rencontres et rassemblements chrétiens", image: "/img/e/e6.jpg", at: day(15, 8), durationH: 72, city: "Kpalimé", country: "Togo", place: "Centre d'accueil du Mont Kloto", tiers: [tk("Sans transport", 15000, 18000, 120, 90, "Hébergement et repas"), tk("Avec transport", 20000, 23000, 80, 58, "Hébergement, repas et car depuis Lomé")], organizer: "Assemblée Béthel de Lomé", organizerId: "pasteur",
      description: "Trois jours de camp pour les 18-35 ans : enseignements, randonnée, sport et feu de camp. Transport depuis Lomé organisé.",
      program: ["Jour 1 — Installation et veillée", "Jour 2 — Enseignements et randonnée", "Jour 3 — Culte de clôture"], goingIds: ["grace", "pasteur"] },
    { id: "e8", title: "Maraude solidaire de Noël", category: "Actions caritatives et bénévolat", image: "/img/e/e15.jpg", at: day(3, 17), durationH: 4, city: "Bruxelles", country: "Belgique", place: "Départ gare du Midi", tiers: [], seats: 60, taken: 44, organizer: "La Nouvelle Jérusalem",
      description: "Distribution de repas chauds et de couvertures. Venez avec un thermos et des gants. Les dons de vêtements sont acceptés sur place.",
      program: ["17h00 — Préparation des repas", "18h30 — Départ des équipes", "21h00 — Retour et prière"], goingIds: ["sarah", "daniel"] },
    { id: "e9", title: "Brunch des célibataires chrétiens", category: "Rencontres et rassemblements chrétiens", image: "/img/e/e18.jpg", at: day(7, 11), durationH: 3, city: "Montréal", country: "Canada", place: "Café Parvis, centre-ville", tiers: [tk("Standard", 8000, 10000, 50, 50, "Brunch compris")], organizer: "CoeurUni Montréal",
      description: "Un brunch en petit comité pour faire connaissance sans pression. Places limitées pour garder de vraies conversations.",
      program: ["11h00 — Accueil", "11h30 — Brunch et jeux de présentation", "13h00 — Mot de fin et prière"], goingIds: ["elisabeth", "caleb"] },
    { id: "e10", title: "Culte d'action de grâce inter-églises", category: "Messes et célébrations", image: "/img/e/e20.jpg", at: day(5, 10), durationH: 3, city: "Douala", country: "Cameroun", place: "Stade de la Réunification", tiers: [], seats: 3000, taken: 1250, organizer: "Conseil des Églises de Douala",
      description: "Catholiques, protestants et évangéliques rendent grâce ensemble pour l'année écoulée.",
      program: ["10h00 — Procession d'entrée", "10h30 — Louange et parole", "12h30 — Offrande pour les orphelinats"], goingIds: ["samuel"] },
    { id: "e11", title: "Pèlerinage marial de Popenguine", category: "Pèlerinages", image: "/img/s/image_de_fond_communaute.jpg", at: day(20, 6), durationH: 36, city: "Popenguine", country: "Sénégal", place: "Sanctuaire Notre-Dame de la Délivrande", tiers: [tk("Marche et hébergement", 7500, 9000, 200, 86, "Car au retour, nuit sur place et repas"), tk("Car aller-retour", 5000, 6000, 150, 61, "Départ de Dakar, sans la marche")], organizer: "Paroisse Saint-Joseph de Médina",
      description: "Deux jours de marche, de prière et de veillée vers le sanctuaire. Chacun avance à son rythme, des équipes accompagnent les marcheurs tout au long de la route.",
      program: ["Samedi 06h00 — Départ de Dakar", "Samedi soir — Veillée mariale", "Dimanche 10h00 — Messe au sanctuaire", "Dimanche 15h00 — Retour en car"], goingIds: ["marthe", "jeanne", "esther"] },
  ];
  return raw.map((e) => {
    const sum = (k: "seats" | "taken") => e.tiers.reduce((n, t) => n + t[k], 0);
    const midnight = new Date(e.at);
    midnight.setHours(0, 0, 0, 0);
    // La soirée d'Abidjan est mise à la une par son organisateur, pour la démonstration.
    const featuredUntil = e.id === "e2" ? e.at : undefined;
    return { ...e, featuredUntil, seats: e.tiers.length ? sum("seats") : e.seats ?? 0, taken: e.tiers.length ? sum("taken") : e.taken ?? 0, presaleEnd: e.presaleEnd ?? midnight.getTime() };
  });
}

// ---------- Spiritualité ----------

export const THOUGHTS = [
  { ref: "Ecclésiaste 4, 9-10", verse: "Deux valent mieux qu'un, parce qu'ils retirent un bon salaire de leur travail. Car, s'ils tombent, l'un relève son compagnon.", text: "Le mariage n'additionne pas deux forces, il met deux faiblesses sous le même toit, avec Dieu au milieu. Aujourd'hui, demande-toi qui tu relèves déjà.", by: "Méditation du jour" },
  { ref: "Psaume 37, 4", verse: "Fais de l'Éternel tes délices, et il te donnera ce que ton cœur désire.", text: "L'ordre compte : la joie en Dieu vient d'abord, le désir exaucé ensuite. Et souvent, entre les deux, le désir a changé.", by: "Méditation du jour" },
  { ref: "1 Corinthiens 13, 4", verse: "L'amour est patient, il est plein de bonté ; l'amour n'est point envieux.", text: "Avant d'attendre un amour patient, on peut s'exercer à l'être : avec un collègue, un parent, soi-même.", by: "Méditation du jour" },
  { ref: "Proverbes 3, 5-6", verse: "Confie-toi en l'Éternel de tout ton cœur, et ne t'appuie pas sur ta sagesse ; reconnais-le dans toutes tes voies, et il aplanira tes sentiers.", text: "Aplanir ne veut pas dire raccourcir. Le chemin reste long, mais il devient praticable.", by: "Méditation du jour" },
  { ref: "Philippiens 4, 6", verse: "Ne vous inquiétez de rien ; mais en toute chose faites connaître vos besoins à Dieu par des prières et des supplications, avec des actions de grâces.", text: "L'inquiétude parle seule. La prière, elle, s'adresse à quelqu'un. Dis-Lui aujourd'hui ce que tu rumines.", by: "Méditation du jour" },
  { ref: "Ruth 1, 16", verse: "Où tu iras j'irai, où tu demeureras je demeurerai ; ton peuple sera mon peuple, et ton Dieu sera mon Dieu.", text: "Ces mots de fidélité, Ruth les dit d'abord à sa belle-mère. On épouse aussi une histoire et une famille.", by: "Méditation du jour" },
  { ref: "Jérémie 29, 11", verse: "Car je connais les projets que j'ai formés sur vous, dit l'Éternel, projets de paix et non de malheur, afin de vous donner un avenir et de l'espérance.", text: "Cette promesse a été écrite à un peuple en exil, pour soixante-dix ans. L'espérance biblique sait attendre.", by: "Méditation du jour" },
];

/** Numéro du jour, compté à minuit heure locale. */
const dayIndex = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60_000) / 864e5);
export const todayThought = () => THOUGHTS[dayIndex() % THOUGHTS.length];
/** Les pensées des jours précédents, de la plus récente à la plus ancienne. */
export const pastThoughts = (n = 3) => Array.from({ length: n }, (_, k) => THOUGHTS[(((dayIndex() - 1 - k) % THOUGHTS.length) + THOUGHTS.length) % THOUGHTS.length]);

export type FicheType = "miracle" | "personnage" | "saint";
export type Fiche = { id: string; type: FicheType; title: string; ref: string; image: string; summary: string; body: string[]; lesson: string };

export const FICHE_LABEL: Record<FicheType, { title: string; one: string }> = {
  miracle: { title: "Miracles bibliques", one: "Miracle" },
  personnage: { title: "Personnages bibliques", one: "Personnage" },
  saint: { title: "Saints et figures chrétiennes", one: "Figure" },
};

export const FICHES: Fiche[] = [
  { id: "cana", type: "miracle", title: "Les noces de Cana", ref: "Jean 2, 1-11", image: "/img/s/miracle_biblique.jpg", summary: "Le premier signe de Jésus a lieu à un mariage.",
    body: ["À Cana, en Galilée, le vin vient à manquer en pleine noce. Marie le remarque et le dit à Jésus, puis glisse aux serviteurs : « Faites tout ce qu'il vous dira. »", "Jésus fait remplir d'eau six jarres de pierre. Quand le maître du repas goûte, c'est du vin, et meilleur que le premier. Jean note que ce fut le commencement des signes de Jésus, et que ses disciples crurent en lui."],
    lesson: "Jésus commence son ministère public en sauvant la fête d'un jeune couple. Rien de ce qui touche un foyer n'est trop petit pour Lui." },
  { id: "pains", type: "miracle", title: "La multiplication des pains", ref: "Matthieu 14, 13-21", image: "/img/e/e17.jpg", summary: "Cinq pains et deux poissons pour une foule.",
    body: ["Le soir tombe et la foule a faim. Les disciples proposent de renvoyer tout le monde. Jésus répond : « Donnez-leur vous-mêmes à manger. » Ils n'ont que cinq pains et deux poissons.", "Jésus lève les yeux au ciel, bénit, rompt les pains et les donne. Tous mangent à leur faim, environ cinq mille hommes sans compter les femmes et les enfants, et l'on remplit douze paniers avec les restes."],
    lesson: "Le miracle part de ce qu'on a, pas de ce qui manque. Ce que l'on remet entre Ses mains suffit." },
  { id: "tempete", type: "miracle", title: "La tempête apaisée", ref: "Marc 4, 35-41", image: "/img/s/image_de_fond_foi_a_choisir.jpg", summary: "« Silence ! Tais-toi ! » Et le vent tombe.",
    body: ["Sur le lac, un grand tourbillon s'élève et la barque se remplit. Jésus dort à la poupe, sur le coussin. Les disciples le réveillent : « Maître, ne te soucies-tu pas de ce que nous périssons ? »", "Il se lève, menace le vent et dit à la mer : « Silence ! Tais-toi ! » Il se fait un grand calme. Puis il leur demande : « Pourquoi avez-vous ainsi peur ? Comment n'avez-vous point de foi ? »"],
    lesson: "Sa présence dans la barque ne supprime pas la tempête, mais elle en change l'issue." },
  { id: "bartimee", type: "miracle", title: "La guérison de Bartimée", ref: "Marc 10, 46-52", image: "/img/s/bible_ouverte.jpg", summary: "Un aveugle crie plus fort que la foule.",
    body: ["À la sortie de Jéricho, un mendiant aveugle, Bartimée, entend que Jésus passe. Il crie : « Fils de David, Jésus, aie pitié de moi ! » On veut le faire taire, il crie plus fort.", "Jésus s'arrête et le fait appeler. « Que veux-tu que je te fasse ? — Rabbouni, que je recouvre la vue. » Jésus lui dit : « Va, ta foi t'a sauvé. » Aussitôt il voit, et il le suit sur le chemin."],
    lesson: "Jésus pose la question même quand la réponse semble évidente. Nommer son désir fait partie de la prière." },

  { id: "ruth", type: "personnage", title: "Ruth", ref: "Livre de Ruth", image: "/img/e/e24.jpg", summary: "Une étrangère devient l'aïeule du roi David.",
    body: ["Ruth est moabite. Veuve, elle choisit de suivre sa belle-mère Noémi à Bethléem plutôt que de retourner chez les siens : « Ton peuple sera mon peuple, et ton Dieu sera mon Dieu. »", "Elle glane dans les champs de Boaz, qui remarque sa fidélité et sa droiture. Il l'épouse. Leur fils Obed sera le grand-père de David."],
    lesson: "La fidélité dans les jours ordinaires prépare des rencontres qu'on n'aurait pas su organiser." },
  { id: "joseph", type: "personnage", title: "Joseph, fils de Jacob", ref: "Genèse 37 à 50", image: "/img/s/image_de_fond_communaute.jpg", summary: "Vendu par ses frères, il les sauvera de la famine.",
    body: ["Préféré de son père, Joseph est jeté dans une citerne puis vendu par ses frères. En Égypte, il est esclave, puis prisonnier sur une fausse accusation.", "Dieu lui donne d'interpréter les songes de Pharaon. Devenu gouverneur, il organise les réserves pour sept années de famine, et finit par pardonner à ses frères : « Vous aviez médité de me faire du mal : Dieu l'a changé en bien. »"],
    lesson: "Le pardon de Joseph ne nie pas le mal subi. Il refuse simplement de lui laisser le dernier mot." },
  { id: "esther", type: "personnage", title: "Esther", ref: "Livre d'Esther", image: "/img/e/e3.jpg", summary: "Une reine risque sa vie pour son peuple.",
    body: ["Jeune juive orpheline élevée par son cousin Mardochée, Esther devient reine de Perse. Quand le ministre Haman obtient un décret d'extermination des Juifs, Mardochée lui fait dire : « Qui sait si ce n'est pas pour un temps comme celui-ci que tu es parvenue à la royauté ? »", "Après trois jours de jeûne, elle se présente devant le roi sans avoir été appelée, au péril de sa vie. Le décret est retourné, et le peuple est sauvé."],
    lesson: "La place où l'on se trouve n'est pas un hasard. Le courage commence souvent par un jeûne et une prière." },
  { id: "pierre", type: "personnage", title: "Pierre", ref: "Évangiles et Actes", image: "/img/e/e19.jpg", summary: "Le pêcheur qui renia, puis affermit ses frères.",
    body: ["Simon, pêcheur de Galilée, laisse ses filets pour suivre Jésus, qui le nomme Pierre. Impulsif, il marche sur l'eau puis s'enfonce, confesse le Christ puis le renie trois fois la nuit de l'arrestation.", "Après la résurrection, Jésus lui demande trois fois : « M'aimes-tu ? » et lui confie ses brebis. À la Pentecôte, c'est lui qui prend la parole devant la foule."],
    lesson: "Un échec avoué n'est pas la fin d'un appel. Jésus reconstruit Pierre à l'endroit exact où il était tombé." },

  { id: "augustin", type: "saint", title: "Augustin d'Hippone", ref: "354 – 430, Afrique du Nord", image: "/img/s/bible_ouverte.jpg", summary: "« Notre cœur est sans repos tant qu'il ne repose en toi. »",
    body: ["Né à Thagaste, dans l'actuelle Algérie, Augustin est un brillant professeur de rhétorique, longtemps éloigné de la foi malgré les prières de sa mère Monique.", "Converti à Milan en 386, il devient évêque d'Hippone. Ses Confessions et La Cité de Dieu ont marqué toutes les traditions chrétiennes, catholiques comme protestantes."],
    lesson: "Monique a prié des années pour son fils. Certaines réponses demandent de la persévérance." },
  { id: "bakhita", type: "saint", title: "Joséphine Bakhita", ref: "Vers 1869 – 1947, Soudan", image: "/img/e/e24.jpg", summary: "De l'esclavage à la liberté des enfants de Dieu.",
    body: ["Enlevée enfant au Darfour, vendue plusieurs fois, Bakhita subit de terribles violences. Emmenée en Italie, elle découvre la foi chrétienne auprès des sœurs canossiennes et obtient sa liberté en 1889.", "Devenue religieuse, elle passe sa vie à Schio, connue pour sa douceur. Elle disait qu'elle remercierait ses ravisseurs, car sans eux elle n'aurait pas connu le Christ. Elle est canonisée en 2000."],
    lesson: "Le pardon de Bakhita n'excuse rien : il la libère une seconde fois." },
  { id: "luther-king", type: "saint", title: "Martin Luther King Jr.", ref: "1929 – 1968, États-Unis", image: "/img/e/e4.jpg", summary: "Un pasteur baptiste face à l'injustice, sans violence.",
    body: ["Pasteur à Montgomery puis à Atlanta, il prend la tête du mouvement pour les droits civiques après l'arrestation de Rosa Parks en 1955.", "Sa conviction que l'amour des ennemis est une force et non une faiblesse nourrit toute son action. Il reçoit le prix Nobel de la paix en 1964 et meurt assassiné à Memphis en 1968."],
    lesson: "Sa foi ne l'a pas retiré du monde, elle l'y a envoyé." },
  { id: "martyrs-ouganda", type: "saint", title: "Charles Lwanga et les martyrs de l'Ouganda", ref: "1885 – 1887, Ouganda", image: "/img/e/e25.jpg", summary: "De jeunes chrétiens, catholiques et anglicans, fidèles jusqu'au bout.",
    body: ["À la cour du roi Mwanga II du Buganda, de jeunes pages devenus chrétiens refusent de renier leur foi et de céder aux exigences du roi. Charles Lwanga, leur responsable, baptise plusieurs d'entre eux la veille du supplice.", "Vingt-deux catholiques et vingt-trois anglicans sont mis à mort entre 1885 et 1887, la plupart à Namugongo. Ils sont vénérés ensemble chaque 3 juin."],
    lesson: "Catholiques et anglicans sont morts côte à côte. L'unité des chrétiens a parfois commencé là." },
];

// ---------- Quiz ----------

export type Question = { q: string; options: string[]; answer: number; why: string };
export type Quiz = { id: string; title: string; level: "Débutant" | "Intermédiaire" | "Avancé"; theme: string; questions: Question[] };

export const QUIZZES: Quiz[] = [
  { id: "q1", title: "Les Évangiles, premiers pas", level: "Débutant", theme: "Vie de Jésus", questions: [
    { q: "Dans quelle ville Jésus est-il né ?", options: ["Nazareth", "Bethléem", "Jérusalem", "Capharnaüm"], answer: 1, why: "Jésus naît à Bethléem de Judée (Matthieu 2, 1). Il grandit ensuite à Nazareth." },
    { q: "Combien d'apôtres Jésus a-t-il choisis ?", options: ["7", "10", "12", "70"], answer: 2, why: "Il en choisit douze (Marc 3, 14), comme les douze tribus d'Israël." },
    { q: "Quel est le premier miracle de Jésus rapporté par Jean ?", options: ["La pêche miraculeuse", "L'eau changée en vin à Cana", "La guérison d'un lépreux", "La marche sur les eaux"], answer: 1, why: "Aux noces de Cana, Jésus change l'eau en vin : « le commencement des signes » (Jean 2, 11)." },
    { q: "Qui a baptisé Jésus dans le Jourdain ?", options: ["Pierre", "Jean-Baptiste", "Élie", "Jacques"], answer: 1, why: "Jean-Baptiste baptise Jésus dans le Jourdain (Matthieu 3, 13-17)." },
    { q: "Quelle prière Jésus enseigne-t-il à ses disciples ?", options: ["Le Magnificat", "Le Notre Père", "Le Psaume 23", "Le Credo"], answer: 1, why: "Le Notre Père se trouve en Matthieu 6, 9-13 et Luc 11, 2-4." },
  ] },
  { id: "q2", title: "Couples de la Bible", level: "Intermédiaire", theme: "Amour et mariage", questions: [
    { q: "Pour épouser qui Jacob a-t-il travaillé quatorze ans ?", options: ["Léa", "Rachel", "Rébecca", "Dina"], answer: 1, why: "Jacob sert Laban sept ans pour Rachel, reçoit d'abord Léa, puis sert sept autres années (Genèse 29)." },
    { q: "Qui est l'époux de Ruth ?", options: ["Élimélec", "Boaz", "Obed", "Isaï"], answer: 1, why: "Boaz, parent de Noémi, épouse Ruth. Leur fils Obed est le grand-père de David (Ruth 4)." },
    { q: "Quel couple a accueilli Paul à Corinthe et travaillait avec lui à faire des tentes ?", options: ["Ananias et Saphira", "Aquilas et Priscille", "Zacharie et Élisabeth", "Joseph et Marie"], answer: 1, why: "Aquilas et Priscille, faiseurs de tentes comme Paul (Actes 18, 2-3)." },
    { q: "Dans quelle lettre lit-on : « Maris, aimez vos femmes, comme Christ a aimé l'Église » ?", options: ["Romains", "Éphésiens", "Galates", "Jacques"], answer: 1, why: "Éphésiens 5, 25. Paul y compare l'amour conjugal à celui du Christ pour l'Église." },
    { q: "Qui sont les parents de Jean-Baptiste ?", options: ["Zacharie et Élisabeth", "Joachim et Anne", "Elkana et Anne", "Amram et Jokébed"], answer: 0, why: "Zacharie et Élisabeth, âgés et sans enfant, reçoivent l'annonce de sa naissance (Luc 1)." },
  ] },
  { id: "q3", title: "Ancien Testament : pour aller loin", level: "Avancé", theme: "Histoire d'Israël", questions: [
    { q: "Quel prophète a affronté les prophètes de Baal sur le mont Carmel ?", options: ["Élisée", "Élie", "Ésaïe", "Amos"], answer: 1, why: "Élie, en 1 Rois 18 : le feu de l'Éternel consume l'holocauste." },
    { q: "Quel roi a fait construire le premier Temple de Jérusalem ?", options: ["David", "Saül", "Salomon", "Josias"], answer: 2, why: "Salomon le bâtit (1 Rois 6). David en avait eu le projet, mais Dieu le réserva à son fils." },
    { q: "Combien de temps Jonas est-il resté dans le ventre du poisson ?", options: ["Un jour", "Trois jours et trois nuits", "Sept jours", "Quarante jours"], answer: 1, why: "Trois jours et trois nuits (Jonas 2, 1). Jésus y verra un signe de sa propre mort et résurrection." },
    { q: "Qui a succédé à Moïse pour faire entrer le peuple en Terre promise ?", options: ["Aaron", "Caleb", "Josué", "Gédéon"], answer: 2, why: "Josué, fils de Nun (Deutéronome 34, 9 ; Josué 1)." },
    { q: "Quel livre commence par « Vanité des vanités, tout est vanité » ?", options: ["Proverbes", "Job", "Ecclésiaste", "Lamentations"], answer: 2, why: "L'Ecclésiaste (Qohéleth) 1, 2." },
  ] },
];

// ---------- Vidéos (liens YouTube uniquement, pas d'hébergement en V1) ----------

export type Video = { id: string; title: string; channel: string; category: "Prédications" | "Enseignements" | "Témoignages"; sponsored?: boolean; minutes: number };
export const VIDEO_CATEGORIES = ["Prédications", "Enseignements", "Témoignages"] as const;

export const VIDEOS: Video[] = [
  { id: "O6A-KvUfZpc", title: "La gratitude précède le miracle", channel: "Église Momentum", category: "Prédications", sponsored: true, minutes: 42 },
  { id: "OvHx1J09KsU", title: "La fidélité : réaliser de grandes choses pour Dieu", channel: "Église Vases d'Honneur", category: "Prédications", minutes: 58 },
  { id: "2LpYaNYk2YU", title: "Le témoignage, la meilleure des prédications pour nos familles", channel: "Église Plénitude", category: "Prédications", minutes: 47 },
  { id: "oX4saY2CfWs", title: "La puissance cachée de la louange", channel: "EMCI TV", category: "Enseignements", minutes: 28 },
  { id: "MVV2sawUZXQ", title: "Comment exprimer les actions de grâce ?", channel: "EMCI TV", category: "Enseignements", minutes: 27 },
  { id: "v40yOP81l_c", title: "« Mon Dieu, mon Dieu, pourquoi m'as-tu abandonné ? »", channel: "EMCI TV", category: "Enseignements", minutes: 27 },
  { id: "nqdax3Puq34", title: "Ces femmes de la Bible qui ont servi Dieu sans mari", channel: "EMCI TV", category: "Enseignements", sponsored: true, minutes: 12 },
  { id: "MJlkeHlYaPw", title: "Jésus a rempli mon cœur de paix", channel: "Vie et Lumière", category: "Témoignages", minutes: 15 },
  { id: "3gkvJoOUNPI", title: "La puissance de la louange dans l'épreuve", channel: "EMCI TV", category: "Témoignages", minutes: 26 },
];

// ---------- Offres (réglables depuis l'admin en production) ----------

export const PREMIUM_PLANS = [
  { id: "m1", label: "1 mois", months: 1, price: 5000, note: "" },
  { id: "m3", label: "3 mois", months: 3, price: 12000, note: "4 000 FCFA par mois" },
  { id: "m12", label: "12 mois", months: 12, price: 42000, note: "3 500 FCFA par mois" },
];

/**
 * Mises en avant payantes. Un seul système pour tout ce qui peut être mis en avant : chaque contenu a son nom,
 * ses durées et ses prix. Ajouter un contenu (une boutique, un groupe…) = ajouter une entrée ici.
 * Prix réglables depuis l'admin en production.
 */
export type PromoPlan = { days: number; price: number };
export const PROMOTIONS = {
  profil: { name: "Boost de profil", plans: [{ days: 1, price: 1000 }, { days: 3, price: 2500 }, { days: 7, price: 5000 }, { days: 15, price: 9000 }] },
  priere: { name: "Intention mise en avant", plans: [{ days: 1, price: 500 }, { days: 3, price: 1200 }, { days: 7, price: 2500 }] },
  evenement: { name: "Événement à la une", plans: [{ days: 1, price: 1000 }, { days: 3, price: 2500 }, { days: 7, price: 5000 }] },
} satisfies Record<string, { name: string; plans: PromoPlan[] }>;
export type PromoTarget = keyof typeof PROMOTIONS;
export const BOOSTS: PromoPlan[] = PROMOTIONS.profil.plans;
export const FREE_LIKES_PER_DAY = 10;
/** CoeurUni Pro, l'offre des organisateurs (églises, associations, collectifs). Prix réglables depuis l'admin. */
export const PRO_PLANS = [
  { id: "pro1", label: "1 mois", months: 1, price: 15000, note: "" },
  { id: "pro12", label: "12 mois", months: 12, price: 150000, note: "12 500 FCFA par mois, 2 mois offerts" },
];
/** Événements qu'un organisateur sans Pro peut proposer chaque mois. */
export const FREE_EVENTS_PER_MONTH = 2;
/** Réduction Pro sur la mise à la une. */
export const PRO_FEATURE_DISCOUNT = 0.3;
/** Frais de service payés par l'acheteur sur chaque billet payant. Réglables depuis l'admin. */
export const SERVICE_FEE = { rate: 0.05, min: 100 };
/** Mise à la une d'un événement par son organisateur. */
export const FEATURE_PLANS: PromoPlan[] = PROMOTIONS.evenement.plans;
/** Messages vocaux de la messagerie : durée d'un message et nombre par jour, selon l'offre. Réglables depuis l'admin. */
export const VOICE_LIMITS = { free: { maxSec: 60, perDay: 5 }, premium: { maxSec: 180, perDay: 50 } };
/** Audios de démonstration, par identifiant de publication ou de prière. */
export const SEED_AUDIO: Record<string, string> = { p3: "/audio/enseignement-attente.m4a", pr2: "/audio/priere-entreprise.m4a" };
export const PRAYER_QUOTA = { ecrit: 3, audio: 2 };
/** Quota mensuel avec Premium : plus large, pas illimité (anti-spam, stockage des audios). Réglable depuis l'admin. */
export const PRAYER_QUOTA_PREMIUM = { ecrit: 10, audio: 5 };
/** Jours de Boost offerts au filleul quand il finalise son profil. Le parrain ne reçoit rien. */
export const REFERRAL_BOOST_DAYS = 3;

// Réponses automatiques simulées dans la messagerie
export const AUTO_REPLIES = [
  "Merci pour ton message, ça me touche 😊 Tu fréquentes quelle église ?",
  "Amen ! Et toi, qu'est-ce qui t'a fait venir sur CoeurUni ?",
  "Je me disais la même chose. Tu as grandi dans la foi ou tu l'as découverte plus tard ?",
  "Haha, bien vu. Tu es plutôt louange du matin ou prière du soir ?",
  "C'est beau ce que tu dis. Ma famille compte beaucoup pour moi aussi.",
  "Je dois filer à la répétition de la chorale, on reprend ce soir ? 🙏",
  "Oui, avec plaisir. On pourrait s'appeler ce week-end si tu veux.",
];

/** Réponses simulées entre amis : le ton reste celui de l'amitié, pas de la rencontre. */
export const FRIEND_REPLIES = [
  "Merci pour ton message, ça fait plaisir 😊 Comment va la famille ?",
  "Amen ! Tu viens au culte dimanche ?",
  "Je prie pour toi cette semaine. Dis-moi s'il y a une intention précise 🙏",
  "Haha, bien vu. On se retrouve après la répétition de la chorale ?",
  "Bonne idée. J'en parle au groupe de prière et je te redis.",
  "Je dois filer, on s'appelle ce soir ? Que Dieu te garde.",
];

export const SAMPLE_PHOTOS = ["/img/e/e21.jpg", "/img/e/e9.jpg", "/img/e/e1.jpg", "/img/e/e18.jpg", "/img/e/e20.jpg", "/img/s/bible_ouverte.jpg", "/img/e/e22.jpg", "/img/e/e15.jpg"];
