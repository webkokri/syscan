import { scrollToTarget } from "../lib/smooth";
import { ArrowUp, Globe } from "lucide-react";
import { Link } from "react-router-dom";
import FooterWord from "./FooterWord";
import Logo from "./Logo";
import { legal, nav, services, site, tel } from "../lib/site";

function Column({ title, links }) {
  return (
    <div>
      <h2 className="text-sm font-bold">{title}</h2>
      <ul className="mt-4 space-y-2 text-sm text-smoke">
        {links.map(([href, label]) => <li key={href}><Link to={href} className="hover:text-ember">{label}</Link></li>)}
      </ul>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="overflow-hidden border-t border-fg/10">
      <div className="wrap grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1.2fr_1fr_1fr]">
        <div>
          {site.logo ? <img src={site.logo} alt={site.name} className="h-10 w-auto" /> : <Logo />}
          <p className="mt-4 max-w-xs text-sm text-smoke">{site.description}</p>
          <p className="mt-6 text-sm text-smoke">
            {site.location}
            <a href={`mailto:${site.email}`} className="block hover:text-ember">{site.email}</a>
            {site.phones.map((p) => <a key={p} href={tel(p)} className="block hover:text-ember">{p}</a>)}
          </p>
        </div>
        <Column title="Services" links={services.map(([slug, title]) => [`/services/${slug}`, title])} />
        <Column title="Company" links={[["/", "Home"], ...nav]} />
        <Column title="Legal" links={legal} />
      </div>
      <FooterWord />
      <div className="border-t border-fg/10">
        <div className="wrap flex flex-col items-center gap-4 py-6 text-xs text-smoke md:flex-row md:justify-between">
          <p>© {new Date().getFullYear()} {site.name} All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 md:justify-end">
            <p className="footer-badge">
              <span className="footer-live" aria-hidden="true" />
              <Globe className="size-3.5 text-ember" aria-hidden="true" />
              {site.badge}
            </p>
            <Link to="/privacy-policy" className="hover:text-ember">Privacy</Link>
            <Link to="/terms-and-conditions" className="hover:text-ember">Terms</Link>
            <button type="button" className="footer-top" aria-label="Back to top" onClick={() => scrollToTarget(0)}>
              <ArrowUp className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
