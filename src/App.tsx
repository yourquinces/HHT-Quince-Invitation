import { useEffect, useState } from "react";
import { invitation } from "./data/invitation";
import { spanishMessages } from "./data/spanishMessages";
import { inviteLang, say } from "./lib/inviteLang";
import {
  applyInvitationRow,
  editSlugFromPath,
  fetchInvitationRow,
  liveSlugFromPath,
  friendsSlugFromPath,
  groupCodeFromPath,
  guestsSlugFromPath,
  groupCruiseSlugFromPath,
  hubSlugFromPath,
  registerSlugFromPath,
} from "./lib/liveInvitation";
import FamilyEditPage from "./components/FamilyEditPage";
import FriendInvitePage from "./components/FriendInvitePage";
import GroupCruisePage from "./components/GroupCruisePage";
import GuestListPage from "./components/GuestListPage";
import ShipVisitFormPage from "./components/ShipVisitFormPage";
import ShipVisitInvitePage from "./components/ShipVisitInvitePage";
import ShipVisitAllureInvitePage from "./components/ShipVisitAllureInvitePage";
import ShipVisitsStaffPage from "./components/ShipVisitsStaffPage";
import QuinceHubPage from "./components/QuinceHubPage";
import QuinceRegistrationPage from "./components/QuinceRegistrationPage";
import RegistrationsStaffPage from "./components/RegistrationsStaffPage";
import HubsStaffPage from "./components/HubsStaffPage";
import PricingPage from "./components/PricingPage";
import QuinceCruisesPage from "./components/QuinceCruisesPage";
import CelebrationInvitePage from "./components/CelebrationInvitePage";
import GroupInvitePage from "./components/GroupInvitePage";
import Header from "./components/Header";
import Hero from "./components/Hero";
import PersonalMessage from "./components/PersonalMessage";
import CruiseDetails from "./components/CruiseDetails";
import CelebrationSection from "./components/CelebrationSection";
import IncludedExperience from "./components/IncludedExperience";
import PricingSection from "./components/PricingSection";
import GuestInterestForm from "./components/GuestInterestForm";
import ReservationSection from "./components/ReservationSection";
import DepositNotice from "./components/DepositNotice";
import RegistrySection from "./components/RegistrySection";
import ContactSection from "./components/ContactSection";
import Footer from "./components/Footer";
import InvitationV2 from "./components/v2/InvitationV2";

function InvitationPage() {
  const lang = inviteLang === "es" ? "es" : undefined;
  return (
    <>
      <Header lang={lang} />
      <main>
        <Hero />
        <PersonalMessage />
        <CruiseDetails />
        <CelebrationSection />
        <IncludedExperience />
        <PricingSection />
        <GuestInterestForm />
        <ReservationSection />
        <DepositNotice />
        <RegistrySection />
        <ContactSection />
      </main>
      <Footer lang={lang} />
    </>
  );
}

function CenteredNotice({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="flex min-h-[60vh] items-center justify-center px-5 text-center">
        <div>{children}</div>
      </main>
      <Footer />
    </>
  );
}

/** Live invitation page (/i/<slug>) — loads its content from Supabase. */
function LiveInvitation({ slug, v2 = false }: { slug: string; v2?: boolean }) {
  const [state, setState] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [sailDate, setSailDate] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchInvitationRow(slug)
      .then((row) => {
        if (cancelled) return;
        if (!row) {
          setState("missing");
          return;
        }
        applyInvitationRow(row);
        setSailDate(row.sail_date ?? null);
        document.title = invitation.social.title;
        if (inviteLang === "es") {
          // Her family's own words, translated by hand — see spanishMessages.ts.
          const es = spanishMessages[slug];
          if (es) {
            invitation.invitationMessage = es.message;
            invitation.invitationSignature = es.signature;
          } else if (!row.family_message) {
            invitation.invitationMessage =
              "Nos encantaría que nuestra familia y amigos más cercanos nos acompañen a " +
              "celebrar este momento inolvidable " +
              (/of the seas/i.test(invitation.cruise.ship)
                ? `a bordo del ${invitation.cruise.ship}. `
                : "en alta mar. ") +
              "¡Vengan a vacacionar, celebrar y crear recuerdos con nosotros!";
          }
          document.documentElement.lang = "es";
          document.title =
            `Crucero de ${invitation.celebrationName} de ${invitation.quinceanera.preferredName} | ` +
            invitation.cruise.ship;
        }
        setState("ready");
      })
      .catch(() => {
        if (!cancelled) setState("error");
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (state === "loading") {
    return (
      <CenteredNotice>
        <p role="status" className="font-display text-2xl text-royal-800">
          {say("Opening your invitation…", "Abriendo su invitación…")}
        </p>
      </CenteredNotice>
    );
  }
  if (state === "missing" || state === "error") {
    return (
      <CenteredNotice>
        <p className="font-display text-2xl font-semibold text-royal-800">
          {say("We could not find this invitation.", "No pudimos encontrar esta invitación.")}
        </p>
        <p className="mt-3 text-slate-600">
          {say(
            "Please double check the link you received, or contact Happy Holidays Travel at",
            "Por favor revise el enlace que recibió, o comuníquese con Happy Holidays Travel al",
          )}{" "}
          <a href={`tel:+${invitation.office.phoneDial}`} className="font-medium text-royal-600">
            {invitation.office.phoneDisplay}
          </a>
          .
        </p>
      </CenteredNotice>
    );
  }
  return v2 ? <InvitationV2 sailDate={sailDate} /> : <InvitationPage />;
}

const MARKETING_TITLE = "2027 Quinceañera Cruises | Happy Holidays Travel";
const MARKETING_DESCRIPTION =
  "Celebrate her quinceañera at sea in 2027. Live cabin pricing for our Caribbean and Mediterranean group sailings, plus free quotes and payment plans from Happy Holidays Travel.";

export default function App() {
  const pathname = window.location.pathname;
  const route = pathname.replace(/\/+$/, "");
  const isPricingPage = route === "/pricing";
  // Public landing page for email and ad traffic — belongs to no family.
  const isQuinceCruisesPage = route === "/quince-cruises";
  const editSlug = editSlugFromPath(pathname);
  const friendsSlug = friendsSlugFromPath(pathname);
  // The neutral invitation a booked relative forwards to their own friends.
  const groupCruiseSlug = groupCruiseSlugFromPath(pathname);
  // The neutral address for that same page — nothing in it names her.
  const groupCode = groupCodeFromPath(pathname);
  const hubSlug = hubSlugFromPath(pathname);
  // Her guest list — needs the same secret key as the family editor.
  const guestsSlug = guestsSlugFromPath(pathname);
  const registerSlug = registerSlugFromPath(pathname);
  // Standalone form for staff and anyone without an invitation yet.
  const isRegisterPage = route === "/register";
  const isStaffRegistrations = route === "/staff/registrations";
  const isStaffHubs = route === "/staff/hubs";
  // Ship visit registration, and the staff view that opens the dates.
  const isShipVisit = route === "/ship-visit";
  // The announcement families are texted — the page half of the ship-visit
  // email, since Resend gives a send no shareable URL of its own.
  const isShipVisitInvite = route === "/ship-visit-invite";
  // Same announcement for the Oct 11 2026 Allure of the Seas visit.
  const isShipVisitAllure = route === "/ship-visit-allure";
  const isStaffShipVisits = route === "/staff/ship-visits";
  const liveSlug = liveSlugFromPath(pathname);
  // V2 design preview of the same invitation, built alongside V1 for comparison.
  const v2Slug = route.match(/^\/i\/([^/]+)\/v2$/)?.[1] ?? null;
  // Birthdays and other non-quince parties on a group sailing.
  const celebrationSlug = route.match(/^\/celebrate\/([^/]+)$/)?.[1] ?? null;
  // Quince cruise invitations addressed to a whole group (e.g. /g/lpm).
  const groupInviteSlug = route.match(/^\/g\/([^/]+)$/)?.[1] ?? null;

  // Every page below sets its own tab title, and React runs a parent's effect
  // AFTER its children's — so a blanket title here overwrote all of them, and
  // every page ended up titled with the sample config: "Celebrate Sofia's
  // Quinceañera Cruise". So this only titles the pages it actually owns: the
  // sample invitation at the root, the pricing table, and the marketing page.
  const pageOwnsTitle =
    !!editSlug || !!friendsSlug || !!groupCruiseSlug || !!groupCode || !!guestsSlug ||
    !!hubSlug || !!registerSlug || !!liveSlug || !!v2Slug ||
    isRegisterPage || isStaffRegistrations || isStaffHubs || isShipVisit ||
    isShipVisitInvite || isShipVisitAllure || isStaffShipVisits || !!celebrationSlug ||
    !!groupInviteSlug;

  useEffect(() => {
    if (pageOwnsTitle) return;
    // These three belong to no particular girl, so they must not borrow the
    // sample invitation's title — that is how "Celebrate Sofia's Quinceañera
    // Cruise" ended up in the tab on pages that have nothing to do with her.
    const GENERIC = "Quinceañera Cruises | Happy Holidays Travel";
    if (isQuinceCruisesPage) {
      document.title = MARKETING_TITLE;
    } else if (isPricingPage) {
      document.title = "Cabin Pricing | Happy Holidays Travel";
    } else {
      document.title = GENERIC;
    }
    const meta = document.querySelector('meta[name="description"]');
    if (meta)
      meta.setAttribute(
        "content",
        isQuinceCruisesPage
          ? MARKETING_DESCRIPTION
          : "Celebrate a quinceañera at sea with Happy Holidays Travel. Cruise details, cabin prices and reservations for our 2027 group sailings.",
      );
  }, [isPricingPage, isQuinceCruisesPage, pageOwnsTitle]);

  if (isQuinceCruisesPage) return <QuinceCruisesPage />;
  if (isPricingPage) return <PricingPage />;
  if (editSlug) return <FamilyEditPage slug={editSlug} />;
  if (friendsSlug) return <FriendInvitePage slug={friendsSlug} />;
  if (groupCode) return <GroupCruisePage code={groupCode} />;
  if (groupCruiseSlug) return <GroupCruisePage slug={groupCruiseSlug} />;
  if (guestsSlug) return <GuestListPage slug={guestsSlug} />;
  if (hubSlug) return <QuinceHubPage slug={hubSlug} />;
  if (registerSlug) return <QuinceRegistrationPage slug={registerSlug} />;
  if (isRegisterPage) return <QuinceRegistrationPage />;
  if (isStaffRegistrations) return <RegistrationsStaffPage />;
  if (isStaffHubs) return <HubsStaffPage />;
  if (isShipVisitInvite) return <ShipVisitInvitePage />;
  if (isShipVisitAllure) return <ShipVisitAllureInvitePage />;
  if (isShipVisit) return <ShipVisitFormPage />;
  if (isStaffShipVisits) return <ShipVisitsStaffPage />;
  if (celebrationSlug) return <CelebrationInvitePage slug={decodeURIComponent(celebrationSlug)} />;
  if (groupInviteSlug) return <GroupInvitePage slug={decodeURIComponent(groupInviteSlug)} />;
  if (liveSlug) return <LiveInvitation slug={liveSlug} />;
  if (v2Slug) return <LiveInvitation slug={decodeURIComponent(v2Slug)} v2 />;
  return <InvitationPage />;
}
