import { Button } from "../ui/button";
import { Card, CardCopy, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { SectionHeader } from "../shared/SectionHeader";
import { StatCard } from "../shared/StatCard";
import { shortenAddress } from "../../lib/utils";

export function ControllerDashboard({ participants, traceLedger, actions }) {
  const practitioners = participants.filter((participant) => participant.role === "Practitioner");

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="System Control"
        title="Network governance dashboard"
        description="Approve practitioners, inspect participant growth, and monitor the audit-grade Trace Ledger for governance events."
      />

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Participants" value={participants.length} />
        <StatCard label="Practitioners" value={practitioners.length} accent="linear-gradient(90deg, #5b8cff, #8be9fd)" />
        <StatCard label="Approved practitioners" value={practitioners.filter((item) => item.status === "approved").length} accent="linear-gradient(90deg, #4ecdc4, #5b8cff)" />
        <StatCard label="Trace events" value={traceLedger.length} accent="linear-gradient(90deg, #ff6b6b, #ffb86c)" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="space-y-4">
          <CardTitle>Practitioner approval rail</CardTitle>
          {practitioners.map((participant) => (
            <div key={participant.wallet} className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-white/20 p-4 dark:border-slate-800">
              <div>
                <p className="font-semibold">{participant.name}</p>
                <p className="text-sm text-slate-600 dark:text-slate-300">{participant.status}</p>
                <p className="text-xs text-slate-500">{shortenAddress(participant.wallet)}</p>
              </div>
              <div className="flex gap-2">
                <Button onClick={() => actions.approvePractitioner.mutate({ wallet: participant.wallet, approved: true })}>
                  Approve
                </Button>
                <Button variant="secondary" onClick={() => actions.approvePractitioner.mutate({ wallet: participant.wallet, approved: false })}>
                  Suspend
                </Button>
              </div>
            </div>
          ))}
        </Card>

        <Card className="space-y-4">
          <CardTitle>Participant registry</CardTitle>
          <CardCopy>Unified roll-up of member, practitioner, and controller entities.</CardCopy>
          {participants.map((participant) => (
            <div key={participant.wallet} className="rounded-3xl border border-white/20 p-4 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold">{participant.name}</p>
                <Badge tone={participant.status === "approved" ? "success" : "warning"}>{participant.role}</Badge>
              </div>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{shortenAddress(participant.wallet)}</p>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
