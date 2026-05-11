import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuditInput, ToolInput, AuditResult } from "./audit-engine";
import type { ToolId, UseCase } from "./pricing";

interface AuditStore {
  // Form state
  tools: ToolInput[];
  teamSize: number;
  useCase: UseCase;
  lastResult: AuditResult | null;

  // Actions
  addTool: (toolId: ToolId, planId: string, seats: number, monthlySpend: number) => void;
  updateTool: (index: number, updates: Partial<ToolInput>) => void;
  removeTool: (index: number) => void;
  setTeamSize: (size: number) => void;
  setUseCase: (useCase: UseCase) => void;
  setLastResult: (result: AuditResult) => void;
  reset: () => void;
  getInput: () => AuditInput;
}

const DEFAULT_STATE = {
  tools: [] as ToolInput[],
  teamSize: 5,
  useCase: "mixed" as UseCase,
  lastResult: null,
};

export const useAuditStore = create<AuditStore>()(
  persist(
    (set, get) => ({
      ...DEFAULT_STATE,

      addTool: (toolId, planId, seats, monthlySpend) =>
        set((state) => ({
          tools: [
            ...state.tools.filter((t) => t.toolId !== toolId),
            { toolId, planId, seats, monthlySpend },
          ],
        })),

      updateTool: (index, updates) =>
        set((state) => ({
          tools: state.tools.map((t, i) => (i === index ? { ...t, ...updates } : t)),
        })),

      removeTool: (index) =>
        set((state) => ({
          tools: state.tools.filter((_, i) => i !== index),
        })),

      setTeamSize: (teamSize) => set({ teamSize }),
      setUseCase: (useCase) => set({ useCase }),
      setLastResult: (lastResult) => set({ lastResult }),

      reset: () => set(DEFAULT_STATE),

      getInput: (): AuditInput => {
        const state = get();
        return {
          tools: state.tools,
          teamSize: state.teamSize,
          useCase: state.useCase,
        };
      },
    }),
    {
      name: "ai-spend-audit-form",
      partialize: (state) => ({
        tools: state.tools,
        teamSize: state.teamSize,
        useCase: state.useCase,
        lastResult: state.lastResult,
      }),
    }
  )
);
