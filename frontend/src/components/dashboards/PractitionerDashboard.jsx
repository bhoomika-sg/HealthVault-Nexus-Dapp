import { useState } from "react";
import { Button } from "../ui/button";
import { Card, CardCopy, CardTitle } from "../ui/card";
import { Input, Textarea } from "../ui/input";
import { Badge } from "../ui/badge";
import { SectionHeader } from "../shared/SectionHeader";
import { StatCard } from "../shared/StatCard";
import { shortenAddress } from "../../lib/utils";

export function PractitionerDashboard({ archives, participants, traceLedger, requests, actions, profile }) {
  const [memberWallet, setMemberWallet] = useState("");
  const [requestNote, setRequestNote] = useState("");
  const [uploadForm, setUploadForm] = useState({ memberWallet: "", title: "", archiveType: "", file: null });

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Practitioner Studio"
        title="Collaborative care cockpit"
        description="Search members by wallet, request controlled archive access, and publish new diagnostic material into the chain-backed ledger."
      />

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Approved profile" value={profile?.displayName || "Practitioner"} accent="linear-gradient(90deg, #4ecdc4, #5b8cff)" />
        <StatCard label="Accessible archives" value={archives.length} accent="linear-gradient(90deg, #5b8cff, #8be9fd)" />
        <StatCard label="Requests authored" value={requests.length} accent="linear-gradient(90deg, #ff6b6b, #ffb86c)" />
        <StatCard label="Trace Ledger entries" value={traceLedger.length} accent="linear-gradient(90deg, #8be9fd, #4ecdc4)" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4">
          <CardTitle>Request member access</CardTitle>
          <Input placeholder="Member wallet" value={memberWallet} onChange={(event) => setMemberWallet(event.target.value)} />
          <Textarea placeholder="Clinical note for access request" value={requestNote} onChange={(event) => setRequestNote(event.target.value)} />
          <Button disabled={!memberWallet || !requestNote} onClick={() => actions.requestAccess.mutate({ memberWallet, note: requestNote })}>
            Dispatch access request
          </Button>
        </Card>

        <Card className="space-y-4">
          <CardTitle>Upload diagnosis or prescription</CardTitle>
          <Input
            placeholder="Member wallet"
            value={uploadForm.memberWallet}
            onChange={(event) => setUploadForm((current) => ({ ...current, memberWallet: event.target.value }))}
          />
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
            disabled={!uploadForm.memberWallet || !uploadForm.title || !uploadForm.archiveType || !uploadForm.file}
            onClick={() => actions.uploadHealthArchive.mutate(uploadForm)}
          >
            Publish practitioner archive
          </Button>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <Card className="space-y-4">
          <CardTitle>Accessible Health Archives</CardTitle>
          {archives.map((archive) => (
            <div key={archive.archiveId?.toString() || archive.archiveId} className="rounded-3xl border border-white/20 bg-white/40 p-4 dark:border-slate-800 dark:bg-slate-900/40">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">{archive.title}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-300">{archive.archiveType}</p>
                  <p className="mt-1 text-xs text-slate-500">Member {shortenAddress(archive.member || archive.memberWallet)}</p>
                </div>
                <Badge tone="info">{archive.cid}</Badge>
              </div>
            </div>
          ))}
          {!archives.length ? <p className="text-sm text-slate-500">No member archives currently accessible.</p> : null}
        </Card>

        <Card className="space-y-4">
          <CardTitle>Member directory snapshot</CardTitle>
          <CardCopy>Use wallet identifiers directly for on-chain requests.</CardCopy>
          {participants
            .filter((participant) => participant.role === "Member")
            .map((participant) => (
              <div key={participant.wallet} className="rounded-3xl border border-white/20 p-4 dark:border-slate-800">
                <p className="font-semibold">{participant.name}</p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{shortenAddress(participant.wallet)}</p>
              </div>
            ))}
        </Card>
      </div>
    </div>
  );
}

