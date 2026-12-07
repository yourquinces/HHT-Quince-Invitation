// Ship Visit registration — see supabase/ship-visits.sql.
//
// Neither table is publicly readable: these rows hold minors' dates of birth
// and ID numbers. Everything here goes through a security-definer function.
// The form posts to the Netlify function so the Google Sheet mirror can happen
// server-side with a secret the browser never sees, and falls back to calling
// Supabase directly if that endpoint is unreachable — a sheet copy is a
// convenience, a lost registration is not.

import { SUPABASE_KEY, SUPABASE_URL } from "./supabase";

export interface ShipVisit {
  id: string;
  visit_date: string;
  visit_time: string | null;
  ship: string | null;
  capacity: number;
  booked: number;
  remaining: number;
  /** What the tour costs a head on this date. */
  price_per_person: number;
  /** Guests allowed with each quinceañera on this date (1–3). Missing = 3. */
  max_guests?: number;
}

export interface ShipVisitSubmission {
  visit_id: string;
  /** False when the quinceañera is already registered and this adds guests. */
  registering_quince?: boolean;
  /** Set when opened from her hub; lets her checklist tick this item. */
  invitation_slug?: string;
  quince_first: string;
  quince_last: string;
  quince_dob?: string;
  quince_email?: string;
  quince_id_type?: string;
  quince_id_number?: string;
  quince_id_expiration?: string;
  sail_date?: string;
  cell_phone?: string;
  guest1_first?: string;
  guest1_last?: string;
  guest1_dob?: string;
  guest1_email?: string;
  guest1_id_type?: string;
  guest1_id_number?: string;
  guest1_id_expiration?: string;
  guest2_first?: string;
  guest2_last?: string;
  guest2_dob?: string;
  guest2_email?: string;
  guest2_id_type?: string;
  guest2_id_number?: string;
  guest2_id_expiration?: string;
  guest3_first?: string;
  guest3_last?: string;
  guest3_dob?: string;
  guest3_email?: string;
  guest3_id_type?: string;
  guest3_id_number?: string;
  guest3_id_expiration?: string;
  agent?: string;
  notes?: string;
}

const headers = {
  apikey: SUPABASE_KEY,
  Authorization: `Bearer ${SUPABASE_KEY}`,
  "Content-Type": "application/json",
};

/** Upcoming visits with spots left. No personal data comes back. */
export async function fetchShipVisits(): Promise<ShipVisit[]> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/list_ship_visits`, {
    method: "POST",
    headers,
    body: "{}",
  });
  if (!res.ok) throw new Error(`Could not load ship visits (${res.status})`);
  return (await res.json()) as ShipVisit[];
}

export interface SubmitResult {
  ok: boolean;
  error?: string;
  remaining?: number;
  /** The new registration's id. Its first 8 characters are the code on the
   *  ship visit pass, the same way a Cozumel request shortens its own id. */
  id?: string;
}

export async function submitShipVisit(data: ShipVisitSubmission): Promise<SubmitResult> {
  // Preferred path: the Netlify function saves and mirrors to the sheet.
  try {
    const res = await fetch("/.netlify/functions/ship-visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) return (await res.json()) as SubmitResult;
    // A 4xx from the function means it reached Supabase and Supabase said no
    // (usually "that visit is full") — pass that through rather than retrying.
    if (res.status >= 400 && res.status < 500) {
      return (await res.json().catch(() => ({ ok: false, error: "Could not save that." }))) as SubmitResult;
    }
  } catch {
    /* function unreachable — fall through to Supabase directly */
  }

  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/submit_ship_visit`, {
    method: "POST",
    headers,
    body: JSON.stringify({ p_data: data }),
  });
  if (!res.ok) throw new Error(`Registration failed (${res.status})`);
  return (await res.json()) as SubmitResult;
}

/* ── Staff ─────────────────────────────────────────────────────────────────
   Same shared key as the other /staff pages, checked inside the function.
   ────────────────────────────────────────────────────────────────────────── */

export interface StaffShipVisit extends Omit<ShipVisit, "remaining"> {
  active: boolean;
  notes: string | null;
}

export interface ShipVisitRegistration {
  id: string;
  created_at: string;
  visit_id: string | null;
  quince_first: string | null;
  quince_last: string | null;
  quince_dob: string | null;
  quince_email: string | null;
  quince_id_type: string | null;
  quince_id_number: string | null;
  quince_id_expiration: string | null;
  sail_date: string | null;
  cell_phone: string | null;
  guest1_first: string | null;
  guest1_last: string | null;
  guest1_dob: string | null;
  guest1_email: string | null;
  guest1_id_type: string | null;
  guest1_id_number: string | null;
  guest1_id_expiration: string | null;
  guest2_first: string | null;
  guest2_last: string | null;
  guest2_dob: string | null;
  guest2_email: string | null;
  guest2_id_type: string | null;
  guest2_id_number: string | null;
  guest2_id_expiration: string | null;
  guest3_first: string | null;
  guest3_last: string | null;
  guest3_dob: string | null;
  guest3_email: string | null;
  guest3_id_type: string | null;
  guest3_id_number: string | null;
  guest3_id_expiration: string | null;
  agent: string | null;
  notes: string | null;
  party_size: number;
  /** False when she was registered separately and this row only adds guests. */
  registering_quince: boolean;
  /** Null means USA. Never asked on the form — staff set the exceptions. */
  quince_citizenship: string | null;
  guest1_citizenship: string | null;
  guest2_citizenship: string | null;
  guest3_citizenship: string | null;
  /** The quinceañera cabin this whole party bills to. Null until an agent
   *  confirms it in QRS — a party belongs to a cabin, not to a passenger, so
   *  a relative with no booking of her own is still charged here. */
  reservation_id: string | null;
  /** pending until an agent confirms payment. A rejected party is holding no
   *  place, which is why moving one needs no capacity check. */
  status: "pending" | "approved" | "rejected";
}

/** Which of the people on a registration a value belongs to. */
export type Who = "quince" | "guest1" | "guest2" | "guest3";

export interface StaffShipVisitData {
  visits: StaffShipVisit[];
  registrations: ShipVisitRegistration[];
}

export async function fetchShipVisitsStaff(key: string): Promise<StaffShipVisitData> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/list_ship_visit_registrations`, {
    method: "POST",
    headers,
    body: JSON.stringify({ p_key: key }),
  });
  if (!res.ok) throw new Error("not authorised");
  return (await res.json()) as StaffShipVisitData;
}

export async function saveShipVisit(
  key: string,
  v: {
    id?: string | null;
    visit_date: string;
    visit_time?: string;
    ship?: string;
    capacity: number;
    active: boolean;
    notes?: string;
    price_per_person: number;
    max_guests?: number;
  },
): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/save_ship_visit`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      p_key: key,
      p_id: v.id ?? null,
      p_visit_date: v.visit_date,
      p_visit_time: v.visit_time ?? null,
      p_ship: v.ship ?? null,
      p_capacity: v.capacity,
      p_active: v.active,
      p_notes: v.notes ?? null,
      p_price_per_person: v.price_per_person,
      p_max_guests: v.max_guests ?? null,
    }),
  });
  if (!res.ok) return { ok: false, error: `Save failed (${res.status})` };
  return (await res.json()) as { ok: boolean; error?: string };
}

/** Set one attendee's citizenship. Blank clears it back to the USA default. */
/**
 * Removes one person from a ship visit.
 *
 * The row is one party — quinceañera plus up to two guests — so this clears
 * that person's columns and re-counts, and the database deletes the row only
 * when the person removed was the last one on it. `party_deleted` says which
 * happened, because the caller has to drop the row from the roster rather
 * than just blanking a name.
 *
 * The cabin's ship visit charge re-posts itself: the charge trigger fires on
 * both the update and the delete.
 */
/** Party-level fields live on the row itself rather than on one person. */
export type WhoOrParty = Who | "party";

/**
 * Corrects one field on the roster.
 *
 * The database owns what is editable — a closed list of per-person and
 * party-level fields — so a typo in `field` comes back as a refusal rather
 * than reaching a column it should not. It also normalises (names up, emails
 * down) and returns the stored value, so the caller should display what comes
 * back instead of what was typed.
 */
export async function setShipVisitField(
  key: string,
  registrationId: string,
  who: WhoOrParty,
  field: string,
  value: string,
): Promise<{ ok: boolean; error?: string; value?: string | null }> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/set_ship_visit_field`, {
    method: "POST",
    headers,
    body: JSON.stringify({ p_key: key, p_id: registrationId, p_who: who, p_field: field, p_value: value }),
  });
  if (!res.ok) return { ok: false, error: `Save failed (${res.status})` };
  return (await res.json()) as { ok: boolean; error?: string; value?: string | null };
}

export async function deleteShipVisitPerson(
  key: string,
  registrationId: string,
  who: Who,
): Promise<{ ok: boolean; error?: string; name?: string | null; party_deleted?: boolean; party_size?: number }> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/delete_ship_visit_person`, {
    method: "POST",
    headers,
    body: JSON.stringify({ p_key: key, p_id: registrationId, p_who: who }),
  });
  if (!res.ok) return { ok: false, error: `Delete failed (${res.status})` };
  return (await res.json()) as {
    ok: boolean; error?: string; name?: string | null; party_deleted?: boolean; party_size?: number;
  };
}

export async function setShipVisitCitizenship(
  key: string,
  registrationId: string,
  who: Who,
  citizenship: string,
): Promise<{ ok: boolean; error?: string; citizenship?: string | null }> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/set_ship_visit_citizenship`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      p_key: key,
      p_id: registrationId,
      p_who: who,
      p_citizenship: citizenship,
    }),
  });
  if (!res.ok) return { ok: false, error: `Save failed (${res.status})` };
  return (await res.json()) as { ok: boolean; error?: string; citizenship?: string | null };
}

/**
 * Moves a whole booking to a different visit date.
 *
 * The row keeps its id, so the pass code, the cabin link and every person on
 * it survive the move — the alternative agents were driving to (remove
 * everybody, register them again) changed all three. The cabin re-bills
 * itself at the new date's price through the charge trigger.
 *
 * The database re-runs what a new registration on that date would face:
 * capacity, and one email address per adult. Both come back as a plain
 * sentence in `error` rather than a code, because an agent on the phone is
 * the one reading it.
 */
export async function moveShipVisitRegistration(
  key: string,
  registrationId: string,
  visitId: string,
): Promise<{ ok: boolean; error?: string; moved?: boolean; remaining?: number }> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/move_ship_visit_registration`, {
    method: "POST",
    headers,
    body: JSON.stringify({ p_key: key, p_id: registrationId, p_visit_id: visitId }),
  });
  if (!res.ok) return { ok: false, error: `Move failed (${res.status})` };
  return (await res.json()) as { ok: boolean; error?: string; moved?: boolean; remaining?: number };
}
