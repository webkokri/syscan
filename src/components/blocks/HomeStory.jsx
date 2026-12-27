import { useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarCheck, Heart, Mail, MapPin, Megaphone, Phone, Search, Star } from "lucide-react";
import gsap from "gsap";
import useStory from "./useStory";
import { scrollToTarget } from "../../lib/smooth";
import "./app-story.css";
import "./home-story.css";

const steps = [
  ["The problem", "Your customers are looking. Can they find you?", "Someone nearby searches for what you do. If you're not there, they book with whoever is."],
  ["Website", "First, a proper front door", "A quick, clear website that works on any phone and makes booking the easy next step."],
  ["SEO", "Then people can find it", "We sort out the pages, speed and local details that search engines look for."],
  ["Marketing", "Now more people hear about you", "Social posts and campaigns put you in front of people before they even search."],
  ["Lead management", "No enquiry gets lost", "Calls, forms and messages land in one list, so someone always follows up."],
  ["Growth", "Ready for your turn?", "You see what's bringing people in, and put your money where it works."],
];

const rivals = ["Another clinic", "A clinic across town", "A directory listing"];
const Result = ({ name, mine }) => (
  <div className={`hs-card hs-result hs-in${mine ? " hs-mine" : ""}`}><i><MapPin /></i><span><strong>{name}</strong><u /></span>{mine && <em>Book</em>}</div>
);
const Query = () => <div className="hs-card hs-query hs-in"><Search /> clinic near me</div>;

/** A made-up local clinic goes from hard to find to fully booked as the page scrolls. */
export const homeStoryDefaults = {
  eyebrow: "From unnoticed to fully booked",
  heading: "Follow a local clinic as it grows",
  steps: steps.map(([tag, title, body]) => ({ tag, title, body })),
};

export default function HomeStory(props) {
  const { eyebrow, heading, steps: list, preview } = { ...homeStoryDefaults, ...props };
  const root = useRef(null);

  useStory(root, (tl) => {
    const panels = [...root.current.querySelectorAll(".hs-panel")];
    gsap.set(panels.slice(1), { autoAlpha: 0 });
    gsap.set(root.current.querySelector(".hs-board"), { rotationY: -14, rotationX: 6 });

    panels.forEach((panel, i) => {
      const parts = panel.querySelectorAll(".hs-in");
      // The first screen is already there when the story starts.
      if (!i) return;
      tl.to(panels[i - 1], { autoAlpha: 0, y: -40, duration: 0.25 }, i - 0.1).to(panel, { autoAlpha: 1, duration: 0.2 }, i);
      tl.fromTo(parts, { autoAlpha: 0, y: 60, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.3, stagger: 0.45 / parts.length }, i + 0.05);
    });
    tl.fromTo(root.current.querySelector(".hs-missing"), { autoAlpha: 0, scale: 0.7 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, 0.25);
    tl.fromTo(root.current.querySelectorAll(".hs-bars b"), { scaleY: 0 }, { scaleY: 1, duration: 0.4, stagger: 0.06 }, 5.2);
    tl.to(root.current.querySelector(".hs-board"), { rotationY: 0, rotationX: 0, duration: 0.8, ease: "power2.inOut" }, 5);
    tl.to({}, { duration: 0.2 }, 5.9);
  });

  return (
    <section ref={root} className={`as hs${preview ? " as-static" : ""}`} aria-label="How we help a business grow">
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
          <div className="hs-actions">
            <Link to="/contact-us" className="btn btn-red">Get a free consultation <ArrowRight className="size-4" /></Link>
            <button type="button" className="hs-skip" onClick={() => scrollToTarget(root.current.nextElementSibling)}>Skip the story</button>
          </div>
        </div>

        <div className="hs-scene" aria-hidden="true">
          <div className="hs-board">
            <div className="hs-panel">
              <Query />
              {rivals.map((n) => <Result key={n} name={n} />)}
              <div className="hs-card hs-missing">Your clinic? Not here.</div>
            </div>

            <div className="hs-panel">
              <div className="hs-card hs-site hs-in">
                <div className="hs-bar"><b /><b /><b /><span>your-clinic.example</span></div>
                <div className="hs-banner hs-in"><strong>Your Clinic</strong><small>Care close to home</small><em>Book a visit</em></div>
                <div className="hs-tiles">{["Check-ups", "Physio", "Walk-ins"].map((n) => <span key={n} className="hs-in">{n}</span>)}</div>
              </div>
              <div className="hs-card hs-mobile hs-in"><strong>Your Clinic</strong><u /><u /><em>Book</em></div>
            </div>

            <div className="hs-panel">
              <Query />
              <Result name="Your Clinic" mine />
              {rivals.slice(0, 2).map((n) => <Result key={n} name={n} />)}
              <div className="hs-card hs-stars hs-in">{[0, 1, 2, 3, 4].map((i) => <Star key={i} />)} <span>Reviews that build trust</span></div>
            </div>

            <div className="hs-panel hs-social">
              {[[Heart, "Social post", "Flu shot clinic this week"], [Megaphone, "Local ad", "Now taking new patients"], [Mail, "Email", "Time for your check-up?"]].map(([Icon, tag, line]) => (
                <div key={tag} className="hs-card hs-post hs-in"><i><Icon /></i><span><small>{tag}</small><strong>{line}</strong></span></div>
              ))}
              <div className="hs-crowd">{Array.from({ length: 9 }, (_, i) => <b key={i} className="hs-in" />)}</div>
            </div>

            <div className="hs-panel">
              <div className="hs-card hs-head hs-in"><strong>Enquiries</strong><small>Everything in one place</small></div>
              {[[Phone, "Phone call", "Asked about physio", "Booked"], [Mail, "Website form", "New patient", "Replied"], [Heart, "Social message", "Opening hours?", "New"], [CalendarCheck, "Online booking", "Check-up, Friday", "Booked"]].map(([Icon, from, what, status]) => (
                <div key={from} className="hs-card hs-lead hs-in"><i><Icon /></i><span><strong>{from}</strong><small>{what}</small></span><em className={status === "Booked" ? "hs-done" : undefined}>{status}</em></div>
              ))}
            </div>

            <div className="hs-panel hs-final">
              <div className="hs-card hs-chart hs-in">
                <strong>Your Clinic: bookings</strong><small>Illustrative example</small>
                <div className="hs-bars">{[18, 27, 38, 52, 68, 90].map((h) => <b key={h} style={{ height: `${h}%` }} />)}</div>
              </div>
              <div className="hs-tags">{["Website", "SEO", "Marketing", "Leads"].map((n) => <span key={n} className="hs-card hs-in">{n}</span>)}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
