export const site = {
  name: "SysCan Inc.",
  email: "info@syscan.ca",
  phones: ["+1-604-655-1283", "+1-431-688-4400"],
  location: "Ontario, Canada",
  description: "We build software and look after cloud, security and IT for businesses worldwide.",
  badge: "Federally registered · Serving clients worldwide",
  logo: "",
  accent: "",
  css: "",
};

export const tel = (p) => `tel:${p.replace(/-/g, "")}`;

export const services = [
  ["custom-software-development", "Custom Software Development"],
  ["web-and-mobile-apps", "Web & Mobile Apps"],
  ["connected-tv-and-car-apps", "TV & In-Car Apps"],
  ["cloud-and-devops", "Cloud & DevOps"],
  ["managed-it-support", "Managed IT & Support"],
  ["cybersecurity", "Cybersecurity"],
  ["ai-and-automation", "AI & Automation"],
  ["data-and-analytics", "Data & Analytics"],
  ["it-consulting", "IT Consulting & Strategy"],
];

export const nav = [
  ["/about-us", "About us"],
  ["/services", "Services"],
  ["/portfolio", "Portfolio"],
  ["/hire-developers", "Hire talent"],
  ["/brand-reputation-management", "Brand reputation"],
  ["/blog", "Blog"],
  ["/contact-us", "Contact us"],
];

export const legal = [
  ["/privacy-policy", "Privacy Policy"],
  ["/terms-and-conditions", "Terms & Conditions"],
  ["/disclaimer", "Disclaimer"],
  ["/payment-and-refund-policy", "Payment & Refund Policy"],
];

/** Pages changed in the CMS, filled in at start-up. */
export const cms = { pages: [] };

/** Replaces the built-in settings with the ones saved in Studio CMS. Without the server, the built-in ones stay. */
export async function loadSite() {
  const res = await fetch("/api/site", { signal: AbortSignal.timeout(2500) });
  if (!res.ok || !res.headers.get("content-type")?.includes("json")) return;
  const { settings, pages } = await res.json();
  cms.pages = pages;
  for (const [key, value] of Object.entries(settings)) if (key in site && value?.length) site[key] = value;
  if (settings.nav?.length) nav.splice(0, nav.length, ...settings.nav);

  const root = document.documentElement.style;
  if (/^#[0-9a-f]{6}$/i.test(site.accent)) for (const name of ["--color-red", "--color-ember"]) root.setProperty(name, site.accent);
  if (site.css) document.head.appendChild(Object.assign(document.createElement("style"), { textContent: site.css }));
}
