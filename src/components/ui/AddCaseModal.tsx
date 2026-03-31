"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { genUUID } from "@/lib/utils";
import type { CaseFormState } from "@/types";
import {
  WAGE_LEVELS,
  CAP_TYPES,
  LOTTERY_STATUSES,
  PROCESSING_STATUSES,
  FINAL_STATUSES,
} from "@/types";

const DEFAULT: CaseFormState = {
  email:            "",
  employer:         "",
  consultant:       "",
  wageLevel:        "Level III",
  capType:          "Regular Cap",
  lotteryStatus:    "Pending",
  processingStatus: "Not Started",
  finalStatus:      "Pending",
  selectionDate:    "",
  notes:            "",
};

interface AddCaseModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (payload: CaseFormState & { userId: string }) => Promise<unknown>;
}

export function AddCaseModal({ open, onClose, onCreate }: AddCaseModalProps) {
  const [form,    setForm]    = useState<CaseFormState>(DEFAULT);
  const [saving,  setSaving]  = useState(false);
  const [error,   setError]   = useState<string | null>(null);

  const set = (key: keyof CaseFormState, val: string) =>
    setForm((f) => ({ ...f, [key]: val }));

  const handleSubmit = async () => {
    if (!form.employer.trim()) { setError("Employer is required."); return; }
    setSaving(true);
    setError(null);
    try {
      await onCreate({ ...form, userId: genUUID() });
      setForm(DEFAULT);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create case.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Add Your Case">
      <div className="flex flex-col gap-4">
        <Input
          label="Employer *"
          placeholder="Google LLC"
          value={form.employer}
          onChange={(e) => set("employer", e.target.value)}
        />
        <Input
          label="Consultant"
          placeholder="Fragomen Del Rey"
          value={form.consultant}
          onChange={(e) => set("consultant", e.target.value)}
        />
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Wage Level"
            value={form.wageLevel}
            options={WAGE_LEVELS.map((w) => ({ value: w, label: w }))}
            onChange={(e) => set("wageLevel", e.target.value)}
          />
          <Select
            label="Cap Type"
            value={form.capType}
            options={CAP_TYPES.map((c) => ({ value: c, label: c }))}
            onChange={(e) => set("capType", e.target.value)}
          />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Select
            label="Lottery"
            value={form.lotteryStatus}
            options={LOTTERY_STATUSES.map((s) => ({ value: s, label: s }))}
            onChange={(e) => set("lotteryStatus", e.target.value)}
          />
          <Select
            label="Processing"
            value={form.processingStatus}
            options={PROCESSING_STATUSES.map((s) => ({ value: s, label: s }))}
            onChange={(e) => set("processingStatus", e.target.value)}
          />
          <Select
            label="Final Status"
            value={form.finalStatus}
            options={FINAL_STATUSES.map((s) => ({ value: s, label: s }))}
            onChange={(e) => set("finalStatus", e.target.value)}
          />
        </div>
        <Input
          label="Notes"
          placeholder="Any context about your case…"
          value={form.notes}
          onChange={(e) => set("notes", e.target.value)}
        />

        {error && <p className="text-xs text-red-400">{error}</p>}

        <div className="flex gap-3 justify-end pt-1">
          <button
            onClick={onClose}
            style={{ color: "#7b7b9d", border: "1px solid #7b7b9d" }}
            className="px-4 py-2 rounded-lg text-sm"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving}
            style={{ background: "#7c4dff", color: "#fff" }}
            className="px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
          >
            {saving ? "Submitting…" : "Submit Case"}
          </button>
        </div>
      </div>
    </Modal>
  );
}

