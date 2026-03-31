"use client";

import { useState } from "react";
import { useTheme } from "@/context/theme";
import { Pill as StatusPill } from "@/components/ui/StatusPill";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import type { H1BCase, CaseFormState } from "@/types";
import {
  LOTTERY_STATUSES,
  PROCESSING_STATUSES,
  FINAL_STATUSES,
} from "@/types";

interface CasesTableProps {
  cases: H1BCase[];
  onUpdate: (id: string, data: Partial<CaseFormState>) => Promise<unknown>;
  onDelete: (id: string) => Promise<unknown>;
}

const COLS = [
  { key: "employer",         label: "Employer" },
  { key: "consultant",       label: "Consultant" },
  { key: "wageLevel",        label: "Wage Level" },
  { key: "capType",          label: "Cap Type" },
  { key: "lotteryStatus",    label: "Lottery" },
  { key: "processingStatus", label: "Processing" },
  { key: "finalStatus",      label: "Final" },
];

export function CasesTable({ cases, onUpdate, onDelete }: CasesTableProps) {
  const { palette } = useTheme();
  const [editId,   setEditId]   = useState<string | null>(null);
  const [editData, setEditData] = useState<Partial<CaseFormState>>({});
  const [saving,   setSaving]   = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const openEdit = (c: H1BCase) => {
    setEditId(c.id);
    setEditData({
      employer:         c.employer,
      consultant:       c.consultant ?? "",
      lotteryStatus:    c.lotteryStatus,
      processingStatus: c.processingStatus,
      finalStatus:      c.finalStatus,
      notes:            c.notes ?? "",
    });
  };

  const handleSave = async () => {
    if (!editId) return;
    setSaving(true);
    try {
      await onUpdate(editId, editData);
      setEditId(null);
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    await onDelete(deleteId);
    setDeleteId(null);
  };

  if (cases.length === 0) {
    return (
      <div style={{ color: palette.muted }} className="text-center py-16 text-sm">
        No cases match your filters.
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto rounded-xl" style={{ border: `1px solid ${palette.border}` }}>
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr style={{ background: palette.cardAlt, borderBottom: `1px solid ${palette.border}` }}>
              {COLS.map((c) => (
                <th
                  key={c.key}
                  style={{ color: palette.muted }}
                  className="text-left text-xs font-medium uppercase tracking-wider px-4 py-3 whitespace-nowrap"
                >
                  {c.label}
                </th>
              ))}
              <th style={{ color: palette.muted }} className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {cases.map((c, i) => (
              <tr
                key={c.id}
                style={{
                  background: i % 2 === 0 ? palette.card : palette.cardAlt,
                  borderBottom: `1px solid ${palette.border}`,
                }}
                className="hover:opacity-90 transition-opacity"
              >
                <td style={{ color: palette.text }} className="px-4 py-3 font-medium whitespace-nowrap">{c.employer}</td>
                <td style={{ color: palette.muted }} className="px-4 py-3 whitespace-nowrap">{c.consultant ?? "—"}</td>
                <td style={{ color: palette.text }} className="px-4 py-3 whitespace-nowrap">{c.wageLevel}</td>
                <td style={{ color: palette.text }} className="px-4 py-3 whitespace-nowrap">{c.capType}</td>
                <td className="px-4 py-3"><StatusPill label={c.lotteryStatus} /></td>
                <td className="px-4 py-3"><StatusPill label={c.processingStatus} /></td>
                <td className="px-4 py-3"><StatusPill label={c.finalStatus} /></td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <button
                    onClick={() => openEdit(c)}
                    style={{ color: palette.purple }}
                    className="text-xs font-medium hover:opacity-70 mr-3"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setDeleteId(c.id)}
                    style={{ color: palette.red }}
                    className="text-xs font-medium hover:opacity-70"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      <Modal open={!!editId} onClose={() => setEditId(null)} title="Edit Case">
        <div className="flex flex-col gap-4">
          <Input
            label="Employer"
            value={editData.employer ?? ""}
            onChange={(e) => setEditData((d) => ({ ...d, employer: e.target.value }))}
          />
          <Input
            label="Consultant"
            value={editData.consultant ?? ""}
            onChange={(e) => setEditData((d) => ({ ...d, consultant: e.target.value }))}
          />
          <Select
            label="Lottery Status"
            value={editData.lotteryStatus ?? ""}
            options={LOTTERY_STATUSES.map((s) => ({ value: s, label: s }))}
            onChange={(e) => setEditData((d) => ({ ...d, lotteryStatus: e.target.value }))}
          />
          <Select
            label="Processing Status"
            value={editData.processingStatus ?? ""}
            options={PROCESSING_STATUSES.map((s) => ({ value: s, label: s }))}
            onChange={(e) => setEditData((d) => ({ ...d, processingStatus: e.target.value }))}
          />
          <Select
            label="Final Status"
            value={editData.finalStatus ?? ""}
            options={FINAL_STATUSES.map((s) => ({ value: s, label: s }))}
            onChange={(e) => setEditData((d) => ({ ...d, finalStatus: e.target.value }))}
          />
          <Input
            label="Notes"
            value={editData.notes ?? ""}
            onChange={(e) => setEditData((d) => ({ ...d, notes: e.target.value }))}
          />
          <div className="flex gap-3 justify-end pt-2">
            <button
              onClick={() => setEditId(null)}
              style={{ color: "#7b7b9d", border: "1px solid #7b7b9d" }}
              className="px-4 py-2 rounded-lg text-sm"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              style={{ background: "#7c4dff", color: "#fff" }}
              className="px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Case">
        <p style={{ color: "#7b7b9d" }} className="text-sm mb-6">
          Are you sure you want to delete this case? This action cannot be undone.
        </p>
        <div className="flex gap-3 justify-end">
          <button
            onClick={() => setDeleteId(null)}
            style={{ color: "#7b7b9d", border: "1px solid #7b7b9d" }}
            className="px-4 py-2 rounded-lg text-sm"
          >
            Cancel
          </button>
          <button
            onClick={confirmDelete}
            style={{ background: "#f87171", color: "#fff" }}
            className="px-4 py-2 rounded-lg text-sm font-medium"
          >
            Delete
          </button>
        </div>
      </Modal>
    </>
  );
}

