import { useState } from "react";
import { Button } from "../ui/button";
import { Card, CardCopy, CardTitle } from "../ui/card";
import { Input, Textarea } from "../ui/input";
import { Badge } from "../ui/badge";
import { SectionHeader } from "../shared/SectionHeader";
import { StatCard } from "../shared/StatCard";
import { formatTimestamp, shortenAddress } from "../../lib/utils";

export function MemberDashboard({ address, archives, traceLedger, requests, actions, profile }) {
  const [uploadForm, setUploadForm] = useState({ title: "", archiveType: "", file: null });
  const [revokeWallet, setRevokeWallet] = useState("");

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Member Capsule"
        title="Health Archive overview"
        description="Review your document catalog, respond to practitioner requests, and maintain a transparent Trace Ledger."
      />

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Health Archives" value={archives.length} />
        <StatCard label="Incoming Requests" value={requests.length} accent="linear-gradient(90deg, #5b8cff, #8be9fd)" />
        <StatCard label="Trace Ledger Entries" value={traceLedger.length} accent="linear-gradient(90deg, #4ecdc4, #8be9fd)" />
        <StatCard label="Profile Handle" value={profile?.displayName || "Member"} accent="linear-gradient(90deg, #ff6b6b, #ffb86c)" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <Card className="space-y-4">
          <CardTitle>Archive stream</CardTitle>
          <CardCopy>Your wallet `{shortenAddress(address)}` governs every release.</CardCopy>
          <div className="space-y-3">
            {archives.map((archive) => (
              <div key={archive.archiveId?.toString() || archive.archiveId} className="rounded-3xl border border-white/20 bg-white/40 p-4 dark:border-slate-800 dark:bg-slate-900/40">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{archive.title}</p>
                    <p className="text-sm text-slate-600 dark:text-slate-300">{archive.archiveType}</p>
                  </div>
                  <Badge tone="info">{archive.cid}</Badge>
                </div>
              </div>
            ))}
            {!archives.length ? <p className="text-sm text-slate-500">No Health Archives yet.</p> : null}
          </div>
        </Card>

        <Card className="space-y-4">
          <CardTitle>Upload new Health Archive</CardTitle>
          <Input
            placeholder="Archive title"
            value={uploadForm.title}
            onChange={(event) => setUploadForm((current) => ({ ...current, title: event.target.value }))}
          />
          <Input
            placeholder="Archive type"
            value={uploadForm.archiveType}
            onChange={(event) => setUploadForm((current) => ({ ...current, archiveType: event.target.value }))}
          />
          <Input type="file" onChange={(event) => setUploadForm((current) => ({ ...current, file: event.target.files?.[0] || null }))} />
          <Button
            disabled={!uploadForm.title || !uploadForm.archiveType || !uploadForm.file || actions.uploadHealthArchive.isPending}
            onClick={() =>
              actions.uploadHealthArchive.mutate({
                memberWallet: address,
                title: uploadForm.title,
                archiveType: uploadForm.archiveType,
                file: uploadForm.file
              })
            }
          >
            {actions.uploadHealthArchive.isPending ? "Uploading..." : "Publish archive"}
          </Button>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <CardTitle>Practitioner requests</CardTitle>
          {requests.map((request) => (
            <div key={request.requestId?.toString() || request.requestId} className="rounded-3xl border border-white/20 p-4 dark:border-slate-800">
              <p className="font-medium">{shortenAddress(request.practitioner)}</p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{request.note}</p>
              <div className="mt-4 flex gap-3">
                <Button
                  onClick={() => actions.respondToRequest.mutate({ requestId: request.requestId, approved: true })}
                  disabled={request.resolved || actions.respondToRequest.isPending}
                >
                  Grant
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => actions.respondToRequest.mutate({ requestId: request.requestId, approved: false })}
                  disabled={request.resolved || actions.respondToRequest.isPending}
                >
                  Decline
                </Button>
              </div>
            </div>
          ))}
          {!requests.length ? <p className="text-sm text-slate-500">No pending access requests.</p> : null}
        </Card>

        <Card className="space-y-4">
          <CardTitle>Revoke practitioner access</CardTitle>
          <Textarea
            placeholder="Paste practitioner wallet address to revoke access"
            value={revokeWallet}
            onChange={(event) => setRevokeWallet(event.target.value)}
          />
          <Button variant="secondary" onClick={() => actions.revokeAccess.mutate(revokeWallet)} disabled={!revokeWallet}>
            Revoke access
          </Button>
        </Card>
      </div>

      <Card className="space-y-4">
        <CardTitle>Trace Ledger</CardTitle>
        <div className="space-y-3">
          {traceLedger.map((entry) => (
            <div key={entry.auditId?.toString() || entry.auditId} className="flex flex-wrap items-center justify-between rounded-3xl border border-white/20 p-4 dark:border-slate-800">
              <div>
                <p className="font-medium">{entry.action}</p>
                <p className="text-sm text-slate-600 dark:text-slate-300">Actor {shortenAddress(entry.actor)}</p>
              </div>
              <p className="text-sm text-slate-500">{formatTimestamp(entry.createdAt)}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

