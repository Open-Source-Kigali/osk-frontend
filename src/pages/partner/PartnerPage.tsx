import { useState } from "react";
import type { FormEvent } from "react";
import SEO from "@/components/SEO";
import { postForm } from "@/lib/api";
import { COUNTRIES, ORGANISATION_SIZES, ORGANISATION_TYPES, PARTNERSHIP_TIERS } from "@/constants/partnerApplication";
import LedgerShell from "../Home/LedgerShell";
import PageFooter from "../Home/sections/PageFooter";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent"; organisation: string } | { kind: "failed"; message: string };

export default function PartnerPage() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    form.set("agreedToTerms", form.get("agreedToTerms") ? "true" : "false");
    if (!String(form.get("projectIdea") ?? "").trim()) form.delete("projectIdea");
    setStatus({ kind: "sending" });
    try {
      await postForm("/partner-applications", form);
      setStatus({ kind: "sent", organisation: String(form.get("organisationName")) });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setStatus({ kind: "failed", message: err instanceof Error ? err.message : "Something went wrong. Please try again." });
    }
  };

  return (
    <LedgerShell footer={<PageFooter />}>
      <SEO title="Become a partner | Open Source Kigali" description="Partner with Open Source Kigali to back local contributors, events and open-source projects." />
      <section className="sec page-head">
        <div className="wrap">
          <p className="mono crumb">partners/apply</p>
          <h1>Back the people <span className="mark" data-mark="under">shipping</span> in Kigali.</h1>
          <p className="lede">Tell us who you are and what you can offer. The core team reads every application and replies by email.</p>
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          {status.kind === "sent" ? (
            <div className="form-done" role="status">
              <h2>Thanks, {status.organisation}.</h2>
              <p>Your application is in. We will reach out at the work email you gave us.</p>
              <a className="btn solid" href="/">Back to the home page</a>
            </div>
          ) : (
            <form className="ledger-form" onSubmit={submit}>
              <fieldset>
                <legend>Your organisation</legend>
                <label>Organisation name<input name="organisationName" required autoComplete="organization" /></label>
                <label>Website<input name="website" type="url" required placeholder="https://" /></label>
                <label>Logo<input name="file" type="file" accept="image/*" required /></label>
                <div className="pair">
                  <label>Type<select name="organisationType" required defaultValue="">{placeholder}{ORGANISATION_TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
                  <label>Size<select name="organisationSize" required defaultValue="">{placeholder}{ORGANISATION_SIZES.map((t) => <option key={t}>{t}</option>)}</select></label>
                </div>
                <label>Country<select name="country" required defaultValue="Rwanda">{COUNTRIES.map((c) => <option key={c}>{c}</option>)}</select></label>
                <label>What does your organisation do?<textarea name="description" required maxLength={300} rows={3} /></label>
              </fieldset>
              <fieldset>
                <legend>The partnership</legend>
                <div className="tiers" role="radiogroup" aria-label="Partnership tier">
                  {PARTNERSHIP_TIERS.map((t, i) => (
                    <label key={t.value} className="tier">
                      <input type="radio" name="partnershipTier" value={t.value} required defaultChecked={i === 3} />
                      <b>{t.value}</b><span>{t.note}</span>
                    </label>
                  ))}
                </div>
                <label>What can you offer?<textarea name="organisationOffer" required maxLength={600} rows={4} placeholder="Venue, mentors, funding, cloud credits, hiring…" /></label>
                <label>A project idea <small>optional</small><textarea name="projectIdea" rows={3} /></label>
              </fieldset>
              <fieldset>
                <legend>Who we should talk to</legend>
                <div className="pair">
                  <label>Full name<input name="fullName" required autoComplete="name" /></label>
                  <label>Job title<input name="jobTitle" required autoComplete="organization-title" /></label>
                </div>
                <label>Work email<input name="workEmail" type="email" required autoComplete="email" /></label>
                <label className="check"><input type="checkbox" name="agreedToTerms" required />I am allowed to propose this partnership on behalf of my organisation.</label>
              </fieldset>
              {status.kind === "failed" && <p className="form-error" role="alert">{status.message}</p>}
              <button className="btn solid" disabled={status.kind === "sending"}>{status.kind === "sending" ? "Sending…" : "Send application"} <span aria-hidden="true">→</span></button>
            </form>
          )}
        </div>
      </section>
    </LedgerShell>
  );
}

const placeholder = <option value="" disabled>Choose one</option>;
