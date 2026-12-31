import { create } from "zustand";

type EditorStore = {
    saveDraft: (()=>Promise<void>) | null;
    setSaveDraft: (fn: EditorStore["saveDraft"]) => void;
}

export const useEditorStore = create<EditorStore>((set)=>({
    saveDraft: null,
    setSaveDraft: (fn:EditorStore["saveDraft"]) =>
        set({
            saveDraft: fn
        })
}));