import React, { Suspense, lazy, useEffect } from "react";
import { Switch, Route, useLocation } from "wouter";
import { CMSProvider, useCMS } from "./components/CMSContext";
import { ScrollToTop } from "./components/ScrollToTop";
import { Home } from "./pages/Home";

const About = lazy(() => import("./pages/About").then((m) => ({ default: m.About })));
const ServicesList = lazy(() => import("./pages/ServicesList").then((m) => ({ default: m.ServicesList })));
const ServiceDetails = lazy(() => import("./pages/ServiceDetails").then((m) => ({ default: m.ServiceDetails })));
const Portfolio = lazy(() => import("./pages/Portfolio").then((m) => ({ default: m.Portfolio })));
const Pricing = lazy(() => import("./pages/Pricing").then((m) => ({ default: m.Pricing })));
const Contact = lazy(() => import("./pages/Contact").then((m) => ({ default: m.Contact })));
const Faq = lazy(() => import("./pages/Faq").then((m) => ({ default: m.Faq })));
const Blog = lazy(() => import("./pages/Blog").then((m) => ({ default: m.Blog })));
const BlogPost = lazy(() => import("./pages/BlogPost").then((m) => ({ default: m.BlogPost })));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard").then((m) => ({ default: m.AdminDashboard })));
const Policy = lazy(() => import("./pages/Policy").then((m) => ({ default: m.Policy })));
const Sitemap = lazy(() => import("./pages/Sitemap").then((m) => ({ default: m.Sitemap })));
const CustomPage = lazy(() => import("./pages/CustomPage").then((m) => ({ default: m.CustomPage })));
const NotFound = lazy(() => import("./pages/NotFound").then((m) => ({ default: m.NotFound })));

const normalizeRoutePath = (path: string) => {
  const clean = (path || "/").split("?")[0].split("#")[0].trim().toLowerCase();
  if (!clean || clean === "/") return "/";
  return clean.startsWith("/") ? clean.replace(/\/+$/, "") : `/${clean.replace(/\/+$/, "")}`;
};

const RedirectResolver: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { data: cms } = useCMS();
  const [location, setLocation] = useLocation();

  const currentNorm = normalizeRoutePath(location);
  const matchedRule = (cms.redirects || []).find((rule) => {
    if (rule.enabled === false) return false;
    const fromNorm = normalizeRoutePath(rule.from);
    const toNorm = rule.to.startsWith("http") ? rule.to : normalizeRoutePath(rule.to);
    return fromNorm === currentNorm && fromNorm !== toNorm;
  });

  useEffect(() => {
    if (!matchedRule) return;
    if (/^https?:\/\//i.test(matchedRule.to)) {
      window.location.replace(matchedRule.to);
    } else {
      const target = normalizeRoutePath(matchedRule.to);
      setLocation(target, { replace: true });
    }
  }, [matchedRule, setLocation]);

  if (matchedRule) {
    return <div className="min-h-screen bg-white" />;
  }

  return <>{children}</>;
};

export default function App() {
  return (
    <CMSProvider>
      <ScrollToTop />
      <RedirectResolver>
        <Suspense fallback={<div className="min-h-screen bg-white" />}>
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/about" component={About} />
            <Route path="/about/our-story" component={About} />
            <Route path="/about/our-team" component={About} />
            <Route path="/about/why-choose-us" component={About} />
            <Route path="/about/awards" component={About} />
            <Route path="/services" component={ServicesList} />
            <Route path="/services/:slug" component={ServiceDetails} />
            <Route path="/portfolio" component={Portfolio} />
            <Route path="/pricing" component={Pricing} />
            <Route path="/pricing/:category" component={Pricing} />
            <Route path="/contact" component={Contact} />
            <Route path="/faq" component={Faq} />
            <Route path="/testimonials" component={Faq} />
            <Route path="/blog" component={Blog} />
            <Route path="/blog/:slug" component={BlogPost} />
            <Route path="/privacy-policy" component={Policy} />
            <Route path="/terms-of-service" component={Policy} />
            <Route path="/privacy" component={Policy} />
            <Route path="/terms" component={Policy} />
            <Route path="/admin" component={AdminDashboard} />
            <Route path="/sitemap" component={Sitemap} />
            <Route path="/page/:slug" component={CustomPage} />
            <Route path="/:slug" component={CustomPage} />
            <Route component={NotFound} />
          </Switch>
        </Suspense>
      </RedirectResolver>
    </CMSProvider>
  );
}

