import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown, Menu, X } from "lucide-react";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import { nav, services, site } from "../lib/site";

export default function Header() {
  const [open, setOpen] = useState(false);
  const path = useLocation().pathname;
  const close = () => { setOpen(false); document.activeElement?.blur(); };
  const link = "hover:text-ember aria-[current=page]:text-fg aria-[current=page]:underline aria-[current=page]:decoration-red aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8";

  return (
    <header className="fixed inset-x-0 top-0 z-50 pt-3">
      <div className="wrap rounded-2xl border border-fg/10 bg-ink/85 px-4 backdrop-blur-xl">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link to="/" aria-label="SysCan home" onClick={close}>{site.logo ? <img src={site.logo} alt={site.name} className="h-9 w-auto" /> : <Logo />}</Link>
          <nav aria-label="Main" className="hidden items-center gap-5 text-sm font-semibold text-fg/70 xl:flex">
            {nav.map(([href, label]) => {
              const item = <Link to={href} onClick={close} aria-current={path.startsWith(href) ? "page" : undefined} className={`${link} flex items-center gap-1 py-5`}>{label}{href === "/services" && <ChevronDown className="size-3.5" />}</Link>;
              if (href !== "/services") return <span key={href}>{item}</span>;
              return (
                <div key={href} className="group relative">
                  {item}
                  <div className="invisible absolute left-0 top-full w-64 rounded-2xl border border-fg/10 bg-panel p-2 opacity-0 shadow-2xl transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                    {services.map(([slug, title]) => <Link key={slug} to={`/services/${slug}`} onClick={close} className="block rounded-lg px-3 py-2 hover:bg-tint hover:text-ember">{title}</Link>)}
                  </div>
                </div>
              );
            })}
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-nav" aria-label="Menu" className="grid size-10 place-items-center xl:hidden">
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {open && (
          <nav id="mobile-nav" aria-label="Mobile" className="flex max-h-[70vh] flex-col overflow-y-auto pb-3 font-semibold xl:hidden">
            {[["/", "Home"], ...nav].map(([href, label]) => <Link key={href} to={href} onClick={close} className="border-t border-fg/10 py-3">{label}</Link>)}
          </nav>
        )}
      </div>
    </header>
  );
}
