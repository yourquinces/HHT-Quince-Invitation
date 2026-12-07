// Ship-visit invitation email, generated from a visit date.
//
// This is emails/ship-visit-2026-12-19-gmail.html turned into a function, so
// staff can make the next one from /staff/ship-visits instead of asking for a
// hand-edited copy each time. The rules that file explains still hold:
//   • every style is inline (Gmail strips <style>),
//   • one column everywhere (the clipboard captures the desktop rendering, so
//     there are no media queries to rescue a side-by-side layout),
//   • the Spanish is written into the bottom of the email itself.
// The same HTML is used for "Copy for Gmail" and for the downloaded .html file.

export interface ShipVisitEmailOptions {
  visitDate: string;   // ISO yyyy-mm-dd
  visitTime: string;   // "10:00 AM"
  ship: string;        // full name, "Icon of the Seas"
  portName: string;    // "Port of Miami"
  portAddress: string; // "1015 North America Way, Miami, FL 33132"
  price: number;       // per person
  priceNote: string;   // "includes a snack" — blank to leave out
  rsvpDate: string;    // ISO yyyy-mm-dd
  maxAdults: number;   // adults who may come with each quinceañera
  heroImage: string;   // absolute URL
  formUrl: string;     // absolute URL of the registration form
}

export const PORTS: { name: string; address: string }[] = [
  { name: "Port of Miami", address: "1015 North America Way, Miami, FL 33132" },
  { name: "Port Everglades", address: "1850 Eller Dr, Fort Lauderdale, FL 33316" },
];

const SITE = "https://hht-quince-invitation.netlify.app";

export const HERO_IMAGES: { label: string; url: string }[] = [
  { label: "Icon of the Seas at dusk", url: `${SITE}/images/icon-dusk.jpg` },
  { label: "Allure of the Seas at dusk", url: `${SITE}/images/allure-dusk.jpg` },
  { label: "Icon of the Seas", url: `${SITE}/images/icon.jpg` },
  { label: "Allure of the Seas", url: `${SITE}/images/allure.jpg` },
  { label: "Odyssey of the Seas", url: `${SITE}/images/odyssey.jpg` },
];

export const DEFAULT_FORM_URL = `${SITE}/ship-visit`;

/** The staff page stores the ship as staff typed it ("ICON", "Allure"…). The
 *  email needs the real name, so a bare class name gets "of the Seas". */
export function fullShipName(raw: string | null | undefined): string {
  const s = (raw ?? "").trim();
  if (!s) return "";
  if (/of the seas/i.test(s)) return s.replace(/\b\w/g, (c) => c.toUpperCase()).replace(/ Of The /, " of the ");
  const word = s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  return `${word} of the Seas`;
}

/** Best guess at the port from the ship: Allure sails from Fort Lauderdale. */
export function guessPort(ship: string) {
  return /allure/i.test(ship) ? PORTS[1] : PORTS[0];
}

export function guessHero(ship: string) {
  if (/allure/i.test(ship)) return HERO_IMAGES[1].url;
  if (/odyssey/i.test(ship)) return HERO_IMAGES[4].url;
  return HERO_IMAGES[0].url;
}

/** A week and a half before the visit, on the same weekday as the old emails
 *  used (Thursday): far enough out to finish the manifest. */
export function defaultRsvp(visitIso: string): string {
  if (!visitIso) return "";
  const d = new Date(`${visitIso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 9);
  return d.toISOString().slice(0, 10);
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function at(iso: string) {
  return new Date(`${iso}T12:00:00Z`);
}
/** "Saturday, December 19, 2026" */
function longEn(iso: string) {
  return at(iso).toLocaleDateString("en-US", { timeZone: "UTC", weekday: "long", month: "long", day: "numeric", year: "numeric" });
}
/** "Saturday, December 19" */
function shortEn(iso: string) {
  return at(iso).toLocaleDateString("en-US", { timeZone: "UTC", weekday: "long", month: "long", day: "numeric" });
}
/** "DEC 19" */
function kickerEn(iso: string) {
  return at(iso).toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric" }).toUpperCase();
}
/** "sábado 19 de diciembre de 2026" */
function longEs(iso: string) {
  return at(iso)
    .toLocaleDateString("es-ES", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" })
    .replace(",", "");
}
function money(n: number) {
  return Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`;
}
/** "Port of Miami" → "Puerto de Miami"; other names are proper nouns. */
function portEs(name: string) {
  return name.replace(/^Port of /i, "Puerto de ");
}

export function filenameFor(o: Pick<ShipVisitEmailOptions, "visitDate">) {
  return `ship-visit-${o.visitDate || "email"}.html`;
}

export function buildShipVisitEmail(o: ShipVisitEmailOptions): string {
  const ship = esc(o.ship || "the ship");
  const shipShort = esc((o.ship || "the ship").replace(/ of the Seas$/i, ""));
  const time = esc(o.visitTime || "");
  const port = esc(o.portName);
  const addr = esc(o.portAddress);
  const form = esc(o.formUrl || DEFAULT_FORM_URL);
  const formShown = esc((o.formUrl || DEFAULT_FORM_URL).replace(/^https?:\/\//, ""));
  const hero = esc(o.heroImage);
  const dateLong = o.visitDate ? longEn(o.visitDate) : "";
  const dateShort = o.visitDate ? shortEn(o.visitDate) : "";
  const kicker = o.visitDate ? kickerEn(o.visitDate) : "";
  const dateEs = o.visitDate ? longEs(o.visitDate) : "";
  const rsvpLong = o.rsvpDate ? longEn(o.rsvpDate) : "";
  const rsvpShort = o.rsvpDate ? shortEn(o.rsvpDate) : "";
  const rsvpEs = o.rsvpDate ? longEs(o.rsvpDate) : "";
  const price = money(o.price);
  const note = o.priceNote.trim();
  const noteEn = note ? ` (${esc(note)})` : "";
  const noteEs = /snack/i.test(note) ? " (incluye un snack)" : note ? ` (${esc(note)})` : "";
  const adults = Math.max(1, Math.floor(o.maxAdults || 1));
  const adultsEn = adults === 1 ? "1 adult" : `${adults} adults`;
  const adultsEs = adults === 1 ? "1 adulto" : `${adults} adultos`;
  const preheader = `Walk aboard ${ship} on ${dateShort}${rsvpShort ? ` &mdash; RSVP by ${rsvpShort}` : ""}.`;
  const rsvpLineEn = rsvpLong ? ` &mdash; RSVP by ${rsvpLong}` : "";
  const button = (label: string, pad = "15px 34px", size = 14) =>
    `<td align="center" bgcolor="#DB3EB1" style="background-color:#DB3EB1;border-radius:30px;">
            <a href="${form}" style="display:inline-block;padding:${pad};font-family:Arial,Helvetica,sans-serif;font-size:${size}px;font-weight:bold;letter-spacing:1.5px;color:#FFFFFF;text-decoration:none;">${label}</a>
          </td>`;
  const detail = (label: string, value: string, top = 14) =>
    `<tr><td style="padding:${top}px 22px 0;font-family:Arial,Helvetica,sans-serif;">
            <div style="font-size:10px;letter-spacing:2px;color:#C6A15B;font-weight:bold;">${label}</div>
            <div style="font-size:15px;line-height:1.5;color:#FFFFFF;padding-top:4px;">${value}</div>
          </td></tr>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ship visit ${esc(kicker)} &mdash; ${ship}</title>
</head>
<body style="margin:0;padding:0;">

<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#F5F1E9;font-size:1px;line-height:1px;">${preheader}</div>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F5F1E9" style="background-color:#F5F1E9;">
  <tr><td align="center" style="padding:20px 8px;">

    <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background-color:#FFFFFF;border-radius:14px;">

      <tr><td align="center" bgcolor="#FBE3F4" style="background-color:#FBE3F4;padding:28px 24px 12px;border-radius:14px 14px 0 0;">
        <img src="https://storage.googleapis.com/msgsndr/VtXUMmGN3Qi260UmxcBq/media/68b8d29b7e910cc2268f7f7d.png" width="120" alt="Happy Holidays Travel" style="width:120px;max-width:120px;border:0;display:block;">
      </td></tr>

      <tr><td align="center" bgcolor="#FBE3F4" style="background-color:#FBE3F4;padding:6px 24px 22px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr>
          <td align="center" bgcolor="#DB3EB1" style="background-color:#DB3EB1;border-radius:30px;">
            <div style="font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:2.5px;color:#FFFFFF;font-weight:bold;padding:9px 22px;">&#10024; YOU'RE INVITED &#10024;</div>
          </td>
        </tr></table>
        <div style="font-family:Georgia,'Times New Roman',serif;font-size:32px;line-height:1.18;color:#16233F;padding-top:16px;">The Quinceañera Cruise<br><span style="color:#DB3EB1;">Experience Starts Here!</span></div>
        <div style="font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:1.6px;color:#1479A6;font-weight:bold;padding-top:14px;">${esc(kicker)} &nbsp;&bull;&nbsp; ${ship.toUpperCase()}</div>
        <div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.7;color:#4a4a4a;padding-top:14px;">An exclusive ship visit aboard ${ship} &mdash; where the girls in your group meet for the first time, take their first pictures together, and step aboard the ship they will be celebrating on.</div>
      </td></tr>

      <tr><td align="center" bgcolor="#FBE3F4" style="background-color:#FBE3F4;padding:0 24px 24px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr>
          <td align="center" bgcolor="#FFFFFF" style="background-color:#FFFFFF;border-radius:30px;border:2px solid #DB3EB1;">
            <div style="padding:11px 26px;font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:bold;letter-spacing:1px;color:#A81F84;">&#9660; INFORMACIÓN EN ESPAÑOL AL FINAL &#9660;</div>
          </td>
        </tr></table>
      </td></tr>

      <tr><td style="padding:0;">
        <img src="${hero}" width="600" alt="${ship}" style="width:100%;max-width:600px;height:auto;border:0;display:block;">
      </td></tr>

      <tr><td align="center" style="padding:24px 24px 6px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
          ${button("RESERVE YOUR SPOT")}
        </tr></table>
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin-top:14px;"><tr>
          <td align="center" bgcolor="#FDF4F9" style="background-color:#FDF4F9;border-radius:20px;">
            <div style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#A81F84;font-weight:bold;padding:9px 18px;">&#9203; Space is very limited${rsvpLineEn}</div>
          </td>
        </tr></table>
      </td></tr>

      <tr><td style="padding:24px 24px 4px;font-family:Arial,Helvetica,sans-serif;">
        <div style="font-family:Georgia,'Times New Roman',serif;font-size:18px;color:#16233F;">Dear Quinceañeras &amp; Parents,</div>
        <div style="font-size:15px;line-height:1.7;color:#4a4a4a;padding-top:12px;">Our next official Quinceañera Cruise event is here, and we are so excited to bring everyone together.</div>
        <div style="font-size:15px;line-height:1.7;color:#4a4a4a;padding-top:12px;">This is more than just a ship visit. This is the beginning of your Quinceañera Cruise journey.</div>
        <div style="font-size:15px;line-height:1.7;color:#4a4a4a;padding-top:12px;">For many of the girls, this will be the first time meeting some of the other quinceañeras in their group. You will get to spend time together, take your first group pictures, explore the incredible ${ship}, and start getting to know the girls you will be sharing this unforgettable experience with.</div>
        <div style="font-size:15px;line-height:1.7;color:#16233F;padding-top:12px;font-weight:bold;">The cruise may still be months away, but the Quinceañera Cruise experience starts now.</div>
        <div style="font-size:15px;line-height:1.7;color:#4a4a4a;padding-top:12px;">We strongly encourage every quinceañera to attend. These pre-cruise events are part of what makes the experience so special, and they help create the friendships, excitement and memories that build all the way up to sailing day.</div>
      </td></tr>

      <tr><td style="padding:24px 24px 6px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#16233F" style="background-color:#16233F;border-radius:12px;">
          <tr><td style="padding:22px 22px 8px;font-family:Arial,Helvetica,sans-serif;">
            <div style="font-size:11px;letter-spacing:2.5px;color:#C6A15B;font-weight:bold;">EXCLUSIVE SHIP VISIT</div>
            <div style="font-family:Georgia,'Times New Roman',serif;font-size:24px;color:#FFFFFF;padding-top:8px;">${ship}</div>
          </td></tr>
          ${detail("LOCATION", `${port}<br>${addr}`, 10)}
          ${detail("DATE", dateLong)}
          ${time ? detail("TIME", time) : ""}
          ${detail("COST", `${price} per person${noteEn}`)}
          <tr><td style="padding:18px 22px 22px;font-family:Arial,Helvetica,sans-serif;">
            <div style="font-size:14px;line-height:1.7;color:#D8DEE8;">You will have the opportunity to walk aboard ${ship}, explore some of its incredible spaces, see where many of your Quinceañera Cruise memories will happen, and picture yourself celebrating onboard with your group. And of course &mdash; come ready for pictures.</div>
          </td></tr>
        </table>
      </td></tr>

      <tr><td style="padding:24px 24px 6px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#FDF4F9" style="background-color:#FDF4F9;border-radius:12px;">
          <tr><td style="padding:22px;font-family:Arial,Helvetica,sans-serif;">
            <div style="font-family:Georgia,'Times New Roman',serif;font-size:19px;color:#16233F;">Important Information</div>
            <div style="font-size:15px;line-height:1.7;color:#4a4a4a;padding-top:10px;">Due to limited space, each quinceañera may be accompanied by <strong style="color:#16233F;">up to ${adultsEn}</strong>.</div>
            <div style="font-size:14px;line-height:1.9;color:#4a4a4a;padding-top:12px;">
              &bull;&nbsp; Everyone must present a valid photo ID to board.<br>
              &bull;&nbsp; Adults: driver's license or government-issued photo ID.<br>
              &bull;&nbsp; Quinceañeras: school ID or government-issued photo ID.<br>
              &bull;&nbsp; <strong style="color:#B03A78;">No one will be allowed to board without proper photo identification.</strong><br>
              &bull;&nbsp; Each guest must provide a unique email address.
            </div>
          </td></tr>
        </table>
      </td></tr>

      <tr><td style="padding:24px 24px 6px;font-family:Arial,Helvetica,sans-serif;">
        <div style="font-family:Georgia,'Times New Roman',serif;font-size:19px;color:#16233F;">Reserve Your Spot</div>
        <div style="font-size:15px;line-height:1.7;color:#4a4a4a;padding-top:10px;">${rsvpLong ? `RSVP by <strong style="color:#16233F;">${rsvpLong}</strong>. ` : ""}To reserve, complete the form &mdash; you will need the following for <em>each</em> guest:</div>
        <div style="font-size:14px;line-height:1.9;color:#4a4a4a;padding-top:10px;">
          &bull;&nbsp; Legal name, exactly as it appears on the photo ID they will bring<br>
          &bull;&nbsp; Date of birth<br>
          &bull;&nbsp; Photo ID number<br>
          &bull;&nbsp; An individual email address &mdash; no two guests may share one
        </div>
        <div style="font-size:15px;line-height:1.7;color:#4a4a4a;padding-top:12px;">Payment is required at the time of RSVP &mdash; the form takes you straight to it once your details are saved. <strong style="color:#B03A78;">Your spot is not held until payment is made.</strong></div>
      </td></tr>

      <tr><td align="center" style="padding:20px 24px 6px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
          ${button("RESERVE YOUR SPOT HERE")}
        </tr></table>
        <div style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#8a8a8a;padding-top:12px;">Space is very limited, so please reserve as soon as possible.</div>
      </td></tr>

      <tr><td align="center" style="padding:26px 24px 8px;font-family:Arial,Helvetica,sans-serif;">
        <div style="font-size:15px;line-height:1.7;color:#4a4a4a;">We cannot wait to see everyone together for the first time and officially begin this incredible adventure.</div>
        <div style="font-family:Georgia,'Times New Roman',serif;font-size:19px;line-height:1.45;color:#16233F;padding-top:14px;">Meet your group. Take your first pictures.<br>Step aboard ${shipShort}. And let the countdown begin.</div>
        <div style="font-size:12px;letter-spacing:2px;color:#C6A15B;font-weight:bold;padding-top:18px;">HAPPY HOLIDAYS TRAVEL STAFF</div>
      </td></tr>

      <tr><td style="padding:22px 24px 6px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#FBE3F4" style="background-color:#FBE3F4;border-radius:12px;">
          <tr><td style="padding:22px;font-family:Arial,Helvetica,sans-serif;">
            <div style="font-size:11px;letter-spacing:2.5px;color:#A81F84;font-weight:bold;">EN ESPAÑOL</div>
            <div style="font-family:Georgia,'Times New Roman',serif;font-size:21px;color:#16233F;padding-top:8px;">Visita exclusiva al ${ship}</div>
            <div style="font-size:15px;line-height:1.7;color:#4a4a4a;padding-top:12px;">Queridas quinceañeras y padres: les invitamos a nuestro próximo evento del Crucero de Quinceañeras, una visita exclusiva a bordo del ${ship}. Es la oportunidad de conocer a las otras quinceañeras de su grupo, tomarse sus primeras fotos juntas y conocer el barco donde celebrarán.</div>
            <div style="font-size:14px;line-height:1.9;color:#4a4a4a;padding-top:12px;">
              &bull;&nbsp; <strong style="color:#16233F;">Fecha:</strong> ${dateEs}<br>
              ${time ? `&bull;&nbsp; <strong style="color:#16233F;">Hora:</strong> ${time}<br>` : ""}
              &bull;&nbsp; <strong style="color:#16233F;">Lugar:</strong> ${esc(portEs(o.portName))}, ${addr}<br>
              &bull;&nbsp; <strong style="color:#16233F;">Costo:</strong> ${price} por persona${noteEs}<br>
              &bull;&nbsp; Cada quinceañera puede venir acompañada de <strong style="color:#16233F;">hasta ${adultsEs}</strong>.<br>
              &bull;&nbsp; Todos deben presentar una identificación válida con foto. <strong style="color:#B03A78;">Nadie podrá abordar sin identificación.</strong><br>
              &bull;&nbsp; Cada invitado necesita su propio correo electrónico.
            </div>
            <div style="font-size:15px;line-height:1.7;color:#4a4a4a;padding-top:12px;">${rsvpEs ? `Confirme antes del <strong style="color:#16233F;">${rsvpEs}</strong>. ` : ""}El pago se realiza al registrarse &mdash; <strong style="color:#B03A78;">su lugar no queda reservado hasta que se complete el pago.</strong> El espacio es muy limitado.</div>
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:18px;"><tr>
              ${button("RESERVE SU LUGAR AQUÍ", "13px 30px", 13)}
            </tr></table>
          </td></tr>
        </table>
      </td></tr>

      <tr><td align="center" style="padding:18px 24px 26px;font-family:Arial,Helvetica,sans-serif;">
        <div style="font-size:12px;line-height:1.7;color:#8a8a8a;border-top:1px solid #EDE7DB;padding-top:16px;">
          Sharing with family? This is the link to register:<br>
          <a href="${form}" style="color:#16233F;font-weight:bold;">${formShown}</a>
        </div>
      </td></tr>

    </table>

    <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">
      <tr><td align="center" style="padding:18px 24px 28px;font-family:Arial,Helvetica,sans-serif;">
        <div style="font-size:12px;line-height:1.7;color:#8a8a8a;">
          Happy Holidays Travel &middot; 8160 Coral Way, Miami, Florida 33155<br>
          305-267-4004 &middot; <a href="https://hhtcruises.com" style="color:#8a8a8a;">hhtcruises.com</a>
        </div>
        <div style="font-size:11px;line-height:1.7;color:#a8a8a8;padding-top:10px;">
          You are receiving this because your family is booked on a Happy Holidays Travel quinceañera cruise.<br>
          If you would rather not get these, just reply and let us know.
        </div>
      </td></tr>
    </table>

  </td></tr>
</table>

</body>
</html>
`;
}
