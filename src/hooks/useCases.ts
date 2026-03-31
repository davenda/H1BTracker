/**
 * src/hooks/useCases.ts
 * ─────────────────────────────────────────────────────────────
 * Client-side data fetching hook for the /api/cases endpoint.
 * Handles loading state, error state, and CRUD mutations.
 * ─────────────────────────────────────────────────────────────
 */

"use client";

import { useState, useEffect, useCallback } from "react";
import type { H1BCase, CaseFormState } from "@/types";

type UseCasesOptions = {
  lotteryStatus?: string;
  capType?: string;
  search?: string;
};

export function useCases(options: UseCasesOptions = {}) {
  const [cases, setCases] = useState<H1BCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCases = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (options.lotteryStatus && options.lotteryStatus !== "All")
        params.set("lotteryStatus", options.lotteryStatus);
      if (options.capType && options.capType !== "All")
        params.set("capType", options.capType);
      if (options.search) params.set("search", options.search);

      const res = await fetch(`/api/cases?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch cases");
      const json = await res.json();
      setCases(json.data ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, [options.lotteryStatus, options.capType, options.search]);

  useEffect(() => {
    fetchCases();
  }, [fetchCases]);

  const createCase = async (payload: CaseFormState & { userId: string }) => {
    const res = await fetch("/api/cases", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const json = await res.json();
      throw new Error(json.error ?? "Failed to create case");
    }
    const json = await res.json();
    const newCase: H1BCase = json.data;
    setCases((prev) => [newCase, ...prev]);
    return newCase;
  };

  const updateCase = async (id: string, data: Partial<CaseFormState>) => {
    const res = await fetch(`/api/cases/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const json = await res.json();
      throw new Error(json.error ?? "Failed to update case");
    }
    const json = await res.json();
    const updated: H1BCase = json.data;
    setCases((prev) => prev.map((c) => (c.id === id ? updated : c)));
    return updated;
  };

  const deleteCase = async (id: string) => {
    const res = await fetch(`/api/cases/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const json = await res.json();
      throw new Error(json.error ?? "Failed to delete case");
    }
    setCases((prev) => prev.filter((c) => c.id !== id));
  };

  return { cases, loading, error, refetch: fetchCases, createCase, updateCase, deleteCase };
}

