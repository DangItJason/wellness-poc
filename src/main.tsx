import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/fraunces/wght-italic.css";
import "@fontsource-variable/manrope";
import "./styles.css";
import { Layout } from "./components/Layout";
import { Learn, ArticlePage, NotFound } from "./pages-editorial";
import {
  Home,
  Assessments,
  Assessment,
  PrimaryCare,
  HealthOverview,
} from "./pages-main";
import { Results } from "./pages-results";
import { V2App } from "./v2/App";
import { useLocation } from "react-router-dom";
import "./versions.css";
import { Membership } from "./Membership";
import { CompareVersions } from "./CompareVersions";
import { reviewKey, reviewStorage } from "./review";
import "./v3/directory.css";

function VersionedApp() {
  const { pathname } = useLocation();
  if (/^\/compare-versions\/?$/.test(pathname))
    return window.self === window.top ? (
      <CompareVersions />
    ) : (
      <p>Open the comparison in its own tab.</p>
    );
  if (pathname === "/v3" || pathname.startsWith("/v3/"))
    return <V2App key="v3" v3 />;
  return pathname === "/v2" || pathname.startsWith("/v2/") ? (
    <V2App />
  ) : (
    <App />
  );
}
function App() {
  const [saved, setSaved] = useState<string[]>(() => {
    try {
      const value = JSON.parse(
        reviewStorage().getItem(reviewKey("brand-reading-list")) || "[]",
      );
      return Array.isArray(value)
        ? value.filter((v: unknown) => typeof v === "string")
        : [];
    } catch {
      return [];
    }
  });
  const [announcement, setAnnouncement] = useState("");
  useEffect(() => {
    try {
      reviewStorage().setItem(
        reviewKey("brand-reading-list"),
        JSON.stringify(saved),
      );
    } catch {
      /* Browsing remains available if storage is blocked. */
    }
  }, [saved]);
  function toggle(id: string) {
    const active = saved.includes(id);
    setSaved((prev) => (active ? prev.filter((x) => x !== id) : [...prev, id]));
    setAnnouncement(
      active
        ? "Article removed from saved stories."
        : "Article saved to your reading list.",
    );
  }
  const reading = { saved, toggle };
  return (
    <Layout>
      <div role="status" className="sr-only">
        {announcement}
      </div>
      <Routes>
        <Route path="/" element={<Home {...reading} />} />
        <Route path="/learn" element={<Learn {...reading} />} />
        <Route path="/learn/:slug" element={<ArticlePage {...reading} />} />
        <Route path="/assessments" element={<Assessments />} />
        <Route path="/assessments/:type" element={<Assessment />} />
        <Route path="/my-health" element={<HealthOverview />} />
        <Route path="/my-health/:type" element={<Results />} />
        <Route
          path="/membership"
          element={
            <div className="panacea-v2">
              <Membership />
            </div>
          }
        />
        <Route path="/primary-care" element={<PrimaryCare />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
const base = import.meta.env.BASE_URL.replace(/\/$/, "");
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter basename={base || "/"}>
      <VersionedApp />
    </BrowserRouter>
  </React.StrictMode>,
);
