import qrcode from "qrcode-generator";

/** Matrice du QR code d'un billet : true = module sombre. */
export function qrMatrix(code: string): boolean[][] {
  const qr = qrcode(0, "M");
  qr.addData(`CoeurUni billet ${code}`);
  qr.make();
  const n = qr.getModuleCount();
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => qr.isDark(r, c)));
}

/** Une place = un code : la référence d'achat suivie du numéro de la place. */
export const seatCode = (code: string, index: number, qty: number) => (qty > 1 ? `${code}-${index + 1}` : code);

export type TicketCard = { category: string; title: string; when: string; where: string; holder: string; tier?: string; index: number; qty: number; code: string };

/** Dessine un billet en image, pour l'envoyer à la personne qui utilisera la place. */
export function ticketImage(t: TicketCard): Promise<Blob | null> {
  const W = 720, H = 1120, P = 56;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const family = getComputedStyle(document.body).fontFamily || "sans-serif";
  const font = (px: number, weight = 500) => { g.font = `${weight} ${px}px ${family}`; };
  const lines = (text: string, max: number, limit: number) => {
    const out: string[] = [];
    let cur = "";
    for (const w of text.split(" ")) {
      if (g.measureText(cur ? `${cur} ${w}` : w).width <= max) cur = cur ? `${cur} ${w}` : w;
      else { out.push(cur); cur = w; }
    }
    if (cur) out.push(cur);
    if (out.length > limit) { out.length = limit; out[limit - 1] = `${out[limit - 1].replace(/.{2}$/, "")}…`; }
    return out;
  };

  g.fillStyle = "#f4effc";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#8055c7";
  g.fillRect(0, 0, W, 400);
  g.fillStyle = "#ffffff";
  g.textBaseline = "top";
  font(26, 600);
  g.fillText("CoeurUni", P, 48);
  g.globalAlpha = 0.8;
  font(26, 500);
  g.fillText(t.category, P, 112);
  g.globalAlpha = 1;
  font(46, 700);
  let y = 152;
  for (const l of lines(t.title, W - P * 2, 2)) { g.fillText(l, P, y); y += 56; }
  font(28, 500);
  y += 18;
  g.fillText(t.when, P, y);
  for (const l of lines(t.where, W - P * 2, 1)) { y += 40; g.fillText(l, P, y); }

  // Perforation entre l'en-tête et le code.
  g.fillStyle = "#f4effc";
  for (const x of [0, W]) { g.beginPath(); g.arc(x, 400, 26, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = "#ffffff";
  g.setLineDash([14, 12]);
  g.lineWidth = 3;
  g.beginPath(); g.moveTo(40, 400); g.lineTo(W - 40, 400); g.stroke();

  const m = qrMatrix(t.code), cell = Math.floor(380 / (m.length + 4)), size = cell * (m.length + 4), x0 = Math.round((W - size) / 2), y0 = 456 + Math.round((380 - size) / 2);
  g.fillStyle = "#ffffff";
  g.beginPath(); g.roundRect(x0 - 16, y0 - 16, size + 32, size + 32, 32); g.fill();
  g.fillStyle = "#281746";
  m.forEach((row, r) => row.forEach((on, col) => { if (on) g.fillRect(x0 + (col + 2) * cell, y0 + (r + 2) * cell, cell, cell); }));

  g.textAlign = "center";
  g.fillStyle = "#281746";
  font(44, 700);
  g.fillText(t.code, W / 2, 890);
  font(28, 600);
  g.fillText([t.tier, t.qty > 1 ? `billet ${t.index + 1} sur ${t.qty}` : ""].filter(Boolean).join(", ") || "Entrée libre", W / 2, 956);
  g.fillStyle = "#6b6480";
  font(25, 500);
  g.fillText(`Réservé par ${t.holder}`, W / 2, 1004);
  g.fillText("À présenter à l'entrée. Valable pour une personne.", W / 2, 1044);
  return new Promise((resolve) => c.toBlob(resolve, "image/png"));
}
