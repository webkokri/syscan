import { lazy, Suspense, useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Page from "./components/Page";
import { scrollToTarget } from "./lib/smooth";

// The editor and its libraries are only downloaded by whoever opens /admin.
const AdminApp = lazy(() => import("./admin/AdminApp"));

/** On navigation, jumps to the #section in the address, or to the top. */
function ScrollManager() {
  const { pathname, hash, key } = useLocation();
  // Before paint, so a new page never flashes at the old scroll position.
  useLayoutEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    scrollToTarget(target || 0, { immediate: true });
  }, [pathname, hash, key]);
  return null;
}

export default function App() {
  const path = useLocation().pathname.replace(/(.)\/+$/, "$1");
  if (path === "/admin" || path.startsWith("/admin/")) return <Suspense fallback={null}><AdminApp /></Suspense>;
  return (
    <>
      <ScrollManager />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-red focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
      <Header />
      <main id="main"><Page key={path} path={path} /></main>
      <Footer />
    </>
  );
}
