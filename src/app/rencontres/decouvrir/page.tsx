import { redirect } from "next/navigation";

/** Ancienne adresse de la grille Découverte : elle vit désormais dans l'onglet Rencontres, pour les abonnés. */
export default function Decouvrir() {
  redirect("/rencontres");
}
