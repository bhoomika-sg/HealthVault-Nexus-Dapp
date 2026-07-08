import { useEffect, useState } from "react";
import { Activity, DatabaseZap, FileClock, ShieldCheck } from "lucide-react";
import { useAccount } from "wagmi";
import { AppShell } from "./components/layout/AppShell";
import { ControllerDashboard } from "./components/dashboards/ControllerDashboard";
import { MemberDashboard } from "./components/dashboards/MemberDashboard";
import { PractitionerDashboard } from "./components/dashboards/PractitionerDashboard";
import { OnboardingPanel } from "./components/shared/OnboardingPanel";
import { StatCard } from "./components/shared/StatCard";
import { Card, CardCopy, CardTitle } from "./components/ui/card";
import { Badge } from "./components/ui/badge";
import {
  useContractCatalog,
  useHealthVaultActions,
  useMemberArchives,
  useParticipants,
  usePractitionerArchives,
  useTraceLedger,
  useWalletRole
} from "./hooks/useHealthVault";
import { roleLabel, shortenAddress } from "./lib/utils";

function HeroGrid({ catalog }) {
  const items = [
    { icon: ShieldCheck, label: "Controlled sharing", copy: "Members explicitly grant or revoke practitioner access." },
    { icon: DatabaseZap, label: "CID-backed archives", copy: "Every Health Archive points at an IPFS/Web3.Storage record." },
    { icon: FileClock, label: "Trace Ledger", copy: "Actions are evented and queryable for presentation-ready audits." },
    { icon: Activity, label: "Local-first demo flow", copy: "Built for Hardhat localhost and Polygon Amoy progression." }
  ];

  return (
    <div className="mb-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label}>
          <item.icon size={20} className="text-aurora" />
          <CardTitle className="mt-4 text-base">{item.label}</CardTitle>
          <CardCopy className="mt-2">{item.copy}</CardCopy>
        </Card>
      ))}
      <Card className="md:col-span-2 xl:col-span-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>Deployment status</CardTitle>
            <CardCopy className="mt-2">Syncs from Hardhat deployment scripts into both frontend and backend contract catalogs.</CardCopy>
          </div>
          <div className="flex gap-2">
            <Badge tone={catalog?.address ? "success" : "warning"}>{catalog?.address ? "Contract ready" : "Awaiting deployment"}</Badge>
            <Badge>{catalog?.network || "localhost"}</Badge>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default function App() {
  const { address, isConnected } = useAccount();
  const [darkMode, setDarkMode] = useState(true);
  const { data: catalog } = useContractCatalog();
  const { data: participants = [] } = useParticipants();
  const { data: walletRole } = useWalletRole();
  const { data: archives = [] } = useMemberArchives(address);
  const { data: practitionerArchives = [] } = usePractitionerArchives();
  const { data: traceLedger = [] } = useTraceLedger(address);
  const actions = useHealthVaultActions();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  const currentRoleLabel = roleLabel(walletRole?.role);
  const currentProfile = walletRole?.snapshot?.[1] || {};
  const memberRequests = walletRole?.memberRequests || [];
  const practitionerRequests = walletRole?.practitionerRequests || [];

  const roleDashboard = () => {
    if (currentRoleLabel === "Member") {
      return (
        <MemberDashboard
          address={address}
          archives={archives}
          traceLedger={walletRole?.traceLedger || traceLedger}
          requests={memberRequests}
          actions={actions}
          profile={currentProfile}
        />
      );
    }

    if (currentRoleLabel === "Practitioner") {
      return (
        <PractitionerDashboard
          archives={practitionerArchives}
          participants={participants}
          traceLedger={walletRole?.traceLedger || traceLedger}
          requests={practitionerRequests}
          actions={actions}
          profile={currentProfile}
        />
      );
    }

    if (currentRoleLabel === "System Controller") {
      return <ControllerDashboard participants={participants} traceLedger={walletRole?.traceLedger || traceLedger} actions={actions} />;
    }

    return <OnboardingPanel onSubmit={(payload) => actions.onboarding.mutate(payload)} loading={actions.onboarding.isPending} />;
  };

  return (
    <AppShell
      darkMode={darkMode}
      onToggleTheme={() => setDarkMode((current) => !current)}
      contractLabel={catalog?.address ? shortenAddress(catalog.address) : "No deployment yet"}
      address={address}
    >
      <HeroGrid catalog={catalog} />

      <div className="mb-8 grid gap-4 md:grid-cols-3">
        <StatCard label="Wallet status" value={isConnected ? "Connected" : "Disconnected"} />
        <StatCard label="Detected role" value={currentRoleLabel} accent="linear-gradient(90deg, #4ecdc4, #5b8cff)" />
        <StatCard label="Last transaction" value={actions.lastHash ? shortenAddress(actions.lastHash) : "Awaiting activity"} accent="linear-gradient(90deg, #ff6b6b, #ffb86c)" />
      </div>

      {!isConnected ? (
        <Card>
          <CardTitle>Connect a wallet to begin</CardTitle>
          <CardCopy className="mt-2">
            Use a Hardhat account in MetaMask for local development or switch to Polygon Amoy after deploying the contract there.
          </CardCopy>
        </Card>
      ) : (
        roleDashboard()
      )}
    </AppShell>
  );
}
