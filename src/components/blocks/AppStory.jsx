import { useRef } from "react";
import gsap from "gsap";
import { Bell, CalendarDays, Check, Heart, House, Search, User } from "lucide-react";
import useStory from "./useStory";
import "./app-story.css";

const steps = [
  ["Sketch", "It starts as a rough plan", "Boxes and lines, nothing pretty yet. We agree on what each screen has to do before anyone picks a colour."],
  ["Structure", "Then it gets a skeleton", "A header, a search bar and tabs, so people always know where they are and how to get back."],
  ["Brand", "Your colours go on", "Type, colour and the big feature card. This is where it starts to look like your business and nobody else's."],
  ["Content", "Real content moves in", "We design with real names, times and prices, because placeholder text hides problems."],
  ["Interaction", "It learns to respond", "Buttons, confirmations and reminders. Small touches that tell people their tap worked."],
  ["Launch", "Ready for both stores", "We test it on real phones, then help you get it through review on iOS and Android."],
];

/** An app design that assembles itself, one layer at a time, as the page scrolls. */
export const appStoryDefaults = {
  eyebrow: "Design, layer by layer",
  heading: "Watch an app come together",
  steps: steps.map(([tag, title, body]) => ({ tag, title, body })),
};

export default function AppStory(props) {
  const { eyebrow, heading, steps: list, preview } = { ...appStoryDefaults, ...props };
  const root = useRef(null);

  useStory(root, (tl, q) => {
      gsap.set(q(".as-phone"), { rotationY: -30, rotationX: 12, scale: 0.92 });

      /** Flies a layer in from above the screen and leaves it floating at its own depth. */
      const layer = (name, at, z) => tl.fromTo(q(name), { autoAlpha: 0, z: z + 200, y: 50 }, { autoAlpha: 1, z, y: 0, duration: 0.6, stagger: 0.12 }, at);

      layer(".as-wire", 0.05, 20);
      layer(".as-nav", 1, 45);
      layer(".as-brand", 2, 75);
      tl.fromTo(q(".as-swatch"), { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.3, stagger: 0.1, ease: "back.out(2)" }, 2.3);
      tl.to(q(".as-wire"), { autoAlpha: 0, duration: 0.5 }, 2.4);
      layer(".as-content", 3, 60);
      layer(".as-action", 4, 105);
      tl.fromTo(q(".as-ripple"), { autoAlpha: 0.8, scale: 0 }, { autoAlpha: 0, scale: 3, duration: 0.5 }, 4.6);

      // The layers settle into one flat screen and the phone turns to face the reader.
      tl.to(q(".as-phone"), { rotationY: 0, rotationX: 0, scale: 1, duration: 0.8, ease: "power2.inOut" }, 5);
      tl.to(q(".as-nav, .as-brand, .as-content, .as-action"), { z: 0, duration: 0.8, ease: "power2.inOut" }, 5);
      tl.to(q(".as-swatch"), { autoAlpha: 0, duration: 0.3 }, 5);
      tl.to(q(".as-toast"), { autoAlpha: 0, y: -30, duration: 0.35 }, 5.3);
      tl.fromTo(q(".as-badge"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.1 }, 5.5);
      tl.to({}, { duration: 0.3 }, 5.9);
  });

  return (
    <section ref={root} className={`as${preview ? " as-static" : ""}`} aria-label="How we design a mobile app">
      <div className="as-stage">
        <div className="as-text">
          <span className="c-eyebrow">{eyebrow}</span>
          <h2>{heading}</h2>
          <ol className="as-steps">
            {list.map(({ tag, title, body }, i) => (
              <li key={i} className="as-step">
                <b>{String(i + 1).padStart(2, "0")} · {tag}</b>
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>
          <div className="as-progress" aria-hidden="true">{list.map((_, i) => <span key={i}><i /></span>)}</div>
        </div>

        <div className="as-scene" aria-hidden="true">
          <div className="as-phone">
            <div className="as-body"><span className="as-notch" /></div>
            <div className="as-screen">
              <div className="as-layer as-wire">
                <span style={{ top: "9%", height: "7%" }} /><span style={{ top: "18%", height: "7%" }} /><span style={{ top: "27%", height: "25%" }} />
                <span style={{ top: "55%", height: "9%" }} /><span style={{ top: "66%", height: "9%" }} /><span style={{ top: "90%", height: "7%" }} />
              </div>

              <div className="as-layer as-nav as-top"><small>Good morning</small><strong>Book a visit</strong><Bell /></div>
              <div className="as-layer as-nav as-search"><Search /> Search services</div>
              <div className="as-layer as-nav as-tabs"><House className="as-on" /><CalendarDays /><Heart /><User /></div>

              <div className="as-layer as-brand as-feature"><small>This week</small><strong>Free first consultation</strong><em>Reserve</em></div>

              {[["Design review", "Today · 2:30 PM", "Free"], ["Strategy call", "Fri · 10:00 AM", "30 min"]].map(([name, time, note], i) => (
                <div key={name} className={`as-layer as-content as-row as-row--${i}`}><i><CalendarDays /></i><span><strong>{name}</strong><small>{time}</small></span><em>{note}</em></div>
              ))}

              <div className="as-layer as-action as-toast"><i><Check /></i><span><strong>You're booked</strong><small>We'll remind you an hour before</small></span></div>
              <div className="as-layer as-action as-button">Confirm booking<span className="as-ripple" /></div>
            </div>
          </div>
          <div className="as-swatches">{["#e50914", "#8f040b", "#f5f5f6", "#3f3f46"].map((c) => <span key={c} className="as-swatch" style={{ background: c }} />)}</div>
          <div className="as-badges"><span className="as-badge">iOS</span><span className="as-badge">Android</span></div>
        </div>
      </div>
    </section>
  );
}
