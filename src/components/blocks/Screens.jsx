import { useState } from "react";
import { Link } from "react-router-dom";
import { Play } from "lucide-react";

const screens = [
  ["Roku", "Channels for the Roku Channel Store.", "Connected TV · Roku Channel Store"],
  ["Amazon Fire TV", "Apps for Fire TV streaming devices and Fire TV editions.", "Connected TV · Amazon Appstore"],
  ["LG webOS TV", "Web-technology apps for LG smart TVs.", "Connected TV · LG Content Store"],
  ["Apple CarPlay", "Glanceable, driver-safe screens on the car display.", "In the car · App Store, with Apple's CarPlay entitlement"],
  ["Android Auto", "The same idea on Android phones and cars.", "In the car · Google Play"],
];

export default function Screens() {
  const [active, setActive] = useState(0);
  const [name, text, store] = screens[active];
  const car = active > 2;
  return (
    <section className="c-section c-section--dark">
      <div className="c-split items-center">
        <div>
          <span className="c-eyebrow">Beyond the phone</span>
          <h2>One product. Every screen.</h2>
          <p>Your customers watch on the sofa and listen in the car. We build the Roku, Fire TV and LG TV apps and the CarPlay and Android Auto experiences that put your service there, on one backend and one design language.</p>
          <div className="c-tabs">
            {screens.map(([s], i) => <button key={s} type="button" aria-pressed={i === active} onClick={() => setActive(i)}>{s}</button>)}
          </div>
          <Link to="/services/connected-tv-and-car-apps" className="btn btn-red">TV &amp; in-car app development</Link>
        </div>
        <figure>
          <div key={name} className={`c-screen ${car ? "c-screen--car" : ""}`} aria-hidden="true">
            <div className="c-screen__hero"><strong>YOUR APP</strong><span>{car ? "Now playing" : "Live & on-demand, on your TV"}</span><i><Play className="size-4" fill="currentColor" /></i></div>
            <div className="c-screen__row">{Array.from({ length: car ? 4 : 5 }, (_, i) => <b key={i} />)}</div>
          </div>
          <figcaption><strong>{name}</strong> — {text}<small>{store}</small></figcaption>
        </figure>
      </div>
    </section>
  );
}
