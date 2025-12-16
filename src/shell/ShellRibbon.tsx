import React from "react";
import { Link } from "react-router-dom";

type ShellRibbonProps = {
  currentPath: string;
};

type RibbonItem = {
  path: string;
  label: string;
};

const coreTabs: RibbonItem[] = [
  { path: "/watch", label: "Watch list" },
  { path: "/orders", label: "Orders" },
  { path: "/orders-result", label: "Orders result" },
  { path: "/portfolio", label: "Portfolio" },
  { path: "/own-deals", label: "Own deals" },
  { path: "/all-deals", label: "All deals" },
  { path: "/trade-pairs", label: "Trade strategies" },
  { path: "/fin-result", label: "Financial Result" },
  { path: "/securities", label: "Securities" },
  { path: "/information", label: "Information" }
];

export const ShellRibbon: React.FC<ShellRibbonProps> = ({ currentPath }) => {
  return (
    <header className="shell-ribbon">
      <div className="shell-title">SNG Trading System (Web)</div>
      <nav className="shell-tabs">
        {coreTabs.map((tab) => {
          const isActive =
            currentPath === tab.path ||
            (tab.path === "/watch" && currentPath === "/");
          return (
            <Link
              key={tab.path}
              to={tab.path}
              className={isActive ? "tab tab-active" : "tab"}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
};


