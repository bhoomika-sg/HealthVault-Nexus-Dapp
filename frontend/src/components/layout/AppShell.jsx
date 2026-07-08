import { useMemo } from "react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { Moon, SunMedium } from "lucide-react";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { shortenAddress } from "../../lib/utils";

export function AppShell({ darkMode, onToggleTheme, contractLabel, address, children }) {
  const shellClasses = useMemo(
    () =>
      darkMode
        ? "min-h-screen bg-mesh-dark text-white"
        : "min-h-screen bg-mesh text-slate-900",
    [darkMode]
  );

  return (
    <div className={shellClasses}>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col gap-5 rounded-[2rem] border border-white/20 bg-white/20 p-6 shadow-panel backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/40">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-aurora">HealthVault Nexus</p>
              <h1 className="mt-2 text-3xl font-semibold">Blockchain Health Archive Command Center</h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
                A premium local-development DApp for member-controlled records, practitioner collaboration, and verifiable Trace Ledger activity.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Badge tone="info">{contractLabel}</Badge>
              <Badge>{shortenAddress(address)}</Badge>
              <Button variant="secondary" onClick={onToggleTheme} className="gap-2">
                {darkMode ? <SunMedium size={16} /> : <Moon size={16} />}
                {darkMode ? "Light Surface" : "Night Surface"}
              </Button>
              <ConnectButton />
            </div>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}

