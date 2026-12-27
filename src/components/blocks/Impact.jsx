import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import Scene, { sceneFor } from "../art/Scene";

// [slug, tab, title, metric, unit, before, after, caption, changes]
const data = [
  ["custom-software-development", "Custom software", "Manual work replaced by software", "Manual admin per week", " h", 22, 6, "A good internal tool means no more typing the same thing into three spreadsheets.", ["Spreadsheets become one system", "Fewer copy-paste errors", "Staff time moves to real work"]],
  ["web-and-mobile-apps", "Web & mobile", "A faster site that converts more visitors", "Page load time", " s", 5.2, 1.6, "A leaner build loads faster, and that helps you get found and get sign-ups.", ["Faster on phones", "Better search basics", "More visitors complete the action"]],
  ["connected-tv-and-car-apps", "TV & car apps", "One product, more screens", "Screens your product reaches", "", 2, 6, "Reusing one backend and content library, a phone and web product can reach Roku, Fire TV, LG webOS and the car dashboard too.", ["Remote-first TV navigation", "CarPlay and Android Auto where eligible", "Shared accounts, content and billing"]],
  ["cloud-and-devops", "Cloud & DevOps", "Releases that are calm and repeatable", "Releases per month", "", 2, 20, "Automated pipelines and monitoring let teams ship small changes often with less risk.", ["Automated testing and deploys", "Monitoring and alerts", "Easy rollback"]],
  ["managed-it-support", "IT support", "Problems fixed sooner", "Time to first response", " min", 240, 30, "With a proper help desk, people spend less time waiting and more time working.", ["One place to ask for help", "Proactive patching", "Predictable monthly cost"]],
  ["cybersecurity", "Cybersecurity", "Fewer gaps for attackers", "Open security gaps", "", 18, 3, "An assessment finds the exposures that matter and a fix plan closes them in order of risk.", ["MFA and access clean-up", "Backups that are tested", "Staff awareness training"]],
  ["ai-and-automation", "AI & automation", "Routine tasks run themselves", "Tasks handled automatically", "%", 10, 70, "Chatbots, document processing and workflow automation take on the repetitive steps.", ["Faster replies to customers", "Less manual data entry", "People review, not retype"]],
  ["data-and-analytics", "Data & analytics", "Answers on demand, not at month end", "Time to build a report", " h", 16, 1, "Connected data and live dashboards replace manual reporting.", ["One trusted view of the numbers", "Reports that refresh themselves", "Decisions backed by facts"]],
  ["brand-reputation-management", "Brand reputation", "A stronger public rating", "Average review rating", " / 5", 3.6, 4.5, "Daily brand activity, replies and the removal of rule-breaking reviews help the rating reflect real customers.", ["Daily social media presence", "Unfair reviews challenged", "More genuine reviews collected"]],
];

export default function Impact({ path }) {
  const own = data.findIndex((d) => path.endsWith(`/${d[0]}`));
  const [active, setActive] = useState(Math.max(own, 0));
  const [slug, , title, metric, unit, before, after, caption, changes] = data[active];
  const brand = slug === "brand-reputation-management";
  const max = Math.max(before, after);
  const change = Math.round((Math.abs(after - before) / before) * 100);

  return (
    <section className="c-section c-section--dark">
      <div className="c-head">
        <span className="c-eyebrow">See the difference</span>
        <h2>{own < 0 ? "What changes when we get involved" : title}</h2>
        {own < 0 && <p>Pick a service to see the kind of improvement we aim for.</p>}
      </div>
      {own < 0 && (
        <div className="c-tabs">
          {data.map((d, i) => <button key={d[0]} type="button" aria-pressed={i === active} onClick={() => setActive(i)}>{d[1]}</button>)}
        </div>
      )}
      <div className="c-split">
        <div>
          {own < 0 && <Scene key={slug} name={sceneFor(slug)} className="scene--row rise" />}
          {own < 0 && <h3>{title}</h3>}
          <p>{caption}</p>
          <ul className="my-5 space-y-2">
            {changes.map((c) => <li key={c} className="flex gap-2"><Check className="mt-1 size-4 shrink-0 text-ember" />{c}</li>)}
          </ul>
          {own < 0 && <Link className="c-card__more" to={brand ? `/${slug}` : `/services/${slug}`}>Explore this service <ArrowRight className="size-4" /></Link>}
        </div>
        <div className="c-panel" key={slug}>
          <div className="mb-6 flex justify-between gap-4 font-bold"><span>{metric}</span><span className="text-ember">{after < before ? "▼" : "▲"} {change}%</span></div>
          {[["Before", before], ["With SysCan", after]].map(([label, value], i) => (
            <div key={label} className="mb-4">
              <div className="mb-1 flex justify-between text-sm"><span>{label}</span><strong>{value}{unit}</strong></div>
              <div className="h-3 rounded-full bg-fg/10"><div className={`c-bar h-full rounded-full ${i ? "bg-red" : "bg-fg/40"}`} style={{ width: `${(value / max) * 100}%` }} /></div>
            </div>
          ))}
        </div>
      </div>
      <p className="c-muted">{brand ? "Illustrative example, not a measured client result. Removal decisions are made by each portal." : "Illustrative examples of the kind of change each service aims for, not measured client results. Your outcome depends on where you start."}</p>
    </section>
  );
}
