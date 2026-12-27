/** Sun/moon switch. The icon is drawn from the current theme by CSS, so it never flashes. */
export default function ThemeToggle() {
  const toggle = () => {
    const light = document.documentElement.classList.toggle("light");
    try { localStorage.setItem("theme", light ? "light" : "dark"); } catch {}
  };

  return (
    <button onClick={toggle} aria-label="Switch between light and dark mode" title="Light / dark mode" className="theme-toggle">
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
        <g className="sun" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="12" r="4.5" fill="currentColor" />
          <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
        </g>
        <g className="moon" fill="currentColor">
          <path d="M20 14.5A8.5 8.5 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500Z" />
          <circle className="star" cx="16.5" cy="5" r="1.2" />
          <circle className="star" cx="20" cy="9" r=".8" style={{ animationDelay: "-1s" }} />
        </g>
      </svg>
    </button>
  );
}
