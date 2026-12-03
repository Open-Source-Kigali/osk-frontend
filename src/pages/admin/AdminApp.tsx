import { useEffect, useState } from "react";
import { admin } from "@/api";
import type { AdminSection, AdminUser } from "@/types";
import { ADMIN_NAV } from "@/constants/admin";
import { ToastProvider } from "./ui/Toast";
import Mark from "./ui/Mark";
import Login from "./Login";
import Overview from "./sections/Overview";
import Events from "./sections/Events";
import Projects from "./sections/Projects";
import Reviews from "./sections/Reviews";
import Applications from "./sections/Applications";
import Members from "./sections/Members";
import Partners from "./sections/Partners";
import Photos from "./sections/Photos";
import "./admin.css";

type Session = { status: "checking" } | { status: "out" } | { status: "in"; user: AdminUser };

const SECTIONS: Record<AdminSection, (props: { go: (s: AdminSection) => void }) => React.ReactNode> = {
  overview: Overview,
  events: Events,
  projects: Projects,
  reviews: Reviews,
  applications: Applications,
  members: Members,
  partners: Partners,
  photos: Photos,
};

function sectionFromHash(): AdminSection {
  const id = window.location.hash.slice(1);
  return ADMIN_NAV.find((n) => n.id === id)?.id ?? "overview";
}

export default function AdminApp() {
  const [session, setSession] = useState<Session>({ status: "checking" });
  const [section, setSection] = useState<AdminSection>(sectionFromHash);
  const [theme, setTheme] = useState(() => localStorage.getItem("osk-theme") ?? "light");

  useEffect(() => {
    admin.me().then((user) => setSession({ status: "in", user })).catch(() => setSession({ status: "out" }));
  }, []);
  useEffect(() => {
    const sync = () => setSection(sectionFromHash());
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const go = (s: AdminSection) => {
    window.history.pushState(null, "", `#${s}`);
    setSection(s);
  };
  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    localStorage.setItem("osk-theme", next);
    setTheme(next);
  };
  const signOut = async () => {
    await admin.logout().catch(() => undefined);
    setSession({ status: "out" });
  };

  const Section = SECTIONS[section];

  return (
    <div className="cms" data-theme={theme}>
      <ToastProvider>
        {session.status === "checking" && <div className="boot"><Mark size={12} label="Loading" /></div>}
        {session.status === "out" && <Login onIn={(user) => setSession({ status: "in", user })} />}
        {session.status === "in" && (
          <div className="shell">
            <aside className="rail">
              <a href="/" className="rail-brand"><Mark size={5} /> <span>osk <em>/admin</em></span></a>
              <nav>
                {ADMIN_NAV.map((n) => (
                  <button key={n.id} className={n.id === section ? "on" : ""} onClick={() => go(n.id)}>
                    <span>{n.label}</span><small className="mono">{n.hint}</small>
                  </button>
                ))}
              </nav>
              <div className="rail-foot">
                <div className="whoami"><b>{session.user.name}</b><small>{session.user.email}</small></div>
                <div className="rail-actions">
                  <button className="ghost" onClick={toggleTheme}>{theme === "dark" ? "Light" : "Dark"}</button>
                  <button className="ghost" onClick={signOut}>Sign out</button>
                </div>
              </div>
            </aside>
            <main className="stage" key={section}>
              <Section go={go} />
            </main>
          </div>
        )}
      </ToastProvider>
    </div>
  );
}
