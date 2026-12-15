"use client";

import { useState } from "react";
import { ArrowRight, PhoneCall } from "lucide-react";
import { SurveyCard } from "@/components/v2/survey-card";
import { AddressAutocomplete, type AddressDetails } from "@/components/v2/address-autocomplete";
import { isWithinServiceArea } from "@/lib/service-area-v2";
import { marketPhrase, type Brand } from "@/lib/brand";

/** Live-connect page where a seller can jump straight into a call with Jamie (Audrey, 2026-12).
 *  Build-time env: empty or unset = the link is not shown. */
const LIVE_CONNECT_URL = (process.env.NEXT_PUBLIC_LIVE_CONNECT_URL ?? "").trim();

/** Secondary option under the form. The form stays the main CTA. Each click fires its own
 *  Meta custom event (not a conversion) so the ads team can count how many sellers use it.
 *  Opens in a new tab so the landing stays open and the event has time to send. */
function LiveConnectLink({ brand }: { brand: Brand }) {
  if (!/^https:\/\//i.test(LIVE_CONNECT_URL)) return null;
  const firstName = brand.ownerName.trim().split(/\s+/)[0] || "us";
  const onClick = () => {
    const fbq = (window as unknown as { fbq?: (...args: unknown[]) => void }).fbq;
    if (typeof fbq !== "function") return;
    fbq("trackCustom", "LiveConnectClick", { content_name: "Rivoir Live Connect", placement: "hero_form" });
  };
  return (
    <div className="mt-1 flex flex-col items-center gap-2">
      <div className="flex w-full items-center gap-3 text-xs uppercase tracking-wider text-[#94A3B8]">
        <span className="h-px flex-1 bg-[#E2E8F0]" />
        or
        <span className="h-px flex-1 bg-[#E2E8F0]" />
      </div>
      <a
        href={LIVE_CONNECT_URL}
        target="_blank"
        rel="noopener"
        onClick={onClick}
        className="text-center text-base font-semibold leading-snug text-[color:var(--rv-navy)] underline-offset-4 hover:underline"
      >
        <PhoneCall className="mr-2 inline h-4 w-4 align-[-2px]" />
        Rather talk now? Connect with {firstName}&nbsp;live
        <ArrowRight className="ml-1.5 inline h-4 w-4 align-[-2px]" />
      </a>
    </div>
  );
}

/** Name + California DRE licence line. Legally required near Jamie's photo on every
 *  layout (PR #16), so it is rendered wherever his photo is, desktop and phone. */
export function OwnerCaption({ brand, dark = false, className = "" }: { brand: Brand; dark?: boolean; className?: string }) {
  if (!brand.ownerName && !brand.licenseDisclosure) return null;
  return (
    <div
      className={`rounded-lg px-3 py-2 text-center leading-snug shadow-md ${
        dark ? "bg-black/55 text-white backdrop-blur-sm" : "bg-white/90 text-[color:var(--rv-navy)] backdrop-blur-sm"
      } ${className}`}
    >
      {brand.ownerName && (
        <p className="text-sm font-bold">
          {brand.ownerName}, {brand.displayName}
        </p>
      )}
      {brand.licenseDisclosure && (
        <p className={`mt-0.5 text-[11px] ${dark ? "text-white/80" : "text-[#3b4a5c]"}`}>{brand.licenseDisclosure}</p>
      )}
    </div>
  );
}

/** Headline with the "Fast..." tail in the logo teal (the reference colours the promise).
 *  HEADLINE_ACCENT, when set, takes over as the coloured part. */
function Headline({ brand }: { brand: Brand }) {
  if (brand.headlineAccent.trim()) {
    return (
      <>
        {brand.headline} <span className="text-[color:var(--rv-teal)]">{brand.headlineAccent}</span>
      </>
    );
  }
  const i = brand.headline.search(/\bFast\b/);
  if (i <= 0) return <>{brand.headline}</>;
  return (
    <>
      {brand.headline.slice(0, i)}
      <span className="text-[color:var(--rv-teal)]">{brand.headline.slice(i)}</span>
    </>
  );
}

/**
 * Hero: Bay Area house background, centered headline, Jamie cut-out bottom-left (desktop),
 * white form card on the right. Address entry + service-area gate is the same logic as
 * components/v2/hero-section.tsx; the survey (two-step form) takes over after the address.
 */
export function Hero({ brand }: { brand: Brand }) {
  const [showSurvey, setShowSurvey] = useState(false);
  const [initialAddress, setInitialAddress] = useState("");
  const [addressVerified, setAddressVerified] = useState(false);
  const [outsideAreaError, setOutsideAreaError] = useState(false);

  const handleAddressSelect = (address: string, details: AddressDetails) => {
    // Env-driven service-area gate. Permissive when NEXT_PUBLIC_SERVICE_AREAS is empty.
    if (isWithinServiceArea(details.lat, details.lng)) {
      setInitialAddress(address);
      setAddressVerified(true);
      setOutsideAreaError(false);
      setShowSurvey(true);
    } else {
      setAddressVerified(false);
      setOutsideAreaError(true);
    }
  };

  const ownerAlt = brand.ownerName ? `${brand.ownerName}, ${brand.displayName}` : brand.displayName;
  const subheadline = brand.subheadline.trim() || "Get a fair, no-obligation cash offer. No repairs, no fees. Close on your timeline.";

  return (
    <section id="hero" className="relative overflow-hidden bg-[color:var(--rv-mist)]">
      {brand.heroBgUrl && (
        <img
          src={brand.heroBgUrl}
          alt=""
          aria-hidden
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-[center_70%]"
        />
      )}
      {/* Light wash so navy text stays legible over the photo */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/90 via-white/70 to-white/40" />

      <div className="relative mx-auto max-w-6xl px-4 pt-8 md:px-6 md:pt-10 lg:pt-8">
        <h1 className="font-display mx-auto max-w-5xl text-center text-[2.5rem] leading-[1.02] text-[color:var(--rv-navy)] sm:text-5xl lg:text-[3.6rem]">
          <Headline brand={brand} />
        </h1>
        <p className="mx-auto mt-3 max-w-3xl text-center text-base font-medium text-[#1f2f45] sm:text-lg md:text-xl">
          {subheadline}
        </p>

        <div className="mt-6 grid items-end gap-4 lg:mt-6 lg:grid-cols-[1fr_540px] lg:gap-8">
          {/* Jamie cut-out, desktop. The caption sits above the strip the stat cards overlap. */}
          <div className="relative hidden h-full min-h-[460px] lg:block">
            {brand.ownerCutoutUrl && (
              <img
                src={brand.ownerCutoutUrl}
                alt={ownerAlt}
                className="absolute bottom-0 left-4 h-[450px] w-auto max-w-full object-contain object-bottom drop-shadow-xl"
              />
            )}
            <OwnerCaption brand={brand} className="absolute bottom-24 left-0 max-w-[300px]" />
          </div>

          {/* Form card */}
          <div id="offer-form" className="relative z-10 w-full scroll-mt-24 pb-4 lg:pb-28">
            {!showSurvey ? (
              <div className="mx-auto w-full max-w-[540px] rounded-2xl border-4 border-white/70 bg-white p-5 shadow-2xl md:p-7">
                <h2 className="font-display text-center text-[1.9rem] leading-none text-[color:var(--rv-navy)] md:text-4xl">
                  Get Your No-Obligation Offer Today
                </h2>
                <p className="mt-2 text-center text-sm text-[#5A6B7D] md:text-base">
                  Enter your property address to start.
                </p>
                <div className="mt-4 flex flex-col gap-3">
                  <AddressAutocomplete
                    value={initialAddress}
                    onChange={(address) => { setInitialAddress(address); setAddressVerified(false); setOutsideAreaError(false); }}
                    onSelect={handleAddressSelect}
                    placeholder="Enter your property address..."
                    className="[&_input]:h-14 [&_input]:text-lg [&_input]:rounded-xl [&_input]:bg-white"
                  />
                  <button
                    onClick={() => { if (addressVerified) setShowSurvey(true) }}
                    className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[color:var(--rv-orange)] text-xl font-bold text-white shadow-lg transition-colors hover:bg-[color:var(--rv-orange-hover)]"
                  >
                    Get My Free Cash Offer
                    <ArrowRight className="h-6 w-6" />
                  </button>
                  {outsideAreaError && (
                    <p className="text-center text-sm font-medium" style={{ color: "#dc2626" }}>
                      Sorry, that address is outside our current buying area. Please enter a property in {marketPhrase(brand)}.
                    </p>
                  )}
                  <p className="text-center text-sm text-[#5A6B7D]">
                    Takes less than 2 minutes. No obligation.
                  </p>
                  <LiveConnectLink brand={brand} />
                </div>
              </div>
            ) : (
              <div className="mx-auto w-full max-w-2xl">
                <SurveyCard initialAddress={initialAddress} brand={brand} />
              </div>
            )}
          </div>
        </div>

        {/* Jamie cut-out, phone/tablet: under the form, with the licence caption over its lower edge */}
        {brand.ownerCutoutUrl && (
          <div className="relative mt-2 flex justify-center lg:hidden">
            <img src={brand.ownerCutoutUrl} alt={ownerAlt} className="block h-[280px] w-auto object-contain object-bottom" />
            <OwnerCaption brand={brand} className="absolute bottom-3 left-1/2 w-[92%] max-w-[340px] -translate-x-1/2" />
          </div>
        )}
      </div>
    </section>
  );
}
