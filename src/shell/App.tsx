import React from "react";
import { Routes, Route, Navigate, useLocation, Link } from "react-router-dom";
import { ShellRibbon } from "./ShellRibbon";
import { WatchPage } from "../views/WatchPage";
import { OrdersPage } from "../views/OrdersPage";
import { OrdersResultPage } from "../views/OrdersResultPage";
import { PortfolioPage } from "../views/PortfolioPage";
import { OwnDealsPage } from "../views/OwnDealsPage";
import { AllDealsPage } from "../views/AllDealsPage";
import { TradePairsPage } from "../views/TradePairsPage";
import { FinResultPage } from "../views/FinResultPage";
import { SecuritiesPage } from "../views/SecuritiesPage";
import { InformationPage } from "../views/InformationPage";

export const App: React.FC = () => {
  const location = useLocation();

  return (
    <div className="app-root">
      <ShellRibbon currentPath={location.pathname} />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Navigate to="/watch" replace />} />
          <Route path="/watch" element={<WatchPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/orders-result" element={<OrdersResultPage />} />
          <Route path="/portfolio" element={<PortfolioPage />} />
          <Route path="/own-deals" element={<OwnDealsPage />} />
          <Route path="/all-deals" element={<AllDealsPage />} />
          <Route path="/trade-pairs" element={<TradePairsPage />} />
          <Route path="/fin-result" element={<FinResultPage />} />
          <Route path="/securities" element={<SecuritiesPage />} />
          <Route path="/information" element={<InformationPage />} />
          <Route
            path="*"
            element={
              <div className="not-found">
                <h1>Not Found</h1>
                <p>Route {location.pathname} is not defined.</p>
                <Link to="/watch">Go to Watch list</Link>
              </div>
            }
          />
        </Routes>
      </main>
    </div>
  );
};


