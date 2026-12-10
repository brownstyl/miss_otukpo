import { motion } from "framer-motion";
import { lazy, Suspense, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

const DemoControlPanel = lazy(() =>
  import("@/features/admin/DemoControlPanel").then((module) => ({
    default: module.DemoControlPanel,
  })),
);

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);

  return null;
}

export function AppShell() {
  const { pathname } = useLocation();

  return (
    <div className="flex min-h-screen flex-col bg-ivory-50">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-forest-900 focus:px-4 focus:py-2 focus:text-ivory-50"
      >
        Skip to content
      </a>
      <ScrollToTop />
      <SiteHeader />
      <motion.main
        key={pathname}
        id="main"
        className="flex-1"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
      >
        <Outlet />
      </motion.main>
      <SiteFooter />
      <Suspense fallback={null}>
        <DemoControlPanel />
      </Suspense>
    </div>
  );
}
