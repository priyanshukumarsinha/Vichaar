import { create } from "zustand";

interface EditorState {
  // Saves what is in the editor now. Null when no editor is open.
  saveDraft: (() => Promise<void>) | null;
  // The published post being edited. Null when writing a new one.
  editing: { id: string; title: string; subHeading: string } | null;
  setSaveDraft: (saveDraft: EditorState["saveDraft"]) => void;
  setEditing: (editing: EditorState["editing"]) => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  saveDraft: null,
  editing: null,
  setSaveDraft: (saveDraft) => set({ saveDraft }),
  setEditing: (editing) => set({ editing }),
}));
