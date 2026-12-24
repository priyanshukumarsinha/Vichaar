import { create } from "zustand";
import { Post } from "../handlers/postApi";

// What the editor holds now
export interface Draft {
  title: string;
  subHeading: string;
  content: string;
}

interface EditorState {
  // Reads the editor. Null when no editor is open.
  readDraft: (() => Promise<Draft>) | null;
  // The saved post being edited. Null when writing a new one.
  editing: Post | null;
  setReadDraft: (readDraft: EditorState["readDraft"]) => void;
  setEditing: (editing: Post | null) => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  readDraft: null,
  editing: null,
  setReadDraft: (readDraft) => set({ readDraft }),
  setEditing: (editing) => set({ editing }),
}));
