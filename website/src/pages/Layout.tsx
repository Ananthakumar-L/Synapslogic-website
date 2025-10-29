import { Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { recordPageVisit } from "@/utils/analytics";

const Layout = () => {
  const location = useLocation();

  useEffect(() => {
    // Record a page visit for analytics whenever the route changes.
    recordPageVisit(location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default Layout;