import { useState } from "react";
import { Stethoscope, UserRound } from "lucide-react";
import { Button } from "../ui/button";
import { Card, CardCopy, CardTitle } from "../ui/card";
import { Input } from "../ui/input";

const roleOptions = [
  { id: "member", title: "Member", copy: "Create a self-managed archive and approve practitioners case-by-case.", icon: UserRound },
  { id: "practitioner", title: "Practitioner", copy: "Request access, publish diagnoses, and collaborate with members.", icon: Stethoscope }
];

export function OnboardingPanel({ onSubmit, loading }) {
  const [form, setForm] = useState({
    role: "member",
    displayName: "",
    specialty: "",
    metadataURI: ""
  });

  return (
    <Card className="space-y-6">
      <div>
        <CardTitle>Role-aware wallet onboarding</CardTitle>
        <CardCopy className="mt-2">
          Register this wallet inside HealthVault Nexus. Members and practitioners can self-onboard; the deployer wallet starts as the System Controller automatically.
        </CardCopy>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {roleOptions.map((option) => {
          const Icon = option.icon;
          const active = form.role === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => setForm((current) => ({ ...current, role: option.id }))}
              className={`rounded-3xl border p-4 text-left transition ${active ? "border-aurora bg-aurora/10" : "border-white/30 bg-white/40 dark:border-slate-800 dark:bg-slate-950/30"}`}
            >
              <Icon className="mb-4" size={20} />
              <p className="font-semibold">{option.title}</p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{option.copy}</p>
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Input
          placeholder="Display name"
          value={form.displayName}
          onChange={(event) => setForm((current) => ({ ...current, displayName: event.target.value }))}
        />
        <Input
          placeholder="Profile metadata URI"
          value={form.metadataURI}
          onChange={(event) => setForm((current) => ({ ...current, metadataURI: event.target.value }))}
        />
      </div>

      {form.role === "practitioner" ? (
        <Input
          placeholder="Specialty"
          value={form.specialty}
          onChange={(event) => setForm((current) => ({ ...current, specialty: event.target.value }))}
        />
      ) : null}

      <Button
        onClick={() => onSubmit(form)}
        disabled={loading || !form.displayName || !form.metadataURI || (form.role === "practitioner" && !form.specialty)}
      >
        {loading ? "Submitting..." : "Initialize wallet role"}
      </Button>
    </Card>
  );
}
