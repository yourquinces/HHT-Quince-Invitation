// TypeScript types for the invitation configuration.
// Edit values in src/data/invitation.ts — not this file.

export interface ExperienceItem {
  /** Set to false to hide this card without deleting it. */
  enabled: boolean;
  /** Icon name — see src/components/Icon.tsx for the available names. */
  icon: string;
  title: string;
  description?: string;
}

export interface PricingLink {
  /** Button label, e.g. "Two Guests Per Cabin". */
  label: string;
  /** Leave "" to hide the button. */
  url: string;
}

export interface PricingSheetTab {
  /** Tab button label on the pricing page, e.g. "Two Guests". */
  label: string;
  /** Guests per cabin as a string ("2") — used by ?guests= links. */
  guests: string;
  /** The gid of this tab in the published Google Sheet. */
  gid: string;
}

/** Which product family a sailing belongs to. Mediterranean sailings get
 *  their own featured treatment on /quince-cruises instead of sitting in
 *  the Caribbean picker. */
export type SailingRegion = "Caribbean" | "Mediterranean";

export interface PricingSailing {
  /** ISO sail date, e.g. "2027-07-17" — matches the QRS sail_date. */
  id: string;
  /** Human dates shown to guests, e.g. "July 17–24, 2027". */
  label: string;
  ship: string;
  nights: number;
  itineraryName: string;
  departurePort: string;
  destinations: string[];
  /** The long id after /d/e/ in this sailing's published sheet URL. */
  publishedId: string;
  tabs: PricingSheetTab[];
  /** Link to the sheet itself, shown if the live fetch fails. */
  backupUrl: string;
  /** WhatsApp group for the families on THIS sailing — each date has its own.
   *  Surfaced on every hub whose sail date matches. */
  whatsappUrl?: string;
  /** Groups the sailing on the marketing page. Defaults to Caribbean. */
  region?: SailingRegion;
  /** Set false to pull a sailing off /quince-cruises without deleting it.
   *  Invitation links (/pricing?sailing=…) keep working either way, so a
   *  family already booked on it never loses their pricing page. */
  active?: boolean;
}

export interface InvitationConfig {
  quinceanera: {
    fullName: string;
    preferredName: string;
  };
  /** What the celebration is called: "Quinceañera" unless the family asked
   *  otherwise (invitations.celebration, e.g. "Sweet 16"). See lib/celebration. */
  celebrationName: string;
  /** Group name used by HHT to identify this booking group. */
  groupName: string;

  hero: {
    /** Path (in /public) or full URL of the main invitation image. */
    image: string;
    imageAlt: string;
    /** CSS object-position, e.g. "center", "center top", "50% 30%". */
    imagePosition: string;
  };

  cruise: {
    line: string;
    ship: string;
    /** Human-readable dates shown on the page, e.g. "July 17–24, 2027". */
    sailingDates: string;
    nights: number;
    itineraryName: string;
    departurePort: string;
    destinations: string[];
    /** Smaller ship photo shown in the cruise-details section. */
    shipImage: string;
    shipImageAlt: string;
  };

  invitationMessage: string;
  /** Optional sign-off under the message, e.g. "With love, the Martinez family". */
  invitationSignature: string;

  celebration: {
    heading: string;
    description: string;
  };

  experiences: ExperienceItem[];
  /** Compliance note displayed under the experience cards. */
  openBarNote: string;

  pricing: {
    /** e.g. "$1,150" — leave "" to hide the starting-price line. */
    startingPricePerPerson: string;
    /** Leave any URL "" to hide that button. */
    fullPricingUrl: string;
    occupancyLinks: PricingLink[];
  };

  /** Live pricing page (/pricing) — pulls rates from published Google Sheets. */
  pricingSheet: {
    /** One entry per group sailing, each with its own published workbook. */
    sailings: PricingSailing[];
    /** Sailing shown when a link doesn't specify one (?sailing=...). */
    defaultSailingId: string;
  };

  /** Fallback WhatsApp group, used only when a girl's sail date has no group
   *  of its own in sailings.ts. "" means the hub tells her to ask her agent. */
  whatsappGroupUrl: string;
  /** Existing HHT reservation form — buttons across the page use this. */
  reservationFormUrl: string;
  /** Existing HHT deposit-payment link. */
  depositPaymentUrl: string;

  deposit: {
    /** e.g. "$100". */
    amount: string;
    policy: string;
  };

  registry: {
    /** Set to false to hide the gift-registry section entirely. */
    enabled: boolean;
    url: string;
    /** Leave "" to auto-generate "[Name]’s Gift Registry". */
    heading: string;
    description: string;
    buttonLabel: string;
  };

  agent: {
    name: string;
    /** Digits for the tel: link, e.g. "13052674004". */
    phoneDial: string;
    /** Pretty phone display, e.g. "(305) 267-4004". */
    phoneDisplay: string;
    whatsappUrl: string;
    email: string;
    /** Optional photo path in /public — leave "" for none. */
    photo: string;
  };

  office: {
    name: string;
    addressLine1: string;
    addressLine2: string;
    phoneDisplay: string;
    phoneDial: string;
    website: string;
    websiteUrl: string;
  };

  leadForm: {
    enabled: boolean;
    heading: string;
    description: string;
    /** Must match the hidden form name in index.html. */
    formName: string;
    /** "{name}" is replaced with the quinceañera’s preferred name. */
    successMessage: string;
  };

  social: {
    /** Also update index.html <meta> tags — see README → Social sharing. */
    title: string;
    description: string;
    image: string;
  };
}
