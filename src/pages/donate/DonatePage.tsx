import { useState } from "react";
import type { FormEvent } from "react";
import SEO from "@/components/SEO";
import LedgerShell from "../Home/LedgerShell";
import PageFooter from "../Home/sections/PageFooter";

const CONTACT = "contact@oskigali.org";
const AMOUNTS = [10, 25, 50, 100, 250];
const FUNDS = [
  { title: "Meetups", text: "Venue, wifi and food for the people who show up to build." },
  { title: "Contributor tools", text: "Hosting, domains and subscriptions the projects run on." },
  { title: "Workshops", text: "Training kit for first-time contributors." },
];

export default function DonatePage() {
  const [amount, setAmount] = useState<number | null>(25);
  const [monthly, setMonthly] = useState(false);
  const [opened, setOpened] = useState(false);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const custom = Number(form.get("custom"));
    const value = custom > 0 ? custom : amount;
    const name = String(form.get("name") ?? "").trim();
    const subject = `Donation pledge: ${value ? `$${value}` : "amount to discuss"}${monthly ? " monthly" : ""}`;
    const body = [
      "Hello OSK team,",
      "",
      `I would like to give ${value ? `$${value}` : "an amount we can agree on"}${monthly ? " every month" : " once"}.`,
      "Please send me the details to complete it.",
      "",
      name || "",
    ].join("\n");
    window.location.href = `mailto:${CONTACT}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  };

  return (
    <LedgerShell footer={<PageFooter />}>
      <SEO title="Donate | Open Source Kigali" description="Support Open Source Kigali's meetups, workshops and contributor tools." />
      <section className="sec page-head">
        <div className="wrap">
          <p className="mono crumb">donate</p>
          <h1>Keep Kigali <span className="mark" data-mark="under">shipping.</span></h1>
          <p className="lede">Every gift goes back into the community. Pick an amount and we will send you the details to complete it.</p>
        </div>
      </section>
      <section className="sec">
        <div className="wrap g12 donate">
          <form className="ledger-form" onSubmit={submit}>
            <fieldset>
              <legend>Your gift</legend>
              <div className="seg" role="group" aria-label="How often">
                <button type="button" aria-pressed={!monthly} onClick={() => setMonthly(false)}>Once</button>
                <button type="button" aria-pressed={monthly} onClick={() => setMonthly(true)}>Monthly</button>
              </div>
              <div className="amounts" role="group" aria-label="Amount in US dollars">
                {AMOUNTS.map((a) => (
                  <button type="button" key={a} aria-pressed={amount === a} onClick={() => setAmount(a)}>${a}</button>
                ))}
              </div>
              <label>Or another amount (USD)<input name="custom" type="number" min={1} inputMode="numeric" placeholder="Other" onInput={(e) => e.currentTarget.value && setAmount(null)} /></label>
              <label>Your name <small>optional</small><input name="name" autoComplete="name" /></label>
            </fieldset>
            <button className="btn solid">Email the team to give <span aria-hidden="true">→</span></button>
            <p className="form-note" aria-live="polite">
              {opened ? <>Your mail app should have opened. If it didn&rsquo;t, write to <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.</>
                : <>This opens an email to {CONTACT}. Nothing is charged on this site.</>}
            </p>
          </form>
          <aside className="funds">
            <h2>Where it goes</h2>
            <ul>{FUNDS.map((f) => <li key={f.title}><b>{f.title}</b><span>{f.text}</span></li>)}</ul>
            <p>Representing a company? <a href="/partnersform">Become a partner</a> instead.</p>
          </aside>
        </div>
      </section>
    </LedgerShell>
  );
}
