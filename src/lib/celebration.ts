// What this invitation calls the celebration — invitations.celebration.
// Null/blank means "Quinceañera", which is every invitation but a few: the
// first exception was Jaidelyn Pertuz (Icon 7/24/2027), a Sweet 16.
//
// The page's wording is written for a quinceañera, so rather than duplicate
// every sentence, text passes through celebrate() on the way to the screen.
import { invitation } from "../data/invitation";

export const DEFAULT_CELEBRATION = "Quinceañera";

export function isDefaultCelebration(): boolean {
  return invitation.celebrationName === DEFAULT_CELEBRATION;
}

/** "Quinceañera Cruise" → "Sweet 16 Cruise". In Spanish, "la quinceañera"
 *  meaning the girl becomes "la festejada" (the guest of honour), because
 *  "la Sweet 16" is not something anyone says. */
export function celebrate(text: string): string {
  if (isDefaultCelebration()) return text;
  const c = invitation.celebrationName;
  return text
    .replace(/\bla quinceañera\b/g, "la festejada")
    .replace(/Quinceañera/g, c)
    .replace(/quinceañera/g, c);
}
