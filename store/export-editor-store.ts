import { create } from "zustand";

type SaveState = "idle" | "saving" | "validation-error" | "server-error" | "success";

type ExportEditorStore = {
  saveState: SaveState;
  message: string | null;
  setSaving: () => void;
  setValidationError: (message: string) => void;
  setServerError: (message: string) => void;
  setSuccess: (message: string) => void;
  clearFailure: () => void;
  reset: () => void;
};

export const useExportEditorStore = create<ExportEditorStore>((set) => ({
  saveState: "idle",
  message: null,
  setSaving: () => set({ saveState: "saving", message: null }),
  setValidationError: (message) =>
    set({ saveState: "validation-error", message }),
  setServerError: (message) => set({ saveState: "server-error", message }),
  setSuccess: (message) => set({ saveState: "success", message }),
  clearFailure: () =>
    set((state) =>
      state.saveState === "validation-error" || state.saveState === "server-error"
        ? { saveState: "idle", message: null }
        : state,
    ),
  reset: () => set({ saveState: "idle", message: null }),
}));
