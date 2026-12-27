import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Pause, Play } from "lucide-react";
import Scene from "../art/Scene";

const words = ["moving.", "secure.", "growing.", "online."];
const slides = [
  ["Software", "Software development", "We build your software, run your cloud and IT and keep it all safe, so you can get back to running the business.", "code"],
  ["Support", "Virus scanning & technical support", "We find the nasties, remove them and patch your devices. When something breaks, you get a real person.", "shield"],
  ["Growth", "Digital marketing & growth", "Your website, SEO, digital marketing, social media and lead management working together, with plain reports on what's bringing in customers.", "growth"],
  ["TV & car", "TV & in-car apps", "Roku, Amazon Fire TV and LG webOS apps, plus Apple CarPlay and Android Auto.", "screens"],
  ["Design", "Web & mobile app design", "From the first rough sketch to the finished screen, for websites and phone apps.", "devices"],
];

export const heroDefaults = {
  pill: "Federally registered technology firm · Serving clients worldwide",
  heading: "Software, cloud & IT support that keeps your business",
  words: words.join(", "),
  slides: slides.map(([label, eyebrow, lead, art]) => ({ label, eyebrow, lead, art })),
};

export default function Hero(props) {
  const { pill, heading, words: rotating, slides: cards } = { ...heroDefaults, ...props };
  const list = rotating.split(",").map((w) => w.trim()).filter(Boolean);
  const [active, setActive] = useState(0);
  const [word, setWord] = useState(0);
  const [paused, setPaused] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => setActive((active + 1) % cards.length), 6000);
    return () => clearTimeout(timer);
  }, [active, paused]);
  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => setWord((w) => (w + 1) % list.length), 2600);
    return () => clearInterval(timer);
  }, [paused]);

  const { eyebrow, lead, art } = cards[active] ?? cards[0] ?? {};

  return (
    <section className="c-hero">
      <div aria-hidden="true" className="grid-lines absolute inset-0" />
      <div className="wrap relative">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.15fr]">
          {/* Mirrored layout: the animated panel sits on the left. */}
          <div className="c-hero__art order-2 lg:order-1">
            <div key={active} className="rise flex w-full justify-center"><Scene name={art} /></div>
          </div>
          <div className="order-1 lg:order-2">
            <span className="c-pill">{pill}</span>
            <h1>{heading} <span key={word} className="word text-ember">{list[word % list.length]}</span></h1>
            <div key={active} className="rise min-h-36">
              <span className="eyebrow">{eyebrow}</span>
              <p className="mt-3 max-w-xl text-smoke">{lead}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/contact-us" className="btn btn-red">Get a free consultation <ArrowRight className="size-4" /></Link>
              <Link to="/services" className="btn btn-ghost">Explore services</Link>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-smoke">
              {["Custom software", "Cloud & DevOps", "Managed IT", "Cybersecurity"].map((f) => <li key={f} className="flex items-center gap-1.5"><Check className="size-4 text-ember" />{f}</li>)}
            </ul>
          </div>
        </div>
        <div className="c-hero__slides">
          {cards.map(({ label }, i) => (
            <button key={i} type="button" aria-pressed={i === active} onClick={() => setActive(i)}>
              <span>{label}</span>
              <i>{i === active && <em style={{ animationPlayState: paused ? "paused" : "running" }} />}</i>
            </button>
          ))}
          <button type="button" className="c-hero__pause" aria-label={paused ? "Play slides" : "Pause slides"} onClick={() => setPaused(!paused)}>
            {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
          </button>
        </div>
      </div>
    </section>
  );
}
