import { useEvents } from "@/hooks";

const WEDNESDAY = 3;
const label = (date: Date, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en", { timeZone: "UTC", ...options }).format(date);
const mondayFirst = (date: Date) => (date.getUTCDay() + 6) % 7;

function today() {
  const [y, m, d] = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Kigali" }).format().split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export default function Calendar() {
  const { events } = useEvents();
  const now = today(), year = now.getUTCFullYear(), month = now.getUTCMonth();
  const first = mondayFirst(new Date(Date.UTC(year, month, 1))), length = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const special = new Map(events.filter((e) => e.startDate).map((e) => [e.startDate!.slice(0, 10), e]));

  return (
    <section className="sec" id="events">
      <div className="wrap"><div className="g12">
        <div className="meta mono"><h2>Events</h2></div>
        <div className="body">
          <h2 className="display" data-reveal>Every <span className="mark" data-mark="under">Wednesday.</span><br /><em>Every month.</em></h2>
          <div className="cal-head"><strong>{label(now, { month: "long", year: "numeric" })}</strong><span className="mono muted">Wednesday evenings</span></div>
          <div className="cal">
            {["mon", "tue", "wed", "thu", "fri", "sat", "sun"].map((d) => <span className="dow mono" key={d}>{d}</span>)}
            {Array.from({ length: first }, (_, i) => <span className="day blank" key={`b${i}`} />)}
            {Array.from({ length }, (_, k) => {
              const date = new Date(Date.UTC(year, month, k + 1)), event = special.get(date.toISOString().slice(0, 10));
              const session = date.getUTCDay() === WEDNESDAY;
              const body = <><span>{String(k + 1).padStart(2, "0")}</span><span className="what">{event?.title ?? (session ? "Weekly session" : "")}</span></>;
              const className = `day${session || event ? " ev" : ""}${+date === +now ? " today" : ""}`;
              return event ? <a className={className} key={k} href="/#events">{body}</a> : <div className={className} key={k}>{body}</div>;
            })}
            {Array.from({ length: (7 - ((first + length) % 7)) % 7 }, (_, i) => <span className="day blank" key={`a${i}`} />)}
          </div>
          <div className="legend mono">
            <span><i className="swatch" />weekly session, evening</span>
            <span>monthly meetups and quarterly hackathons are announced in the chat</span>
          </div>
        </div>
      </div></div>
    </section>
  );
}
