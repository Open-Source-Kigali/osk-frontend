import { useState, type FormEvent } from "react";
import { admin } from "@/api";
import type { AdminUser } from "@/types";
import Pixels from "./ui/Pixels";

type Attempt = { status: "idle" } | { status: "busy" } | { status: "error"; message: string };

export default function Login({ onIn }: { onIn: (user: AdminUser) => void }) {
  const [attempt, setAttempt] = useState<Attempt>({ status: "idle" });

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setAttempt({ status: "busy" });
    try {
      onIn(await admin.login(String(form.get("email")), String(form.get("password"))));
    } catch (err) {
      setAttempt({ status: "error", message: err instanceof Error ? err.message : "Sign in failed" });
    }
  };

  return (
    <div className="login">
      <form onSubmit={submit} className={attempt.status === "error" ? "shake" : ""}>
        <Pixels size={14} label="Open Source Kigali" />
        <h1>git <span className="accent">auth</span> login</h1>
        <p>Maintainers only. Everyone else, the code is public.</p>
        <label className="field"><span>Email</span><input name="email" type="email" autoComplete="username" required /></label>
        <label className="field"><span>Password</span><input name="password" type="password" autoComplete="current-password" required minLength={8} /></label>
        {attempt.status === "error" && <p className="login-error mono">fatal: {attempt.message}</p>}
        <button className="primary" disabled={attempt.status === "busy"}>{attempt.status === "busy" ? "Authenticating…" : "Sign in"}</button>
        <a href="/" className="login-back">Back to the site</a>
      </form>
    </div>
  );
}
