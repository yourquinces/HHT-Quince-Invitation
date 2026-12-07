// "✉ Invitation email" on /staff/ship-visits — builds the ship-visit email for
// one visit date, prefilled from that date, with a live preview, a Copy for
// Gmail button and a Download .html button. See src/lib/shipVisitEmail.ts.
import { useMemo, useState } from "react";
import type { StaffShipVisit } from "../lib/shipVisits";
import {
  buildShipVisitEmail, defaultRsvp, DEFAULT_FORM_URL, filenameFor, fullShipName,
  guessHero, guessPort, HERO_IMAGES, PORTS,
} from "../lib/shipVisitEmail";

const input = "w-full rounded-lg border border-blush-200 px-3 py-2 text-sm focus:border-royal-400 focus:outline-none";
const label = "block text-xs font-semibold uppercase tracking-wide text-slate-500";

export default function ShipVisitEmailBuilder({ visit, onClose }: { visit: StaffShipVisit; onClose: () => void }) {
  const ship0 = fullShipName(visit.ship) || "Icon of the Seas";
  const port0 = guessPort(ship0);
  const [f, setF] = useState({
    visitDate: visit.visit_date,
    visitTime: visit.visit_time || "10:00 AM",
    ship: ship0,
    portName: port0.name,
    portAddress: port0.address,
    price: String(visit.price_per_person ?? 20),
    priceNote: "includes a snack",
    rsvpDate: defaultRsvp(visit.visit_date),
    maxAdults: String(visit.max_guests ?? 2),
    heroImage: guessHero(ship0),
    formUrl: DEFAULT_FORM_URL,
  });
  const [msg, setMsg] = useState("");
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });

  const html = useMemo(() => buildShipVisitEmail({
    ...f, price: Number(f.price) || 0, maxAdults: Number(f.maxAdults) || 1,
  }), [f]);

  function flash(t: string) { setMsg(t); window.setTimeout(() => setMsg(""), 4000); }

  /* Copies the RENDERED email (text/html), which is what Gmail's compose box
     needs — pasting the file's source would paste code. */
  async function copyForGmail() {
    try {
      await navigator.clipboard.write([new ClipboardItem({
        "text/html": new Blob([html], { type: "text/html" }),
        "text/plain": new Blob([html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ")], { type: "text/plain" }),
      })]);
      flash("Copied — paste it into a new Gmail message (⌘V).");
    } catch {
      flash("This browser blocked copying. Use Download, open the file, then ⌘A ⌘C.");
    }
  }

  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    a.download = filenameFor(f);
    a.click();
    URL.revokeObjectURL(a.href);
    flash(`Downloaded ${filenameFor(f)}`);
  }

  function choosePort(name: string) {
    const p = PORTS.find((x) => x.name === name);
    setF({ ...f, portName: p ? p.name : f.portName, portAddress: p ? p.address : f.portAddress });
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 px-3 py-6" onClick={onClose}>
      <div className="mx-auto max-w-6xl rounded-2xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl text-royal-900">Invitation email</h2>
          <div className="flex flex-wrap items-center gap-2">
            {msg && <span className="text-sm font-semibold text-emerald-700">{msg}</span>}
            <button onClick={copyForGmail}
                    className="rounded-full bg-rosa-500 px-4 py-2 text-sm font-semibold text-white hover:bg-rosa-600">
              📋 Copy for Gmail
            </button>
            <button onClick={download}
                    className="rounded-full border border-blush-200 px-4 py-2 text-sm font-semibold text-royal-700 hover:border-royal-400">
              ⬇ Download .html
            </button>
            <button onClick={onClose}
                    className="rounded-full px-3 py-2 text-sm font-semibold text-slate-500 hover:text-slate-800">
              Close
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-5 lg:grid-cols-[320px_1fr]">
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div><span className={label}>Visit date</span>
                <input type="date" className={input} value={f.visitDate} onChange={set("visitDate")} /></div>
              <div><span className={label}>Time</span>
                <input className={input} value={f.visitTime} onChange={set("visitTime")} /></div>
            </div>
            <div><span className={label}>Ship</span>
              <input className={input} value={f.ship} onChange={set("ship")} /></div>
            <div><span className={label}>RSVP by</span>
              <input type="date" className={input} value={f.rsvpDate} onChange={set("rsvpDate")} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><span className={label}>Price / person</span>
                <input type="number" min="0" className={input} value={f.price} onChange={set("price")} /></div>
              <div><span className={label}>Adults per quince</span>
                <input type="number" min="1" max="6" className={input} value={f.maxAdults} onChange={set("maxAdults")} /></div>
            </div>
            <div><span className={label}>Price note</span>
              <input className={input} placeholder="(blank = none)" value={f.priceNote} onChange={set("priceNote")} /></div>
            <div><span className={label}>Port</span>
              <select className={input} value={PORTS.some((p) => p.name === f.portName) ? f.portName : ""}
                      onChange={(e) => choosePort(e.target.value)}>
                {PORTS.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}
                <option value="">Other (type below)</option>
              </select></div>
            <div><span className={label}>Port name</span>
              <input className={input} value={f.portName} onChange={set("portName")} /></div>
            <div><span className={label}>Address</span>
              <input className={input} value={f.portAddress} onChange={set("portAddress")} /></div>
            <div><span className={label}>Photo</span>
              <select className={input} value={HERO_IMAGES.some((h) => h.url === f.heroImage) ? f.heroImage : ""}
                      onChange={(e) => e.target.value && setF({ ...f, heroImage: e.target.value })}>
                {HERO_IMAGES.map((h) => <option key={h.url} value={h.url}>{h.label}</option>)}
                <option value="">Other (paste a link below)</option>
              </select>
              <input className={`${input} mt-2`} value={f.heroImage} onChange={set("heroImage")} /></div>
            <div><span className={label}>Registration link</span>
              <input className={input} value={f.formUrl} onChange={set("formUrl")} /></div>
            <p className="text-xs leading-relaxed text-slate-500">
              Changes here only affect this email, not the visit itself. Gmail adds the sent date
              automatically. Paste into Gmail with ⌘V and the layout comes through intact.
            </p>
          </div>

          <iframe title="Email preview" srcDoc={html}
                  className="h-[75vh] w-full rounded-xl border border-blush-200 bg-[#F5F1E9]" />
        </div>
      </div>
    </div>
  );
}
